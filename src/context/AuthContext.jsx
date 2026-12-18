import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService';
import { registerAuthHandlers } from '../services/api';
import { clearAllClientSessionData } from '../services/sessionCleanup';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [language, setLanguage] = useState('en');

  const performFullReset = useCallback(() => {
    setUser(null);
    setLanguage('en');
    clearAllClientSessionData();
  }, []);

  const refreshUser = useCallback(async () => {
    setLoading(true);
    try {
      const current = await authService.getCurrentUser();
      setUser(current);
      if (current?.preferredLanguage) {
        setLanguage(current.preferredLanguage);
      }
      return current;
    } finally {
      setLoading(false);
    }
  }, []);

  const signIn = useCallback(async (credentials) => {
    // Clear any prior user session, timers, and cached state before switching accounts
    performFullReset();
    const signedInUser = await authService.signIn(credentials);
    setUser(signedInUser);
    if (signedInUser?.preferredLanguage) {
      setLanguage(signedInUser.preferredLanguage);
    }
    return signedInUser;
  }, [performFullReset]);

  const signUp = useCallback(async (payload) => {
    return authService.signUp(payload);
  }, []);

  const confirmSignUp = useCallback(async (payload) => {
    return authService.confirmSignUp(payload);
  }, []);

  const signOut = useCallback(async () => {
    performFullReset();
    await authService.signOut();
  }, [performFullReset]);

  const forgotPassword = useCallback(async (payload) => {
    return authService.forgotPassword(payload);
  }, []);

  const confirmForgotPassword = useCallback(async (payload) => {
    return authService.confirmForgotPassword(payload);
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language || 'en';
    }
  }, [language]);

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const syncVisibility = () => {
      document.documentElement.classList.toggle('tab-hidden', Boolean(document.hidden));
    };
    syncVisibility();
    document.addEventListener('visibilitychange', syncVisibility);
    return () => {
      document.removeEventListener('visibilitychange', syncVisibility);
    };
  }, []);

  useEffect(() => {
    registerAuthHandlers({
      getToken: () => authService.getIdToken(),
      onUnauthorized: () => {
        performFullReset();
      },
    });
    refreshUser();
  }, [performFullReset, refreshUser]);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      isMockMode: authService.isMockMode,
      language,
      setLanguage,
      signIn,
      signUp,
      confirmSignUp,
      signOut,
      forgotPassword,
      confirmForgotPassword,
      refreshUser,
    }),
    [
      user,
      loading,
      language,
      signIn,
      signUp,
      confirmSignUp,
      signOut,
      forgotPassword,
      confirmForgotPassword,
      refreshUser,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
