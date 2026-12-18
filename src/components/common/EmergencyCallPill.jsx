import { Phone } from 'lucide-react';
import { useHelplineCall } from '../../context/HelplineContext';
import { useTranslation } from '../../hooks/useTranslation';

export function EmergencyCallPill({
  number = '112',
  labelKey = 'landing.heroCall112',
  label,
  compact = false,
  className = '',
}) {
  const { t } = useTranslation();
  const { requestCall } = useHelplineCall();

  return (
    <button
      type="button"
      onClick={() => requestCall(number)}
      className={`poster-press inline-flex cursor-pointer items-center gap-2 rounded-pill border-2 border-ink-900 bg-rescue-red-tint text-left text-14 font-bold text-rescue-red-text shadow-hard hover:bg-white ${
        compact ? 'min-h-[40px] px-3.5 py-1 font-mono tabular-nums' : 'min-h-[44px] px-4 py-1.5'
      } ${className}`}
    >
      <Phone size={15} strokeWidth={2.2} className="shrink-0" aria-hidden="true" />
      <span>{label || t(labelKey)}</span>
    </button>
  );
}
