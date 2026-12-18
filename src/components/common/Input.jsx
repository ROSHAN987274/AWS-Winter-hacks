import { forwardRef, useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export const Input = forwardRef(function Input(
  {
    id,
    label,
    hint,
    error,
    required = false,
    disabled = false,
    type = 'text',
    className = '',
    inputClassName = '',
    ...props
  },
  ref
) {
  const generatedId = useId();
  const fieldId = id || generatedId;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  const isPasswordField = type === 'password';
  const [showPassword, setShowPassword] = useState(false);
  const resolvedType = isPasswordField
    ? showPassword
      ? 'text'
      : 'password'
    : type;

  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={fieldId}
          className="block text-16 font-semibold text-ink-900"
        >
          {label}
          {required && (
            <span
              className="ml-1 font-bold text-rescue-red-text"
              aria-hidden="true"
            >
              *
            </span>
          )}
        </label>
      )}
      {hint && (
        <p id={hintId} className="text-14 text-ink-500">
          {hint}
        </p>
      )}
      <div className="relative">
        <input
          ref={ref}
          id={fieldId}
          type={resolvedType}
          disabled={disabled}
          required={required}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={describedBy}
          className={[
            'block w-full min-h-[48px] rounded-control py-2.5 text-16 text-ink-900 bg-white',
            isPasswordField ? 'pl-4 pr-12' : 'px-4',
            'border-2 transition-colors duration-150',
            error
              ? 'border-rescue-red bg-rescue-red-tint'
              : 'border-ink-200 focus:border-ink-900 hover:border-ink-700',
            'disabled:cursor-not-allowed disabled:bg-sand disabled:text-ink-500',
            inputClassName,
          ]
            .filter(Boolean)
            .join(' ')}
          {...props}
        />

        {isPasswordField && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            disabled={disabled}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            aria-pressed={showPassword}
            className="absolute inset-y-0 right-1 my-auto inline-flex h-[42px] w-[42px] items-center justify-center rounded-control text-ink-700 hover:bg-sand hover:text-ink-900 disabled:opacity-45"
          >
            {showPassword ? (
              <EyeOff size={18} strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Eye size={18} strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>
        )}
      </div>
      {error && (
        <p
          id={errorId}
          role="alert"
          className="text-14 font-semibold text-rescue-red-text"
        >
          Error: {error}
        </p>
      )}
    </div>
  );
});
