import { X } from 'lucide-react';

const TONE_CLASSES = {
  info: 'border-teal bg-teal-tint text-teal-text',
  success: 'border-leaf bg-leaf-tint text-leaf-text',
  warning: 'border-sun bg-sun-tint text-sun-text',
  error: 'border-rescue-red bg-rescue-red-tint text-rescue-red-text',
};

export function Toast({ message, tone = 'info', onDismiss, className = '' }) {
  if (!message) return null;

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      aria-live={tone === 'error' ? 'assertive' : 'polite'}
      className={[
        'flex items-center justify-between gap-3 rounded-card border-l-4 border px-4 py-3 shadow-soft',
        TONE_CLASSES[tone] || TONE_CLASSES.info,
        className,
      ].join(' ')}
    >
      <p className="text-16 font-semibold text-ink-900">{message}</p>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notice"
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-control text-ink-700 hover:bg-white/60 hover:text-ink-900"
        >
          <X size={18} strokeWidth={1.75} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
