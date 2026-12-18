import { Phone } from 'lucide-react';
import { useHelplineCall } from '../../context/HelplineContext';
import { useTranslation } from '../../hooks/useTranslation';

export function EmergencyCallPill({ number = '112', labelKey = 'landing.heroCall112', className = '' }) {
  const { t } = useTranslation();
  const { requestCall } = useHelplineCall();

  return (
    <button
      type="button"
      onClick={() => requestCall(number)}
      className={`poster-press inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-pill border-2 border-ink-900 bg-rescue-red-tint px-4 py-1.5 text-left text-14 font-bold text-rescue-red-text shadow-hard hover:bg-white ${className}`}
    >
      <Phone size={15} strokeWidth={2.2} className="shrink-0" aria-hidden="true" />
      <span>{t(labelKey)}</span>
    </button>
  );
}
