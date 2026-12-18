import { AlertTriangle } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';
import { PRIORITY_MAP } from '../../utils/constants';
import { PRIORITY_ICONS } from '../../utils/categoryIcons';

const PRIORITY_BADGE_MAP = {
  CRITICAL: 'bg-rescue-red-tint text-rescue-red-text border-rescue-red',
  HIGH: 'bg-amber-tint text-amber-text border-amber',
  MEDIUM: 'bg-sun-tint text-sun-text border-sun',
  NORMAL: 'bg-leaf-tint text-leaf-text border-leaf',
};

export function PriorityTag({ priority, showBar = true, className = '' }) {
  const { t } = useTranslation();
  const entry = PRIORITY_MAP[priority] || {
    code: priority || 'NORMAL',
    label: priority || 'Normal',
  };
  const IconComponent = PRIORITY_ICONS[entry.code] || AlertTriangle;
  const toneClass = PRIORITY_BADGE_MAP[entry.code] || PRIORITY_BADGE_MAP.NORMAL;

  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 rounded-pill border px-3 py-1 font-mono text-14 font-semibold uppercase tracking-wide whitespace-nowrap',
        toneClass,
        className,
      ].join(' ')}
    >
      {showBar && (
        <IconComponent size={14} strokeWidth={1.75} className="shrink-0" aria-hidden="true" />
      )}
      <span>{t(`priority.${entry.code}`, entry.label)}</span>
    </span>
  );
}
