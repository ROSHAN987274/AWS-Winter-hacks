import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../App';
import { AuthProvider } from '../context/AuthContext';
import { emergencyService } from '../services/emergencyService';
import { resetMockEmergencies } from '../services/mocks/mockEmergencies';
import { SEEDED_MOCK_USERS } from '../services/mocks/mockUsers';
import { clearAllClientSessionData } from '../services/sessionCleanup';
import { uploadService } from '../services/uploadService';
import { ROLES } from '../utils/constants';

const PRIYA = SEEDED_MOCK_USERS.find((u) => u.role === ROLES.CITIZEN && u.id === 'usr-cit-01');

function renderCitizenRoute(path) {
  window.sessionStorage.setItem(
    'resqlink_mock_session_v1',
    JSON.stringify({
      user: PRIYA,
      idToken: 'citizen-test-token',
      issuedAt: new Date().toISOString(),
    })
  );

  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
      </MemoryRouter>
    </AuthProvider>
  );
}

describe('Phase 2 Citizen Core', () => {
  beforeEach(() => {
    clearAllClientSessionData();
    resetMockEmergencies();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    clearAllClientSessionData();
  });

  it('renders CitizenDashboard with summary counts, active requests, resolved history, and support panel', async () => {
    renderCitizenRoute('/citizen/dashboard');

    await screen.findByRole('heading', { name: 'Citizen request desk' });
    await screen.findAllByText('RSQ1042');
    expect(screen.getByText(/Sample data \(mock mode\)/i)).toBeInTheDocument();

    const summary = screen.getByLabelText('Request counts');
    expect(within(summary).getByText('3')).toBeInTheDocument();
    expect(within(summary).getByText('2')).toBeInTheDocument();
    expect(within(summary).getByText('1')).toBeInTheDocument();

    // Active requests RSQ1042 (volunteer visible) and RSQ1041 (Pending assignment)
    expect(screen.getAllByText('RSQ1042').length).toBeGreaterThan(0);
    expect(screen.getAllByText('RSQ1041').length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Karthik/).length).toBeGreaterThan(0);
    expect(screen.getAllByText('Pending assignment').length).toBeGreaterThan(0);

    // Recent resolved history
    expect(screen.getByText('RSQ1036')).toBeInTheDocument();

    // Other citizen's emergency RSQ1099 must never appear
    expect(screen.queryByText('RSQ1099')).not.toBeInTheDocument();
  });

  it('validates emergency form, shows ErrorBanner with focus, and rejects invalid file types and oversized photos', async () => {
    const user = userEvent.setup();
    renderCitizenRoute('/citizen/report');

    await screen.findByRole('heading', { name: 'Report an emergency' });

    await user.click(screen.getByRole('button', { name: /Submit emergency request/i }));

    const alertBanner = await screen.findByRole('alert', {
      name: /There is a problem with your emergency report/i,
    });
    expect(alertBanner).toBeInTheDocument();
    await waitFor(() => {
      expect(document.activeElement).toBe(alertBanner);
    });

    // Reject non-image file
    const fileInput = screen.getByLabelText(/Supporting photo/i);
    const pdfFile = new File(['%PDF'], 'notes.pdf', { type: 'application/pdf' });
    fireEvent.change(fileInput, { target: { files: [pdfFile] } });
    expect((await screen.findAllByText(/Upload a JPEG, PNG or WebP image file only\./i)).length).toBeGreaterThan(0);

    // Reject > 5 MB image
    const largeImage = new File([new Uint8Array(6 * 1024 * 1024)], 'huge.jpg', {
      type: 'image/jpeg',
    });
    fireEvent.change(fileInput, { target: { files: [largeImage] } });
    expect((await screen.findAllByText(/Image size must be 5 MB or smaller\./i)).length).toBeGreaterThan(0);
  });

  it('captures GPS on explicit button click and submits with S3 attachment key, redirecting to tracking', async () => {
    const user = userEvent.setup();
    const uploadSpy = vi
      .spyOn(uploadService, 'uploadEmergencyAttachment')
      .mockResolvedValue('mock-uploads/flood-photo.jpg');
    const createSpy = vi.spyOn(emergencyService, 'create');

    const mockGeo = {
      getCurrentPosition: vi.fn((success) =>
        success({
          coords: {
            latitude: 13.005,
            longitude: 80.251,
            accuracy: 16,
          },
        })
      ),
    };
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: mockGeo,
    });

    renderCitizenRoute('/citizen/report');
    await screen.findByRole('heading', { name: 'Report an emergency' });

    await user.selectOptions(screen.getByLabelText(/Emergency category/i), 'FLOOD_RESCUE');
    await user.click(screen.getByRole('button', { name: 'Increase affected people count' }));
    await user.type(
      screen.getByLabelText(/Situation description/i),
      'Ground floor flooded up to knee level near Adyar canal.'
    );
    await user.click(screen.getByRole('button', { name: /Use current GPS location/i }));

    expect(await screen.findByText(/GPS captured: 13\.00500, 80\.25100/i)).toBeInTheDocument();

    const fileInput = screen.getByLabelText(/Supporting photo/i);
    const validPhoto = new File(['img-bytes'], 'street-flood.jpg', { type: 'image/jpeg' });
    await user.upload(fileInput, validPhoto);

    const submitBtn = screen.getByRole('button', { name: /Submit emergency request/i });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(uploadSpy).toHaveBeenCalledTimes(1);
      expect(createSpy).toHaveBeenCalledTimes(1);
    });

    expect(createSpy.mock.calls[0][1]).toMatchObject({
      category: 'FLOOD_RESCUE',
      affectedCount: 2,
      coordinates: { lat: 13.005, lng: 80.251 },
      attachmentKey: 'mock-uploads/flood-photo.jpg',
    });

    // Confirmation shows generated ID before redirect
    expect(await screen.findByText(/Request submitted/i)).toBeInTheDocument();
    await screen.findByText(/has been submitted\. Save this reference ID for tracking\./i, {}, { timeout: 2500 });
  });

  it('handles GPS denial gracefully and preserves form data when API submission fails', async () => {
    const user = userEvent.setup();
    vi.spyOn(emergencyService, 'create').mockRejectedValue(
      new Error('We could not send your request. Your details are saved on this page. Check your connection and try again.')
    );

    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: vi.fn((_success, errorCb) => errorCb({ code: 1 })),
      },
    });

    renderCitizenRoute('/citizen/report');
    await screen.findByRole('heading', { name: 'Report an emergency' });

    await user.click(screen.getByRole('button', { name: /Use current GPS location/i }));
    expect(
      await screen.findByText(/Location permission was denied\. Enter your locality and street address manually below\./i)
    ).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText(/Emergency category/i), 'MEDICAL');
    const descriptionInput = screen.getByLabelText(/Situation description/i);
    await user.type(descriptionInput, 'Elderly patient has high fever and needs clinic transport.');

    const addressInput = screen.getByLabelText(/Street address and landmark/i);
    await user.type(addressInput, '22, 4th Main Road, Velachery, Chennai');

    await user.click(screen.getByRole('button', { name: /Submit emergency request/i }));

    expect(
      await screen.findByText(/Your details are saved on this page\./i)
    ).toBeInTheDocument();

    // Form inputs must remain intact after failure
    expect(descriptionInput).toHaveValue(
      'Elderly patient has high fever and needs clinic transport.'
    );
    expect(addressInput).toHaveValue('22, 4th Main Road, Velachery, Chennai');
  });
});
