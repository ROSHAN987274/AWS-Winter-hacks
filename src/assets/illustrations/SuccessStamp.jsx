export function SuccessStamp({ className = '' }) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={`h-24 w-24 ${className}`}
      aria-hidden="true"
    >
      <circle cx="60" cy="60" r="50" fill="#E9F5EE" stroke="#2F8F5B" strokeWidth="3" strokeDasharray="8 5" />
      <circle cx="60" cy="60" r="38" fill="#2F8F5B" stroke="#0B1B2E" strokeWidth="2.5" />
      <path d="M44 60 L55 71 L77 48" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
