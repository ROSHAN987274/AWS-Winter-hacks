import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from './useAuth';
import { notificationService } from '../services/notificationService';
import { clearPollingTimer, registerPollingTimer } from '../services/sessionCleanup';
import { can } from '../utils/permissions';

export function useNotifications({ pollIntervalMs = 15000 } = {}) {
  const { user, isAuthenticated } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const requestEpochRef = useRef(0);

  const canPoll = isAuthenticated && can(user, 'notification:read_own');

  const fetchNotifications = useCallback(async () => {
    const requestEpoch = ++requestEpochRef.current;
    if (!canPoll) {
      setNotifications([]);
      return [];
    }
    setLoading(true);
    try {
      const list = await notificationService.listMine(user);
      if (requestEpoch === requestEpochRef.current) {
        setNotifications(Array.isArray(list) ? list : []);
      }
      return list;
    } finally {
      if (requestEpoch === requestEpochRef.current) {
        setLoading(false);
      }
    }
  }, [canPoll, user]);

  useEffect(() => {
    if (!canPoll) {
      requestEpochRef.current += 1;
      setNotifications([]);
      return undefined;
    }

    fetchNotifications();

    const intervalId = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      fetchNotifications();
    }, pollIntervalMs);

    const handleResumeRefresh = () => {
      if (typeof document === 'undefined' || !document.hidden) {
        fetchNotifications();
      }
    };

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleResumeRefresh);
    }
    if (typeof window !== 'undefined') {
      window.addEventListener('focus', handleResumeRefresh);
    }

    const unregister = registerPollingTimer(intervalId);
    return () => {
      requestEpochRef.current += 1;
      unregister();
      clearPollingTimer(intervalId);
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleResumeRefresh);
      }
      if (typeof window !== 'undefined') {
        window.removeEventListener('focus', handleResumeRefresh);
      }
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
