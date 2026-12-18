import { useEffect, useState } from 'react';
import { Eye, Phone } from 'lucide-react';
import { useHelplineCall } from '../../context/HelplineContext';
import { useTranslation } from '../../hooks/useTranslation';
import { LANGUAGES } from '../../utils/constants';

export function UtilityStrip() {
  const { t, language, setLanguage } = useTranslation();
  const { requestCall } = useHelplineCall();
  const [largeText, setLargeText] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(() =>
    typeof document !== 'undefined' &&
    document.documentElement.classList.contains('reduce-motion')
  );

  useEffect(() => {
    const root = document.documentElement;
    if (largeText) {
      root.classList.add('text-scale-lg');
    } else {
      root.classList.remove('text-scale-lg');
    }
  }, [largeText]);

  useEffect(() => {
    const root = document.documentElement;
    if (reduceMotion) {
      root.classList.add('reduce-motion');
      root.setAttribute('data-reduce-motion', 'true');
    } else {
      root.classList.remove('reduce-motion');
      root.setAttribute('data-reduce-motion', 'false');
    }
  }, [reduceMotion]);

  return (
    <div className="border-b border-ink-800 bg-ink-800 text-14 text-paper">
      <div className="mx-auto flex max-w-site flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => requestCall('112')}
          className="inline-flex min-h-[32px] cursor-pointer items-center gap-2 rounded-control px-2 py-1 font-semibold text-white hover:bg-ink-700 hover:underline"
        >
          <Phone size={15} strokeWidth={1.75} className="text-rescue-red-tint" aria-hidden="true" />
          <span>{t('utility.emergency')}</span>
        </button>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setLargeText((prev) => !prev)}
            aria-pressed={largeText}
            className="min-h-[32px] rounded-control border border-ink-700 px-2.5 py-1 font-mono text-14 font-semibold text-white hover:bg-ink-700"
          >
            {largeText ? t('utility.textSizeAPlus') : t('utility.textSizeA')}
          </button>

          <button
            type="button"
            onClick={() => setReduceMotion((prev) => !prev)}
            aria-pressed={reduceMotion}
            className="inline-flex min-h-[32px] items-center gap-1.5 rounded-control border border-ink-700 px-2.5 py-1 text-14 font-medium text-paper hover:bg-ink-700 hover:text-white"
          >
            <Eye size={14} strokeWidth={1.75} aria-hidden="true" />
            <span>{reduceMotion ? t('utility.reduceMotionOn') : t('utility.reduceMotion')}</span>
          </button>

          <label htmlFor="utility-language-select" className="sr-only">
            {t('utility.languageLabel')}
          </label>
          <select
            id="utility-language-select"
            aria-label={t('utility.languageLabel')}
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="min-h-[32px] rounded-control border border-ink-700 bg-ink-900 px-2.5 py-1 text-14 font-medium text-white"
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
