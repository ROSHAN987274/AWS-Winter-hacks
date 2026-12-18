const cleanupCallbacks = new Set();
const activeIntervals = new Set();

export function registerSessionCleanup(fn) {
  if (typeof fn !== 'function') return () => {};
  cleanupCallbacks.add(fn);
  return () => cleanupCallbacks.delete(fn);
}

export function registerPollingTimer(intervalId) {
  activeIntervals.add(intervalId);
  return () => {
    window.clearInterval(intervalId);
    activeIntervals.delete(intervalId);
  };
}

export function clearPollingTimer(intervalId) {
  if (intervalId) {
    window.clearInterval(intervalId);
    activeIntervals.delete(intervalId);
  }
}

export function clearAllClientSessionData() {
  for (const id of activeIntervals) {
    window.clearInterval(id);
  }
  activeIntervals.clear();

  for (const fn of cleanupCallbacks) {
    try {
      fn();
    } catch {
      // Continue clearing remaining stores
    }
  }

  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      window.sessionStorage.clear();
    }
  } catch {
    // Ignore storage access errors
  }
}
