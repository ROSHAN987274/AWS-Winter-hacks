import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../App';
import { Modal } from '../components/common/Modal';
import { Toast } from '../components/common/Toast';
import { AuthProvider } from '../context/AuthContext';
import { normalizeApiError, registerAuthHandlers } from '../services/api';
import { clearAllClientSessionData } from '../services/sessionCleanup';

function renderPublicAt(path) {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
      </MemoryRouter>
    </AuthProvider>
  );
}

describe('Phase 5 Release, Accessibility, and Error Handling', () => {
  beforeEach(() => {
    clearAllClientSessionData();
    document.documentElement.classList.remove('text-scale-lg');
  });

  afterEach(() => {
    vi.restoreAllMocks();
    clearAllClientSessionData();
    document.documentElement.classList.remove('text-scale-lg');
  });

  it('normalizes Axios response, network, and generic errors cleanly', () => {
    const httpErr = normalizeApiError({
      response: {
        status: 422,
        data: { code: 'VALIDATION_ERROR', message: 'Invalid phone number.', details: [{ field: 'contactPhone' }] },
      },
    });
    expect(httpErr).toEqual({
      status: 422,
      code: 'VALIDATION_ERROR',
      message: 'Invalid phone number.',
      details: [{ field: 'contactPhone' }],
    });

    const netErr = normalizeApiError({ request: {} });
    expect(netErr.code).toBe('NETWORK_ERROR');
    expect(netErr.message).toMatch(/Check your connection/i);

    const genericErr = normalizeApiError(new Error('Something broke'));
    expect(genericErr.code).toBe('CLIENT_ERROR');
    expect(genericErr.message).toBe('Something broke');

    const onUnauthorized = vi.fn();
    registerAuthHandlers({ getToken: async () => 'tok', onUnauthorized });
    expect(typeof onUnauthorized).toBe('function');
  });

  it('supports Escape close on Modal and accessible ARIA live roles on Toast', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const onDismiss = vi.fn();

    render(
      <div>
        <Modal isOpen title="Confirm escalation" onClose={onClose}>
          <p>Escalate incident RSQ1041 to zone desk?</p>
        </Modal>
        <Toast message="Request saved." tone="success" onDismiss={onDismiss} />
      </div>
    );

    const dialog = screen.getByRole('dialog', { name: 'Confirm escalation' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);

    const statusBanner = screen.getByRole('status');
    expect(statusBanner).toHaveTextContent('Request saved.');
    await user.click(screen.getByRole('button', { name: 'Dismiss notice' }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('blocks wrong-portal sign-in without leaking account existence', async () => {
    const user = userEvent.setup();

    // Coordinator attempting to sign in on public /login
    const { unmount } = renderPublicAt('/login');
    await screen.findByRole('heading', { name: 'Sign in to ResQLink' });

    await user.type(screen.getByLabelText(/Email address/i), 'meenakshi.coord@resqlink.local');
    await user.type(screen.getByLabelText(/^Password/i), 'Resqlink2026');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(
      await screen.findByText(/This portal is for citizen and volunteer accounts only\./i)
    ).toBeInTheDocument();
    expect(window.sessionStorage.getItem('resqlink_mock_session_v1')).toBeNull();
    unmount();

    // Citizen attempting to sign in on /staff/login
    renderPublicAt('/staff/login');
    await screen.findByRole('heading', { name: 'Staff sign-in' });

    await user.type(screen.getByLabelText(/Staff email address/i), 'priya.raman@resqlink.local');
    await user.type(screen.getByLabelText(/^Password/i), 'Resqlink2026');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(
      await screen.findByText(/This account does not have staff access\./i)
    ).toBeInTheDocument();
    expect(window.sessionStorage.getItem('resqlink_mock_session_v1')).toBeNull();
  });

  it('toggles global accessible text scaling and includes Skip to main content link', async () => {
    const user = userEvent.setup();
    renderPublicAt('/');

    const skipLink = await screen.findByRole('link', { name: 'Skip to main content' });
    expect(skipLink).toHaveAttribute('href', '#main-content');

    const textToggle = screen.getByRole('button', { name: /Text size: A/i });
    expect(textToggle).toHaveAttribute('aria-pressed', 'false');
    await user.click(textToggle);

    await waitFor(() => {
      expect(document.documentElement.classList.contains('text-scale-lg')).toBe(true);
      expect(textToggle).toHaveAttribute('aria-pressed', 'true');
    });
  });
});
