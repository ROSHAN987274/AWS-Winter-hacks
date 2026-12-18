import { forwardRef } from 'react';

export const ErrorBanner = forwardRef(function ErrorBanner(
  { title = 'There is a problem', message, errors = [], className = '' },
  ref
) {
  if (!message && (!errors || errors.length === 0)) {
    return null;
  }

  const handleAnchorClick = (event, fieldId) => {
    event.preventDefault();
    const target = document.getElementById(fieldId);
    if (target) {
      target.scrollIntoView({ behavior: 'auto', block: 'center' });
      target.focus();
    }
  };

  return (
    <div
      ref={ref}
      role="alert"
      aria-labelledby="error-summary-title"
      tabIndex={-1}
      className={`rounded-card border-2 border-rescue-red bg-rescue-red-tint p-5 text-left shadow-soft ${className}`}
    >
      <h2
        id="error-summary-title"
        className="font-heading text-18 font-bold text-rescue-red-text"
      >
        {title}
      </h2>
      {message && (
        <p className="mt-1.5 text-16 text-ink-900">{message}</p>
      )}
      {errors.length > 0 && (
        <ul className="mt-2.5 list-disc space-y-1 pl-5 text-16">
          {errors.map((err, idx) => (
            <li key={`${err.fieldId || 'err'}-${idx}`}>
              {err.fieldId ? (
                <a
                  href={`#${err.fieldId}`}
                  onClick={(e) => handleAnchorClick(e, err.fieldId)}
                  className="font-semibold text-rescue-red-text underline hover:text-ink-900"
                >
                  {err.message}
                </a>
              ) : (
                <span className="font-semibold text-rescue-red-text">
                  {err.message}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
});
