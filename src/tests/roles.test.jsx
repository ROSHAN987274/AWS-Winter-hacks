import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../App';
import { AuthProvider } from '../context/AuthContext';
import { useEmergency } from '../hooks/useEmergency';
import { adminService } from '../services/adminService';
import { assignmentService } from '../services/assignmentService';
import { dispatchService } from '../services/dispatchService';
import { emergencyService } from '../services/emergencyService';
import { resetMockEmergencies } from '../services/mocks/mockEmergencies';
import { SEEDED_MOCK_USERS } from '../services/mocks/mockUsers';
import { clearAllClientSessionData } from '../services/sessionCleanup';
import { ACCOUNT_STATUSES, ROLES, STATUS_TRANSITIONS } from '../utils/constants';
import { translate } from '../utils/i18n';
import {
  ALL_PERMISSIONS,
  can,
  canAccessRoute,
  canTransitionStatus,
  ForbiddenError,
  getNavForUser,
  NAV_BY_ROLE,
  ROLE_PERMISSIONS,
} from '../utils/permissions';

const USERS_BY_ROLE = {
  CITIZEN: SEEDED_MOCK_USERS.find((u) => u.role === ROLES.CITIZEN && u.id === 'usr-cit-01'),
  VOLUNTEER: SEEDED_MOCK_USERS.find((u) => u.role === ROLES.VOLUNTEER),
  COORDINATOR: SEEDED_MOCK_USERS.find((u) => u.role === ROLES.COORDINATOR),
  ADMIN: SEEDED_MOCK_USERS.find((u) => u.role === ROLES.ADMIN),
};

function seedSession(user) {
  if (!user) {
    window.sessionStorage.clear();
    return;
  }
  window.sessionStorage.setItem(
    'resqlink_mock_session_v1',
    JSON.stringify({
      user,
      idToken: `test-token-${user.id}`,
      issuedAt: new Date().toISOString(),
    })
  );
}

function renderAt(path, user = null) {
  seedSession(user);
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
      </MemoryRouter>
    </AuthProvider>
  );
}

