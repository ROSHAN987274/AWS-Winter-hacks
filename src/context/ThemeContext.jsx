import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const THEME_STORAGE_KEY = 'resqlink_theme_mode';
const VALID_MODES = ['system', 'light', 'dark'];

export const ThemeContext = createContext({
  themeMode: 'system',
  resolvedTheme: 'light',
  setThemeMode: () => {},
  cycleThemeMode: () => {},
});

function getSystemPreference() {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getInitialThemeMode() {
  if (typeof window === 'undefined') return 'system';
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved && VALID_MODES.includes(saved)) return saved;
  } catch {
    // Ignore storage access restrictions
  }
  return 'system';
}

export function ThemeProvider({ children }) {
  const [themeMode, setThemeModeState] = useState(getInitialThemeMode);
  const [systemTheme, setSystemTheme] = useState(getSystemPreference);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e) => setSystemTheme(e.matches ? 'dark' : 'light');
    handleChange(mql);
    if (mql.addEventListener) {
      mql.addEventListener('change', handleChange);
      return () => mql.removeEventListener('change', handleChange);
    }
    mql.addListener(handleChange);
    return () => mql.removeListener(handleChange);
  }, []);

  const resolvedTheme = themeMode === 'system' ? systemTheme : themeMode;

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.setAttribute('data-theme-mode', themeMode);
    root.setAttribute('data-theme', resolvedTheme);
    root.classList.toggle('theme-dark', resolvedTheme === 'dark');
    root.style.colorScheme = resolvedTheme;
  }, [themeMode, resolvedTheme]);

  const setThemeMode = useCallback((nextMode) => {
    const valid = VALID_MODES.includes(nextMode) ? nextMode : 'system';
    setThemeModeState(valid);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, valid);
    } catch {
      // Ignore storage access restrictions
    }
  }, []);

  const cycleThemeMode = useCallback(() => {
    setThemeModeState((prev) => {
      const idx = VALID_MODES.indexOf(prev);
      const next = VALID_MODES[(idx + 1) % VALID_MODES.length];
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      themeMode,
      resolvedTheme,
      setThemeMode,
      cycleThemeMode,
    }),
    [themeMode, resolvedTheme, setThemeMode, cycleThemeMode]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
