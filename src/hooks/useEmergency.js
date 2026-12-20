import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from './useAuth';
import { emergencyService } from '../services/emergencyService';
import { clearPollingTimer, registerPollingTimer } from '../services/sessionCleanup';
import { can } from '../utils/permissions';

/**
 * Transport-agnostic emergency data hook.
 * Currently uses visibility-aware polling (12s default) and can swap in a
 * WebSocket subscription without changing page components.
 */
export function useEmergency({
  emergencyId = null,
  pollIntervalMs = 12000,
  subscribeUpdates = null,
} = {}) {
  const { user, isAuthenticated } = useAuth();
  const [data, setData] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [lastCheckedAt, setLastCheckedAt] = useState(null);
  const requestEpochRef = useRef(0);

  const canPoll = isAuthenticated && can(user, 'emergency:read_own');

  const fetchData = useCallback(async () => {
    const requestEpoch = ++requestEpochRef.current;
    if (!canPoll) {
      setData(null);
      setTimeline([]);
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      if (emergencyId) {
        const [record, history] = await Promise.all([
          emergencyService.getMine(user, emergencyId),
          emergencyService.getMyTimeline(user, emergencyId),
        ]);
        if (requestEpoch !== requestEpochRef.current) return null;
        setData(record);
        setTimeline(Array.isArray(history) ? history : []);
        setLastCheckedAt(new Date().toISOString());
        return record;
      }

      const list = await emergencyService.listMine(user);
      if (requestEpoch !== requestEpochRef.current) return null;
      setData(list);
      setTimeline([]);
      setLastCheckedAt(new Date().toISOString());
      return list;
    } catch (err) {
      if (requestEpoch === requestEpochRef.current) {
        setError(err);
      }
      return null;
    } finally {
      if (requestEpoch === requestEpochRef.current) {
        setLoading(false);
      }
    }
  }, [canPoll, emergencyId, user]);

  useEffect(() => {
    if (!canPoll) {
      requestEpochRef.current += 1;
      setData(null);
      setTimeline([]);
      setError(null);
      setLastCheckedAt(null);
      return undefined;
    }

    fetchData();

    if (typeof subscribeUpdates === 'function') {
      const unsubscribe = subscribeUpdates(emergencyId, () => {
        fetchData();
      });
      return () => {
        requestEpochRef.current += 1;
        if (typeof unsubscribe === 'function') unsubscribe();
      };
    }

    const intervalId = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      fetchData();
    }, pollIntervalMs);

    const handleResumeRefresh = () => {
      if (typeof document === 'undefined' || !document.hidden) {
        fetchData();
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
  }, [canPoll, emergencyId, fetchData, pollIntervalMs, subscribeUpdates]);

  return {
    data,
    timeline,
    error,
    loading,
    lastCheckedAt,
    refetch: fetchData,
  };
}
