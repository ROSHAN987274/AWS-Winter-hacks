import { forwardRef, useId } from 'react';

export const Select = forwardRef(function Select(
  {
    id,
    label,
    hint,
    error,
    required = false,
    disabled = false,
    options = [],
    placeholder,
    className = '',
    selectClassName = '',
    children,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const fieldId = id || generatedId;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={fieldId}
          className="block text-16 font-semibold text-ink-900"
        >
          {label}
          {required && (
            <span className="ml-1 font-bold text-rescue-red-text" aria-hidden="true">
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
      <select
        ref={ref}
        id={fieldId}
        disabled={disabled}
        required={required}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={describedBy}
        className={[
          'w-full min-h-[48px] rounded-control px-4 py-2.5 text-16 text-ink-900 bg-white',
          'border transition-colors duration-150',
          error
            ? 'border-rescue-red bg-rescue-red-tint'
            : 'border-ink-200 hover:border-ink-700',
          'disabled:cursor-not-allowed disabled:bg-sand disabled:text-ink-500',
          selectClassName,
        ]
          .filter(Boolean)
          .join(' ')}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
        {children}
      </select>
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
