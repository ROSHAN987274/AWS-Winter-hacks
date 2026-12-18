import { ACCOUNT_STATUSES, ROLES } from '../../utils/constants';
import { isStaffRole } from '../../utils/permissions';
import { SEEDED_MOCK_USERS } from './mockUsers';

const SESSION_STORAGE_KEY = 'resqlink_mock_session_v1';

// Ephemeral in-memory registry for newly registered mock users (never persisted to localStorage)
const ephemeralUsers = new Map();
const pendingVerifications = new Map();
const pendingResets = new Map();

function readStoredSession() {
  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function writeStoredSession(session) {
  try {
    if (!session) {
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
      return;
    }
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota issues
  }
}

function findAccountByEmail(email) {
  const normalized = String(email || '').trim().toLowerCase();
  const seeded = SEEDED_MOCK_USERS.find((acc) => acc.email.toLowerCase() === normalized);
  if (seeded) return seeded;
  return ephemeralUsers.get(normalized) || null;
}

export const mockAuthProvider = {
  getUsersForPortal(portalKind) {
    return SEEDED_MOCK_USERS.filter((user) =>
      portalKind === 'staff' ? isStaffRole(user) : !isStaffRole(user)
    ).map(({ id, fullName, email, role, locality, status }) => ({
      id,
      fullName,
      email,
      role,
      locality,
      status,
    }));
  },

  async signUp({ fullName, email, phone, role, preferredLanguage }) {
    const normalized = String(email || '').trim().toLowerCase();
    // Self-registration is strictly limited to Citizen or Volunteer
    const safeRole = role === ROLES.VOLUNTEER ? ROLES.VOLUNTEER : ROLES.CITIZEN;

    if (findAccountByEmail(normalized)) {
      throw new Error('Unable to register with these details. Try signing in or resetting your password.');
    }

    const userRecord = {
      id: `usr-${Date.now()}`,
      fullName: fullName.trim(),
      email: normalized,
      phone: phone.trim(),
      role: safeRole,
      status: safeRole === ROLES.VOLUNTEER ? ACCOUNT_STATUSES.PENDING : ACCOUNT_STATUSES.ACTIVE,
      preferredLanguage: preferredLanguage || 'en',
      locality: 'Chennai',
      verified: false,
    };

    ephemeralUsers.set(normalized, userRecord);
    pendingVerifications.set(normalized, '123456');

    return {
      userSub: userRecord.id,
      role: safeRole,
      userConfirmed: false,
      deliveryDestination: normalized,
      mockHintCode: '123456',
    };
  },

  async confirmSignUp({ email, code }) {
    const normalized = String(email || '').trim().toLowerCase();
    const expected = pendingVerifications.get(normalized) || '123456';
    if (String(code).trim() !== expected) {
      throw new Error('The verification code does not match. Check the 6-digit code and try again.');
    }
    const record = findAccountByEmail(normalized);
    if (!record) {
      throw new Error('No pending registration was found for this request.');
    }
    record.verified = true;
    pendingVerifications.delete(normalized);
    return { confirmed: true, role: record.role, status: record.status };
  },

  async signIn({ email, password }) {
    const normalized = String(email || '').trim().toLowerCase();
    if (!normalized || !password || password.length < 8) {
      throw new Error('Check your email address and password and try again.');
    }

    const account = findAccountByEmail(normalized);
    if (!account) {
      // Never reveal whether an email exists
      throw new Error('Check your email address and password and try again.');
    }
    if (!account.verified) {
      const err = new Error('Your email address is not verified yet.');
      err.code = 'UserNotConfirmedException';
      throw err;
    }

    const session = {
      user: account,
      idToken: `mock-id-token-${account.id}-${Date.now()}`,
      issuedAt: new Date().toISOString(),
    };
    writeStoredSession(session);
    return account;
  },

  async signOut() {
    writeStoredSession(null);
  },

  async forgotPassword({ email }) {
    const normalized = String(email || '').trim().toLowerCase();
    // Never reveal whether an email exists on forgot password either
    if (findAccountByEmail(normalized)) {
      pendingResets.set(normalized, '123456');
    }
    return {
      deliveryDestination: normalized,
      mockHintCode: '123456',
    };
  },

  async confirmForgotPassword({ email, code, newPassword }) {
    const normalized = String(email || '').trim().toLowerCase();
    const expected = pendingResets.get(normalized) || '123456';
    if (!findAccountByEmail(normalized) || String(code).trim() !== expected) {
      throw new Error('The reset code is incorrect or expired. Try again.');
    }
    if (!newPassword || newPassword.length < 8) {
      throw new Error('New password must be at least 8 characters.');
    }
    pendingResets.delete(normalized);
    return { reset: true };
  },

  async getCurrentUser() {
    const session = readStoredSession();
    return session?.user || null;
  },

  async getIdToken() {
    const session = readStoredSession();
    return session?.idToken || null;
  },
};
