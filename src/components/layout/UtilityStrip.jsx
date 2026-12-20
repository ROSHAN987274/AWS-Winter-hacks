import { useEffect, useState } from 'react';
import { Monitor, Moon, Phone, Sun } from 'lucide-react';
import { useHelplineCall } from '../../context/HelplineContext';
import { useTheme } from '../../context/ThemeContext';
import { useTranslation } from '../../hooks/useTranslation';
import { LANGUAGES } from '../../utils/constants';

export function UtilityStrip() {
  const { t, language, setLanguage } = useTranslation();
  const { requestCall } = useHelplineCall();
  const { themeMode, cycleThemeMode } = useTheme();
  const [largeText, setLargeText] = useState(
    () =>
      typeof document !== 'undefined' &&
      document.documentElement.classList.contains('text-scale-lg')
  );

  useEffect(() => {
    const root = document.documentElement;
    if (largeText) {
      root.classList.add('text-scale-lg');
    } else {
      root.classList.remove('text-scale-lg');
    }
  }, [largeText]);

  const ThemeIcon =
    themeMode === 'dark' ? Moon : themeMode === 'light' ? Sun : Monitor;
  const themeLabel =
    themeMode === 'dark'
      ? t('utility.themeDark')
      : themeMode === 'light'
      ? t('utility.themeLight')
      : t('utility.themeSystem');
  const themeShortLabel =
    themeMode === 'dark' ? 'Dark' : themeMode === 'light' ? 'Light' : 'Auto';

  return (
    <div className="border-b border-ink-800 bg-ink-800 text-14 text-paper">
      <div className="mx-auto flex max-w-site flex-wrap items-center justify-between gap-1.5 px-3 py-1.5 sm:gap-2 sm:px-6 sm:py-2 lg:px-8">
        <button
          type="button"
          onClick={() => requestCall('112')}
          className="inline-flex min-h-[30px] cursor-pointer items-center gap-1.5 rounded-control px-1.5 py-0.5 text-14 font-semibold text-white hover:bg-ink-700 hover:underline sm:min-h-[32px] sm:gap-2 sm:px-2 sm:py-1"
        >
          <Phone size={14} strokeWidth={1.75} className="shrink-0 text-rescue-red-tint" aria-hidden="true" />
          <span>{t('utility.emergency')}</span>
        </button>

        <div className="flex items-center gap-1.5 sm:gap-3">
          <button
            type="button"
            onClick={() => setLargeText((prev) => !prev)}
            aria-pressed={largeText}
            className="min-h-[30px] whitespace-nowrap rounded-control border border-ink-700 px-2 py-0.5 font-mono text-14 font-semibold text-white hover:bg-ink-700 sm:min-h-[32px] sm:px-2.5 sm:py-1"
          >
            {largeText ? t('utility.textSizeAPlus') : t('utility.textSizeA')}
          </button>

          <button
            type="button"
            onClick={cycleThemeMode}
            aria-label={`${themeLabel}. Click to switch between System, Light, and Dark mode`}
            title={`${themeLabel} (click to switch)`}
            className="inline-flex min-h-[30px] whitespace-nowrap items-center gap-1 rounded-control border border-ink-700 px-2 py-0.5 text-14 font-medium text-paper hover:bg-ink-700 hover:text-white sm:min-h-[32px] sm:gap-1.5 sm:px-2.5 sm:py-1"
          >
            <ThemeIcon size={14} strokeWidth={1.75} className="shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">{themeLabel}</span>
            <span className="sm:hidden">{themeShortLabel}</span>
          </button>

          <label htmlFor="utility-language-select" className="sr-only">
            {t('utility.languageLabel')}
          </label>
          <select
            id="utility-language-select"
            aria-label={t('utility.languageLabel')}
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="min-h-[30px] rounded-control border border-ink-700 bg-ink-900 px-2 py-0.5 text-14 font-medium text-white sm:min-h-[32px] sm:px-2.5 sm:py-1"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.value} value={lang.value}>
                {lang.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
