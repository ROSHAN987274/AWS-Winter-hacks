import { api } from './api';
import { isMockAuthMode } from './authService';
import { SEEDED_MOCK_USERS } from './mocks/mockUsers';
import { assertPermission } from '../utils/permissions';

export const adminService = {
  async listUsers(user) {
    assertPermission(user, 'user:manage', 'Only administrators may view user accounts.');
    if (isMockAuthMode) {
      return SEEDED_MOCK_USERS.map(({ id, fullName, email, role, status, locality }) => ({
        id,
        fullName,
        email,
        role,
        status,
        locality,
      }));
    }
    const { data } = await api.get('/admin/users');
    return data;
  },

  async approveVolunteer(user, targetUserId) {
    assertPermission(user, 'user:manage', 'Only administrators may approve volunteer accounts.');
    if (isMockAuthMode) {
      return { id: targetUserId, status: 'ACTIVE' };
    }
    const { data } = await api.post(`/admin/users/${encodeURIComponent(targetUserId)}/approve`);
    return data;
  },

  async setUserRole(user, targetUserId, role) {
    assertPermission(user, 'user:set_role', 'Only administrators may change user roles.');
    if (isMockAuthMode) {
      return { id: targetUserId, role };
    }
    const { data } = await api.patch(`/admin/users/${encodeURIComponent(targetUserId)}/role`, {
      role,
    });
    return data;
  },

  async getAuditLog(user) {
    assertPermission(user, 'audit:read', 'Only administrators may read the audit log.');
    if (isMockAuthMode) {
      return [];
    }
    const { data } = await api.get('/admin/audit');
    return data;
  },

  async updatePlatformConfig(user, config) {
    assertPermission(user, 'platform:config', 'Only administrators may update platform settings.');
    if (isMockAuthMode) {
      return config;
    }
    const { data } = await api.put('/admin/platform/config', config);
    return data;
  },
};
