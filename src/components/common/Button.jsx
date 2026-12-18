import { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';

const VARIANT_CLASSES = {
  primary:
    'bg-rescue-red text-white border border-rescue-red hover:bg-rescue-red-hover active:bg-rescue-red-text',
  danger:
    'bg-rescue-red text-white border border-rescue-red hover:bg-rescue-red-hover active:bg-rescue-red-text',
  navy:
    'bg-ink-900 text-white border border-ink-900 hover:bg-ink-800 active:bg-ink-700',
  outline:
    'bg-white text-ink-900 border border-ink-200 hover:bg-sand active:bg-paper-200',
  secondary:
    'bg-white text-ink-900 border border-ink-200 hover:bg-sand active:bg-paper-200',
  ghost:
    'bg-transparent text-ink-900 border border-transparent hover:bg-sand active:bg-paper-200',
};

const SIZE_CLASSES = {
  sm: 'min-h-[44px] px-4 py-2 text-14',
  md: 'min-h-[48px] px-5 py-2.5 text-16',
  lg: 'min-h-[56px] px-6 py-3.5 text-16 font-semibold',
};

export const Button = forwardRef(function Button(
  {
    type = 'button',
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled = false,
    fullWidth = false,
    className = '',
    children,
    ...props
  },
  ref
) {
  const isDisabled = disabled || loading;

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={[
        'inline-flex items-center justify-center gap-2 rounded-control font-semibold leading-tight',
        'transition-colors duration-150',
        'disabled:cursor-not-allowed disabled:opacity-55',
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
        SIZE_CLASSES[size] || SIZE_CLASSES.md,
        fullWidth ? 'w-full' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {loading && (
        <Loader2
          size={18}
          strokeWidth={1.75}
          className="animate-spin shrink-0"
          aria-hidden="true"
        />
      )}
      <span>{children}</span>
    </button>
  );
});
