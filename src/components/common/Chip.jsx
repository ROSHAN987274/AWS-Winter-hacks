const TONE_MAP = {
  neutral: 'border-ink-200 bg-sand text-ink-900',
  white: 'border-ink-200 bg-white text-ink-900',
  red: 'border-rescue-red bg-rescue-red-tint text-rescue-red-text',
  amber: 'border-amber bg-amber-tint text-amber-text',
  sun: 'border-sun bg-sun-tint text-sun-text',
  leaf: 'border-leaf bg-leaf-tint text-leaf-text',
  teal: 'border-teal bg-teal-tint text-teal-text',
  navy: 'border-ink-900 bg-ink-900 text-white',
};

export function Chip({
  children,
  tone = 'neutral',
  selected = false,
  onClick,
  icon: Icon = null,
  className = '',
  ...props
}) {
  const activeClass = selected
    ? 'border-ink-900 bg-ink-900 text-white'
    : TONE_MAP[tone] || TONE_MAP.neutral;

  const baseClass =
    'inline-flex items-center gap-2 rounded-pill border px-3.5 py-1.5 text-14 font-semibold leading-tight transition-colors duration-150';

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={selected}
        className={`${baseClass} min-h-[44px] cursor-pointer hover:opacity-90 ${activeClass} ${className}`}
        {...props}
      >
        {Icon && <Icon size={16} strokeWidth={1.75} aria-hidden="true" />}
        <span>{children}</span>
      </button>
    );
  }

  return (
    <span className={`${baseClass} ${activeClass} ${className}`} {...props}>
      {Icon && <Icon size={16} strokeWidth={1.75} aria-hidden="true" />}
      <span>{children}</span>
    </span>
  );
}
