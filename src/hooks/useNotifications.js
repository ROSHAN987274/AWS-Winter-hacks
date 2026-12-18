import { useCallback, useEffect, useState } from 'react';
import { useAuth } from './useAuth';
import { notificationService } from '../services/notificationService';
import { clearPollingTimer, registerPollingTimer } from '../services/sessionCleanup';
import { can } from '../utils/permissions';

export function useNotifications({ pollIntervalMs = 15000 } = {}) {
  const { user, isAuthenticated } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);

  const canPoll = isAuthenticated && can(user, 'notification:read_own');

  const fetchNotifications = useCallback(async () => {
    if (!canPoll) {
      setNotifications([]);
      return [];
    }
    setLoading(true);
    try {
      const list = await notificationService.listMine(user);
      setNotifications(list);
      return list;
    } finally {
      setLoading(false);
    }
  }, [canPoll, user]);

  useEffect(() => {
    if (!canPoll) {
      setNotifications([]);
      return undefined;
    }

    fetchNotifications();

    const intervalId = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      fetchNotifications();
    }, pollIntervalMs);

    const unregister = registerPollingTimer(intervalId);
    return () => {
      unregister();
      clearPollingTimer(intervalId);
    };
  }, [canPoll, fetchNotifications, pollIntervalMs]);

  const markAsRead = useCallback(
    async (notificationId) => {
      if (!canPoll) return;
      const updated = await notificationService.markAsRead(user, notificationId);
      setNotifications(updated);
    },
    [canPoll, user]
  );

  const markAllAsRead = useCallback(async () => {
    if (!canPoll) return;
    const updated = await notificationService.markAllAsRead(user);
    setNotifications(updated);
  }, [canPoll, user]);

  const unreadCount = notifications.filter((item) => !item.read).length;

  return {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
    refetch: fetchNotifications,
  };
}
