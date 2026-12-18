import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppRoutes } from '../App';
import { AuthProvider } from '../context/AuthContext';
import { resetMockEmergencies } from '../services/mocks/mockEmergencies';
import { SEEDED_MOCK_USERS } from '../services/mocks/mockUsers';
import { clearAllClientSessionData } from '../services/sessionCleanup';
import { LANGUAGES, ROLES } from '../utils/constants';

const PRIYA = SEEDED_MOCK_USERS.find((u) => u.role === ROLES.CITIZEN && u.id === 'usr-cit-01');

function renderAt(path, user = null) {
  if (user) {
    window.sessionStorage.setItem(
      'resqlink_mock_session_v1',
      JSON.stringify({
        user,
        idToken: `i18n-token-${user.id}`,
        issuedAt: new Date().toISOString(),
      })
    );
  }

  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
      </MemoryRouter>
    </AuthProvider>
  );
}

describe('Multilingual UI Translation', () => {
  beforeEach(() => {
    clearAllClientSessionData();
    resetMockEmergencies();
    document.documentElement.lang = 'en';
  });

  afterEach(() => {
    clearAllClientSessionData();
    document.documentElement.lang = 'en';
  });

  it('lists all 3 supported languages and translates Landing UI across Tamil, Hindi, and English', async () => {
    const user = userEvent.setup();
    renderAt('/');

    const selects = await screen.findAllByLabelText('Display language');
    const select = selects[0];
    expect(LANGUAGES.map((l) => l.value)).toEqual(['en', 'ta', 'hi']);
    for (const lang of LANGUAGES) {
      expect(select.querySelector(`option[value="${lang.value}"]`)).not.toBeNull();
    }

    // Tamil
    await user.selectOptions(select, 'ta');
    expect(document.documentElement.lang).toBe('ta');
    expect(
      await screen.findByRole('heading', {
        name: /சரியான உதவி சில நிமிடங்களில்/i,
      })
    ).toBeInTheDocument();
    expect(screen.getAllByText(/அவசர உதவி கோர/i).length).toBeGreaterThan(0);

    // Hindi
    await user.selectOptions(select, 'hi');
    expect(document.documentElement.lang).toBe('hi');
    expect(
      await screen.findByRole('heading', {
        name: /सही मदद अब घंटों में नहीं, मिनटों में/i,
      })
    ).toBeInTheDocument();

    // Switch back to English
    await user.selectOptions(select, 'en');
    expect(document.documentElement.lang).toBe('en');
    expect(
      await screen.findByRole('heading', {
        name: /Real help in minutes, not hours/i,
      })
    ).toBeInTheDocument();
  });

  it('translates authenticated Citizen Dashboard, navigation, and badges when language changes', async () => {
    const user = userEvent.setup();
    renderAt('/citizen/dashboard', PRIYA);

    await screen.findByRole('heading', { name: 'Citizen request desk' });

    const selects = screen.getAllByLabelText('Display language');
    await user.selectOptions(selects[0], 'hi');

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'नागरिक अनुरोध डेस्क' })
      ).toBeInTheDocument();
    });
    expect(screen.getAllByText('नागरिक पोर्टल').length).toBeGreaterThan(0);
    expect(screen.getAllByText('रास्ते में').length).toBeGreaterThan(0);
  });
});
