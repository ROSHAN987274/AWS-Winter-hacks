import { api } from './api';
import { isMockAuthMode } from './authService';
import { mockEmergencyStore } from './mocks/mockEmergencies';
import { assertPermission, canTransitionStatus, ForbiddenError } from '../utils/permissions';

export const dispatchService = {
  async listQueue(user) {
    assertPermission(user, 'emergency:read_all', 'Only coordinators may view the dispatch queue.');
    if (isMockAuthMode) {
      return mockEmergencyStore.listAllForCoordinator();
    }
    const { data } = await api.get('/coordinator/emergencies');
    return data;
  },

  async reviewEmergency(user, emergencyId, fromStatus, toStatus) {
    assertPermission(user, 'emergency:review', 'Only coordinators may review intake requests.');
    if (!canTransitionStatus(user, fromStatus, toStatus)) {
      throw new ForbiddenError(`Role is not allowed to transition from ${fromStatus} to ${toStatus}.`);
    }
    if (isMockAuthMode) {
      return { emergencyId, status: toStatus };
    }
    const { data } = await api.patch(`/coordinator/emergencies/${encodeURIComponent(emergencyId)}/status`, {
      status: toStatus,
    });
    return data;
  },

  async setPriority(user, emergencyId, priority) {
    assertPermission(user, 'emergency:set_priority', 'Only coordinators may adjust emergency priority.');
    if (isMockAuthMode) {
      return { emergencyId, priority };
    }
    const { data } = await api.patch(`/coordinator/emergencies/${encodeURIComponent(emergencyId)}/priority`, {
      priority,
    });
    return data;
  },

  async manageAssignment(user, emergencyId, volunteerId) {
    assertPermission(user, 'assignment:manage', 'Only coordinators may manage volunteer assignments.');
    if (isMockAuthMode) {
      return { emergencyId, volunteerId };
    }
    const { data } = await api.post(`/coordinator/emergencies/${encodeURIComponent(emergencyId)}/assign`, {
      volunteerId,
    });
    return data;
  },

  async escalate(user, emergencyId, reason) {
    assertPermission(user, 'emergency:escalate', 'Only coordinators may escalate incidents.');
    if (isMockAuthMode) {
      return { emergencyId, status: 'ESCALATED', reason };
    }
    const { data } = await api.post(`/coordinator/emergencies/${encodeURIComponent(emergencyId)}/escalate`, {
      reason,
    });
    return data;
  },

  async allocateResource(user, emergencyId, payload) {
    assertPermission(user, 'resource:allocate', 'Only coordinators may allocate relief resources.');
    if (isMockAuthMode) {
      return { emergencyId, ...payload };
    }
    const { data } = await api.post(`/coordinator/emergencies/${encodeURIComponent(emergencyId)}/resources`, payload);
    return data;
  },
};
