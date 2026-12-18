import { api } from './api';
import { isMockAuthMode } from './authService';
import { mockNotificationStore } from './mocks/mockNotifications';
import { registerSessionCleanup } from './sessionCleanup';
import { isActiveAccount } from '../utils/permissions';

let notificationCache = [];

registerSessionCleanup(() => {
  notificationCache = [];
});

export const notificationService = {
  async listMine(user) {
    if (!isActiveAccount(user)) return [];
    if (isMockAuthMode) {
      notificationCache = mockNotificationStore.listForUser(user.id);
      return notificationCache;
    }
    const { data } = await api.get('/notifications');
    notificationCache = Array.isArray(data) ? data : [];
    return notificationCache;
  },

  async markAsRead(user, notificationId) {
    if (!isActiveAccount(user)) return [];
    if (isMockAuthMode) {
      notificationCache = mockNotificationStore.markRead(user.id, notificationId);
      return notificationCache;
    }
    await api.patch(`/notifications/${encodeURIComponent(notificationId)}/read`);
    return this.listMine(user);
  },

  async markAllAsRead(user) {
    if (!isActiveAccount(user)) return [];
    if (isMockAuthMode) {
      notificationCache = mockNotificationStore.markAllRead(user.id);
      return notificationCache;
    }
    await api.post('/notifications/read-all');
    return this.listMine(user);
  },
};
