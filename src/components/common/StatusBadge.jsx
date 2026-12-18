import { FileText } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';
import { STATUS_MAP } from '../../utils/constants';
import { STATUS_ICONS, STATUS_TONES } from '../../utils/categoryIcons';

export function StatusBadge({ status, compact = false, className = '' }) {
  const { t } = useTranslation();
  const entry = STATUS_MAP[status] || {
    code: status || 'UNKNOWN',
    label: status || 'Unknown',
  };
  const IconComponent = STATUS_ICONS[entry.code] || FileText;
  const toneClass = STATUS_TONES[entry.code] || 'bg-sand text-ink-900 border-ink-200';

  return (
    <span
      className={[
        'inline-flex items-center rounded-pill border py-1 font-mono text-14 font-semibold uppercase tracking-wide whitespace-nowrap',
        compact ? 'gap-1.5 px-2.5' : 'gap-2 px-3',
        toneClass,
        className,
      ].join(' ')}
    >
      <IconComponent size={14} strokeWidth={1.75} className="shrink-0" aria-hidden="true" />
      <span>{t(`status.${entry.code}`, entry.label)}</span>
    </span>
  );
}
