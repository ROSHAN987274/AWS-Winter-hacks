import { Link } from 'react-router-dom';
import { MoreHorizontal } from 'lucide-react';
import { CATEGORY_ICONS, CATEGORY_TONES } from '../../utils/categoryIcons';

export function CategoryTile({
  code,
  label,
  hint,
  to,
  selected = false,
  onClick,
  className = '',
}) {
  const IconComponent = CATEGORY_ICONS[code] || MoreHorizontal;
  const tone = CATEGORY_TONES[code] || CATEGORY_TONES.OTHER;

  const baseClass = [
    'card-lift group flex flex-col justify-between rounded-card border p-5 text-left shadow-soft transition-colors duration-150',
    selected
      ? 'border-ink-900 bg-ink-900 text-white'
      : 'border-ink-200 bg-white text-ink-900 hover:border-ink-700',
    className,
  ].join(' ');

  const inner = (
    <>
      <div
        className={`inline-flex h-12 w-12 items-center justify-center rounded-control border ${
          selected ? 'border-ink-700 bg-ink-800 text-white' : `${tone.bg} ${tone.border} ${tone.text}`
        }`}
      >
        <IconComponent size={24} strokeWidth={1.75} aria-hidden="true" />
      </div>
      <div className="mt-5">
        <h3
          className={`font-heading text-18 font-bold leading-snug ${
            selected ? 'text-white' : 'text-ink-900'
          }`}
        >
          {label}
        </h3>
        {hint && (
          <p
            className={`mt-1.5 text-14 leading-snug ${
              selected ? 'text-paper' : 'text-ink-700'
            }`}
          >
            {hint}
          </p>
        )}
      </div>
    </>
  );

  if (to) {
    return (
      <Link to={to} className={`${baseClass} no-underline`}>
        {inner}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`${baseClass} w-full cursor-pointer`}
    >
      {inner}
    </button>
  );
}
