import { Minus, Plus } from 'lucide-react';

export function Stepper({
  value,
  onChange,
  min = 1,
  max = 500,
  label = 'Count',
  id,
  className = '',
}) {
  const numeric = Number(value) || min;

  return (
    <div className={`inline-flex items-center gap-3 rounded-control border border-ink-200 bg-white p-1.5 ${className}`}>
      <button
        type="button"
        onClick={() => onChange(Math.max(min, numeric - 1))}
        disabled={numeric <= min}
        aria-label={`Decrease ${label}`}
        className="inline-flex h-12 w-12 items-center justify-center rounded-control border border-ink-200 bg-sand text-ink-900 hover:bg-paper-200 disabled:cursor-not-allowed disabled:opacity-45"
      >
        <Minus size={18} strokeWidth={1.75} aria-hidden="true" />
      </button>

      <input
        id={id}
        type="number"
        min={min}
        max={max}
        value={numeric}
        onChange={(e) => {
          const parsed = Number(e.target.value);
          if (Number.isNaN(parsed)) return;
          onChange(Math.min(max, Math.max(min, Math.trunc(parsed))));
        }}
        aria-label={label}
        className="w-20 border-0 bg-transparent text-center font-mono text-22 font-bold text-ink-900 tabular-nums focus:outline-none"
      />

      <button
        type="button"
        onClick={() => onChange(Math.min(max, numeric + 1))}
        disabled={numeric >= max}
        aria-label={`Increase ${label}`}
        className="inline-flex h-12 w-12 items-center justify-center rounded-control border border-ink-200 bg-sand text-ink-900 hover:bg-paper-200 disabled:cursor-not-allowed disabled:opacity-45"
      >
        <Plus size={18} strokeWidth={1.75} aria-hidden="true" />
      </button>
    </div>
  );
}
