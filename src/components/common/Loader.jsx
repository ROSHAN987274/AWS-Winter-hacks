import { Loader2 } from 'lucide-react';

export function Loader({ label = 'Loading...', fullScreen = false }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={[
        'flex items-center gap-3 text-16 font-medium text-ink-700',
        fullScreen ? 'min-h-[40vh] justify-center' : 'py-4',
      ].join(' ')}
    >
      <Loader2
        size={20}
        strokeWidth={1.75}
        className="animate-spin text-ink-900"
        aria-hidden="true"
      />
      <span>{label}</span>
    </div>
  );
}
