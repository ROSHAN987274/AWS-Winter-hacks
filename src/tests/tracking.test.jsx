import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../App';
import { AuthProvider } from '../context/AuthContext';
import { emergencyService } from '../services/emergencyService';
import { resetMockEmergencies } from '../services/mocks/mockEmergencies';
import { resetMockNotifications } from '../services/mocks/mockNotifications';
import { SEEDED_MOCK_USERS } from '../services/mocks/mockUsers';
import { clearAllClientSessionData } from '../services/sessionCleanup';
import { EMERGENCY_STATUSES, ROLES } from '../utils/constants';

const PRIYA = SEEDED_MOCK_USERS.find((u) => u.role === ROLES.CITIZEN && u.id === 'usr-cit-01');

function renderCitizenRoute(path) {
  window.sessionStorage.setItem(
    'resqlink_mock_session_v1',
    JSON.stringify({
      user: PRIYA,
      idToken: 'citizen-phase3-token',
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

describe('Phase 3 Tracking, History, and Notifications', () => {
  beforeEach(() => {
    clearAllClientSessionData();
    resetMockEmergencies();
    resetMockNotifications();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    clearAllClientSessionData();
  });

  it('renders 9-status timeline, map coordinates, responder, coordinator desk, and AI summary when supplied', async () => {
    renderCitizenRoute('/citizen/track/RSQ1042');

    await screen.findByRole('heading', { name: 'RSQ1042' });

    // All 9 statuses present in timeline
    const timeline = screen.getByRole('list', { name: 'Emergency status timeline' });
    for (const status of EMERGENCY_STATUSES) {
      expect(within(timeline).getByText(status.label)).toBeInTheDocument();
    }
    expect(within(timeline).getByText('Current')).toBeInTheDocument();

    // Map coordinates and external link
    expect(screen.getByText('13.00670, 80.25640')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Open coordinates in external map/i })
    ).toHaveAttribute('href', expect.stringContaining('openstreetmap.org'));

    // Volunteer & coordinator details
    expect(screen.getByText('Karthik')).toBeInTheDocument();
    expect(screen.getByText('Adyar Zone Desk')).toBeInTheDocument();

    // AI-extracted intake summary present on RSQ1042
    expect(
      screen.getByRole('region', { name: 'Automated intake summary' })
    ).toBeInTheDocument();
    expect(screen.getByText(/Boat or high-clearance evacuation/i)).toBeInTheDocument();
  });

  it('hides AI summary when absent and withholds volunteer details before ACCEPTED', async () => {
    renderCitizenRoute('/citizen/track/RSQ1041');

    await screen.findByRole('heading', { name: 'RSQ1041' });

    expect(
      screen.queryByRole('region', { name: 'Automated intake summary' })
    ).not.toBeInTheDocument();
    expect(screen.getByText(/Pending assignment/i)).toBeInTheDocument();
    expect(screen.queryByText('Karthik')).not.toBeInTheDocument();
  });

  it('supports manual refresh on tracking page without losing state', async () => {
    const user = userEvent.setup();
    const getMineSpy = vi.spyOn(emergencyService, 'getMine');

    renderCitizenRoute('/citizen/track/RSQ1042');
    await screen.findByRole('heading', { name: 'RSQ1042' });

    const initialCalls = getMineSpy.mock.calls.length;
    await user.click(screen.getByRole('button', { name: 'Refresh now' }));

    await waitFor(() => {
      expect(getMineSpy.mock.calls.length).toBeGreaterThan(initialCalls);
    });
  });

  it('filters and searches History page by status, category, and keyword', async () => {
    const user = userEvent.setup();
    renderCitizenRoute('/citizen/history');

    await screen.findByRole('heading', { name: 'Request history' });
    await screen.findAllByText('RSQ1042');

    expect(screen.getByText(/Showing 3 of 3 request\(s\)/i)).toBeInTheDocument();

    // Filter by status RESOLVED
    await user.selectOptions(screen.getByLabelText('Status'), 'RESOLVED');
    expect(screen.getByText(/Showing 1 of 3 request\(s\)/i)).toBeInTheDocument();
    expect(screen.getAllByText('RSQ1036').length).toBeGreaterThan(0);

    // Clear filters and search by keyword
    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(screen.getByText(/Showing 3 of 3 request\(s\)/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText('Search'), 'Insulin');
    expect(screen.getByText(/Showing 1 of 3 request\(s\)/i)).toBeInTheDocument();
    expect(screen.getAllByText('RSQ1041').length).toBeGreaterThan(0);

    // Filter yielding empty state
    await user.selectOptions(screen.getByLabelText('Category'), 'FIRE');
    expect(await screen.findByText('No matching requests found')).toBeInTheDocument();
  });

  it('polled NotificationBell displays unread count, opens dropdown, and marks read', async () => {
    const user = userEvent.setup();
    renderCitizenRoute('/citizen/dashboard');

    const bellBtn = await screen.findByRole('button', {
      name: /Notifications \(1 unread\)/i,
    });
    expect(bellBtn).toBeInTheDocument();

    await user.click(bellBtn);

    const dropdown = await screen.findByRole('region', { name: 'Notifications list' });
    expect(within(dropdown).getByText('Responder en route (RSQ1042)')).toBeInTheDocument();

    await user.click(within(dropdown).getByRole('button', { name: 'Mark read' }));

    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: /Notifications \(0 unread\)/i })
      ).toBeInTheDocument();
    });
  });
});
