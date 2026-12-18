import { AlertTriangle } from 'lucide-react';
import { PRIORITY_ICONS } from '../../utils/categoryIcons';

const STYLE_MAP = {
  CRITICAL: {
    base: 'border-rescue-red bg-rescue-red-tint text-rescue-red-text',
    active: 'border-rescue-red bg-rescue-red text-white',
  },
  HIGH: {
    base: 'border-amber bg-amber-tint text-amber-text',
    active: 'border-amber bg-amber text-ink-900',
  },
  MEDIUM: {
    base: 'border-sun bg-sun-tint text-sun-text',
    active: 'border-ink-900 bg-sun text-ink-900',
  },
  NORMAL: {
    base: 'border-leaf bg-leaf-tint text-leaf-text',
    active: 'border-leaf bg-leaf text-white',
  },
};

export function UrgencyButton({
  code,
  label,
  description,
  selected = false,
  onClick,
  className = '',
}) {
  const IconComponent = PRIORITY_ICONS[code] || AlertTriangle;
  const theme = STYLE_MAP[code] || STYLE_MAP.NORMAL;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={[
        'flex min-h-[64px] w-full items-start gap-3.5 rounded-card border-2 p-4 text-left transition-colors duration-150',
        selected ? theme.active : `${theme.base} hover:opacity-95`,
        className,
      ].join(' ')}
    >
      <IconComponent size={22} strokeWidth={1.75} className="mt-0.5 shrink-0" aria-hidden="true" />
      <span className="min-w-0">
        <span className="block font-heading text-18 font-bold leading-snug">{label}</span>
        {description && (
          <span className={`mt-1 block text-14 ${selected ? 'opacity-95' : 'text-ink-700'}`}>
            {description}
          </span>
        )}
      </span>
    </button>
  );
}
