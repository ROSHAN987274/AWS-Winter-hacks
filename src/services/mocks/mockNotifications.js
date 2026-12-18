const SEEDED_NOTIFICATIONS = [
  {
    id: 'ntf-101',
    userId: 'usr-cit-01',
    category: 'STATUS_UPDATE',
    title: 'Responder en route (RSQ1042)',
    message: 'Karthik has departed for Adyar, Gandhi Nagar.',
    emergencyId: 'RSQ1042',
    createdAt: '2026-12-17T05:12:00.000Z',
    read: false,
  },
  {
    id: 'ntf-102',
    userId: 'usr-cit-01',
    category: 'DISPATCH',
    title: 'Request logged (RSQ1041)',
    message: 'Your medical aid request is in the coordinator triage queue.',
    emergencyId: 'RSQ1041',
    createdAt: '2026-12-17T05:05:00.000Z',
    read: true,
  },
  {
    id: 'ntf-103',
    userId: 'usr-cit-02',
    category: 'DISPATCH',
    title: 'Volunteer assigned (RSQ1099)',
    message: 'Responder nominated for Mylapore, Luz Corner.',
    emergencyId: 'RSQ1099',
    createdAt: '2026-12-17T04:10:00.000Z',
    read: false,
  },
  {
    id: 'ntf-201',
    userId: 'usr-vol-01',
    category: 'DISPATCH',
    title: 'Active task RSQ1042',
    message: 'Adyar, Gandhi Nagar flood rescue marked EN_ROUTE.',
    emergencyId: 'RSQ1042',
    createdAt: '2026-12-17T05:12:00.000Z',
    read: false,
  },
];

let notificationStore = [...SEEDED_NOTIFICATIONS];

export function resetMockNotifications() {
  notificationStore = [...SEEDED_NOTIFICATIONS];
}

export const mockNotificationStore = {
  listForUser(userId) {
    return notificationStore
      .filter((item) => item.userId === userId)
      .map((item) => ({ ...item }));
  },

  markRead(userId, notificationId) {
    notificationStore = notificationStore.map((item) =>
      item.id === notificationId && item.userId === userId
        ? { ...item, read: true }
        : item
    );
    return this.listForUser(userId);
  },

  markAllRead(userId) {
    notificationStore = notificationStore.map((item) =>
      item.userId === userId ? { ...item, read: true } : item
    );
    return this.listForUser(userId);
  },
};