describe('Phase 1.5 Role Separation and Access Control', () => {
  beforeEach(() => {
    clearAllClientSessionData();
    resetMockEmergencies();
  });

  afterEach(() => {
    vi.useRealTimers();
    clearAllClientSessionData();
  });

  it('1. Route access matrix across all 4 roles and anonymous visitor', async () => {
    const actors = [
      { name: 'ANONYMOUS', user: null },
      { name: 'CITIZEN', user: USERS_BY_ROLE.CITIZEN },
      { name: 'VOLUNTEER', user: USERS_BY_ROLE.VOLUNTEER },
      { name: 'COORDINATOR', user: USERS_BY_ROLE.COORDINATOR },
      { name: 'ADMIN', user: USERS_BY_ROLE.ADMIN },
    ];

    const routeExpectations = [
      {
        path: '/citizen/dashboard',
        expected: {
          ANONYMOUS: 'REDIRECT:/login',
          CITIZEN: 'ALLOW:CITIZEN PORTAL',
          VOLUNTEER: '403:VOLUNTEER PORTAL',
          COORDINATOR: '403:COORDINATION DESK',
          ADMIN: '403:ADMINISTRATION',
        },
      },
      {
        path: '/volunteer/dashboard',
        expected: {
          ANONYMOUS: 'REDIRECT:/login',
          CITIZEN: '403:CITIZEN PORTAL',
          VOLUNTEER: 'ALLOW:VOLUNTEER PORTAL',
          COORDINATOR: '403:COORDINATION DESK',
          ADMIN: '403:ADMINISTRATION',
        },
      },
      {
        path: '/coordinator/dashboard',
        expected: {
          ANONYMOUS: 'REDIRECT:/staff/login',
          CITIZEN: '403:CITIZEN PORTAL',
          VOLUNTEER: '403:VOLUNTEER PORTAL',
          COORDINATOR: 'ALLOW:COORDINATION DESK',
          ADMIN: '403:ADMINISTRATION',
        },
      },
      {
        path: '/admin/dashboard',
        expected: {
          ANONYMOUS: 'REDIRECT:/staff/login',
          CITIZEN: '403:CITIZEN PORTAL',
          VOLUNTEER: '403:VOLUNTEER PORTAL',
          COORDINATOR: '403:COORDINATION DESK',
          ADMIN: 'ALLOW:ADMINISTRATION',
        },
      },
      {
        path: '/staff/login',
        expected: {
          ANONYMOUS: 'PUBLIC:Staff sign-in',
          CITIZEN: 'PUBLIC:Staff sign-in',
          VOLUNTEER: 'PUBLIC:Staff sign-in',
          COORDINATOR: 'PUBLIC:Staff sign-in',
          ADMIN: 'PUBLIC:Staff sign-in',
        },
      },
      {
        path: '/login',
        expected: {
          ANONYMOUS: 'PUBLIC:Sign in to ResQLink',
          CITIZEN: 'PUBLIC:Sign in to ResQLink',
          VOLUNTEER: 'PUBLIC:Sign in to ResQLink',
          COORDINATOR: 'PUBLIC:Sign in to ResQLink',
          ADMIN: 'PUBLIC:Sign in to ResQLink',
        },
      },
    ];

    const matrixRows = [];

    for (const routeCase of routeExpectations) {
      const row = { route: routeCase.path };
      for (const actor of actors) {
        const expected = routeCase.expected[actor.name];
        const { unmount } = renderAt(routeCase.path, actor.user);

        if (expected === 'REDIRECT:/login') {
          await screen.findByRole('heading', { name: /Sign in to ResQLink/i });
          expect(screen.getByText(/Sign in to request or respond to help/i)).toBeInTheDocument();
        } else if (expected === 'REDIRECT:/staff/login') {
          await screen.findByRole('heading', { name: /Staff sign-in/i });
          expect(screen.getByText(/Authorised staff only/i)).toBeInTheDocument();
        } else if (expected.startsWith('403:')) {
          const ownTag = expected.split(':')[1];
          const expectedTag = translate('en', `portal.${ownTag}`, ownTag);
          await screen.findByRole('heading', { name: /You do not have access to this page/i });
          expect(screen.getAllByText(expectedTag).length).toBeGreaterThan(0);
        } else if (expected.startsWith('ALLOW:')) {
          const ownTag = expected.split(':')[1];
          const expectedTag = translate('en', `portal.${ownTag}`, ownTag);
          await waitFor(() => {
            expect(screen.getAllByText(expectedTag).length).toBeGreaterThan(0);
          });
          expect(
            screen.queryByRole('heading', { name: /You do not have access to this page/i })
          ).not.toBeInTheDocument();
        } else if (expected.startsWith('PUBLIC:')) {
          const heading = expected.split(':')[1];
          await screen.findByRole('heading', { name: new RegExp(heading, 'i') });
        }

        row[actor.name] = expected;
        unmount();
      }
      matrixRows.push(row);
    }

    console.info('\n=== ROUTE ACCESS MATRIX ===');
    console.table(matrixRows);
  });

  it('1b. Blocks PENDING and SUSPENDED accounts from protected portals', async () => {
    const pendingVolunteer = {
      ...USERS_BY_ROLE.VOLUNTEER,
      status: ACCOUNT_STATUSES.PENDING,
    };
    const { unmount } = renderAt('/volunteer/dashboard', pendingVolunteer);
    await screen.findByRole('heading', { name: /Account pending approval/i });
    expect(screen.queryByText('VOLUNTEER PORTAL')).not.toBeInTheDocument();
    unmount();

    const suspendedCitizen = {
      ...USERS_BY_ROLE.CITIZEN,
      status: ACCOUNT_STATUSES.SUSPENDED,
    };
    renderAt('/citizen/dashboard', suspendedCitizen);
    await screen.findByRole('heading', { name: /Account suspended/i });
    expect(screen.queryByText('CITIZEN PORTAL')).not.toBeInTheDocument();
  });

  it('2. Renders exact role-only navigation links and strips role links from PublicLayout', async () => {
    const roleDashboards = [
      { role: ROLES.CITIZEN, path: '/citizen/dashboard' },
      { role: ROLES.VOLUNTEER, path: '/volunteer/dashboard' },
      { role: ROLES.COORDINATOR, path: '/coordinator/dashboard' },
      { role: ROLES.ADMIN, path: '/admin/dashboard' },
    ];

    for (const entry of roleDashboards) {
      const user = USERS_BY_ROLE[entry.role];
      const expectedItems = getNavForUser(user);
      const forbiddenItems = Object.entries(NAV_BY_ROLE)
        .filter(([r]) => r !== entry.role)
        .flatMap(([, items]) => items)
        .filter((other) => !expectedItems.some((own) => own.to === other.to));

      const { unmount } = renderAt(entry.path, user);
      const nav = await screen.findByRole('navigation', { name: /Role navigation/i });

      const renderedLinks = within(nav).getAllByRole('link');
      expect(
        renderedLinks.map((el) => ({
          label: el.textContent,
          href: el.getAttribute('href'),
        }))
      ).toEqual(
        expectedItems.map((item) => ({
          label: translate('en', `navItem.${item.label}`, item.label),
          href: item.to,
        }))
      );

      for (const forbidden of forbiddenItems) {
        const matchingByHref = renderedLinks.filter(
          (el) => el.getAttribute('href') === forbidden.to
        );
        expect(matchingByHref).toHaveLength(0);
      }
      unmount();
    }

    // Signed-in PublicLayout landing navbar shows ONLY "Go to dashboard" and "Sign out"
    const { unmount: unmountPublic } = renderAt('/', USERS_BY_ROLE.COORDINATOR);
    const pubNav = await screen.findByRole('navigation', { name: /Public navigation/i });
    expect(within(pubNav).getByRole('link', { name: 'Go to dashboard' })).toHaveAttribute(
      'href',
      '/coordinator/dashboard'
    );
    expect(within(pubNav).getByRole('button', { name: 'Sign out' })).toBeInTheDocument();
    expect(within(pubNav).queryByText(/Track request/i)).not.toBeInTheDocument();
    expect(within(pubNav).queryByText(/Report emergency/i)).not.toBeInTheDocument();
    const signedInPublicFooter = screen.getByRole('contentinfo');
    expect(within(signedInPublicFooter).queryByRole('link', { name: 'Sign in' })).toBeNull();
    expect(within(signedInPublicFooter).queryByRole('link', { name: 'Staff sign-in' })).toBeNull();
    expect(within(signedInPublicFooter).queryByRole('link', { name: 'Organisations' })).toBeNull();
    unmountPublic();
  });

  it('2b. Renders minimal operational footer inside signed-in portals without public sign-in or promo columns', async () => {
    const { unmount: unmountCitizen } = renderAt('/citizen/dashboard', USERS_BY_ROLE.CITIZEN);
    await screen.findByRole('navigation', { name: /Role navigation/i });
    const citizenFooter = screen.getByRole('contentinfo');
    expect(within(citizenFooter).getByText(/For life-threatening emergencies, call 112 first/i)).toBeInTheDocument();
    expect(within(citizenFooter).getByRole('link', { name: 'Support' })).toHaveAttribute('href', '/citizen/support');
    expect(within(citizenFooter).queryByRole('link', { name: 'Sign in' })).toBeNull();
    expect(within(citizenFooter).queryByRole('link', { name: 'Staff sign-in' })).toBeNull();
    expect(within(citizenFooter).queryByRole('link', { name: 'Organisations' })).toBeNull();
    expect(within(citizenFooter).queryByRole('link', { name: 'Volunteers' })).toBeNull();
    expect(within(citizenFooter).queryByRole('link', { name: 'Media credits' })).toBeNull();
    expect(within(citizenFooter).queryByLabelText('Footer display language')).toBeNull();
    unmountCitizen();

    renderAt('/volunteer/dashboard', USERS_BY_ROLE.VOLUNTEER);
    await screen.findByRole('navigation', { name: /Role navigation/i });
    const volFooter = screen.getByRole('contentinfo');
    expect(within(volFooter).getByText(/For life-threatening emergencies, call 112 first/i)).toBeInTheDocument();
    expect(within(volFooter).queryByRole('link', { name: 'Support' })).toBeNull();
    expect(within(volFooter).queryByRole('link', { name: 'Sign in' })).toBeNull();
    expect(within(volFooter).queryByRole('link', { name: 'Organisations' })).toBeNull();
  });

  it('3. Verifies complete permission matrix and status-transition ownership', async () => {
    for (const [role, allowedList] of Object.entries(ROLE_PERMISSIONS)) {
      const user = USERS_BY_ROLE[role];
      for (const perm of ALL_PERMISSIONS) {
        expect(can(user, perm)).toBe(allowedList.includes(perm));
      }
    }

    // Anonymous and pending users hold zero permissions
    expect(can(null, 'emergency:create')).toBe(false);
    expect(
      can({ ...USERS_BY_ROLE.VOLUNTEER, status: ACCOUNT_STATUSES.PENDING }, 'assignment:respond')
    ).toBe(false);

    // Route access helper checks
    expect(canAccessRoute(USERS_BY_ROLE.CITIZEN, '/citizen/report')).toBe(true);
    expect(canAccessRoute(USERS_BY_ROLE.CITIZEN, '/coordinator/dashboard')).toBe(false);
    expect(canAccessRoute(USERS_BY_ROLE.ADMIN, '/coordinator/dashboard')).toBe(false);

    // Status transition ownership
    expect(canTransitionStatus(USERS_BY_ROLE.COORDINATOR, 'SUBMITTED', 'UNDER_REVIEW')).toBe(true);
    expect(canTransitionStatus(USERS_BY_ROLE.VOLUNTEER, 'SUBMITTED', 'UNDER_REVIEW')).toBe(false);
    expect(canTransitionStatus(USERS_BY_ROLE.CITIZEN, 'SUBMITTED', 'UNDER_REVIEW')).toBe(false);
    expect(canTransitionStatus(USERS_BY_ROLE.VOLUNTEER, 'ASSIGNED', 'ACCEPTED')).toBe(true);
    expect(canTransitionStatus(USERS_BY_ROLE.COORDINATOR, 'ASSIGNED', 'ACCEPTED')).toBe(false);
    expect(canTransitionStatus(USERS_BY_ROLE.VOLUNTEER, 'IN_PROGRESS', 'RESOLVED')).toBe(true);
    expect(canTransitionStatus(USERS_BY_ROLE.COORDINATOR, 'IN_PROGRESS', 'RESOLVED')).toBe(true);
    expect(canTransitionStatus(USERS_BY_ROLE.ADMIN, 'IN_PROGRESS', 'ESCALATED')).toBe(false);
    expect(STATUS_TRANSITIONS.length).toBeGreaterThan(0);

    // Service-level ForbiddenError before network/mock execution
    await expect(emergencyService.create(USERS_BY_ROLE.VOLUNTEER, {})).rejects.toBeInstanceOf(
      ForbiddenError
    );
    await expect(assignmentService.listMine(USERS_BY_ROLE.CITIZEN)).rejects.toBeInstanceOf(
      ForbiddenError
    );
    await expect(dispatchService.listQueue(USERS_BY_ROLE.ADMIN)).rejects.toBeInstanceOf(
      ForbiddenError
    );
    await expect(adminService.listUsers(USERS_BY_ROLE.COORDINATOR)).rejects.toBeInstanceOf(
      ForbiddenError
    );
  });

  it('4. Enforces citizen data ownership and masks other citizens emergency IDs', async () => {
    const priya = USERS_BY_ROLE.CITIZEN;

    // Priya cannot fetch Sundar's RSQ1099 via service or tracking UI
    await expect(emergencyService.getMine(priya, 'RSQ1099')).rejects.toThrow('Request not found');

    const { unmount } = renderAt('/citizen/track/RSQ1099', priya);
    await screen.findByRole('heading', { name: 'Request not found' });
    expect(screen.queryByText(/Mylapore/i)).not.toBeInTheDocument();
    unmount();

    // Priya CAN fetch her own RSQ1042 (EN_ROUTE -> volunteer contact visible) and RSQ1041 (SUBMITTED -> hidden)
    const ownActive = await emergencyService.getMine(priya, 'RSQ1042');
    expect(ownActive.assignedVolunteer).toEqual({
      firstName: 'Karthik',
      phone: '+919840223344',
    });

    const ownSubmitted = await emergencyService.getMine(priya, 'RSQ1041');
    expect(ownSubmitted.assignedVolunteer).toBeNull();
  });

  it('5. Clears AuthContext, sessionStorage, and polling timers on sign-out', async () => {
    const userEventInstance = userEvent.setup();
    const listMineSpy = vi.spyOn(emergencyService, 'listMine');

    function PollingProbe() {
      const { data } = useEmergency({ pollIntervalMs: 500 });
      return (
        <div>
          <p data-testid="poll-count">{Array.isArray(data) ? data.length : 0}</p>
        </div>
      );
    }

    seedSession(USERS_BY_ROLE.CITIZEN);
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/citizen/dashboard']}>
          <AppRoutes />
          <PollingProbe />
        </MemoryRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('poll-count')).toHaveTextContent('3');
    });
    const callsBeforeSignOut = listMineSpy.mock.calls.length;
    expect(window.sessionStorage.getItem('resqlink_mock_session_v1')).not.toBeNull();

    const signOutBtn = screen.getByRole('button', { name: 'Sign out' });
    await userEventInstance.click(signOutBtn);

    await waitFor(() => {
      expect(screen.getByTestId('poll-count')).toHaveTextContent('0');
    });
    expect(window.sessionStorage.getItem('resqlink_mock_session_v1')).toBeNull();

    // Wait past one polling interval to confirm timer is cleared and no further fetches occur
    await new Promise((resolve) => setTimeout(resolve, 650));
    expect(listMineSpy.mock.calls.length).toBe(callsBeforeSignOut);

    listMineSpy.mockRestore();
  });
});
