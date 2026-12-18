export function CitizenScene({ className = '' }) {
  return (
    <svg
      viewBox="0 0 360 240"
      className={`h-auto w-full ${className}`}
      aria-hidden="true"
    >
      <rect x="8" y="8" width="344" height="224" rx="16" fill="#FBE9EC" stroke="#0B1B2E" strokeWidth="2.5" />
      <path d="M32 198 H328" stroke="#0B1B2E" strokeWidth="2.5" strokeLinecap="round" />

      {/* Mobile reporting screen */}
      <rect x="64" y="42" width="110" height="156" rx="16" fill="#FFFFFF" stroke="#0B1B2E" strokeWidth="2.5" />
      <rect x="80" y="64" width="78" height="26" rx="8" fill="#FBE9EC" stroke="#D7263D" strokeWidth="2" />
      <rect x="80" y="102" width="78" height="16" rx="6" fill="#EFEAE0" />
      <rect x="80" y="126" width="56" height="16" rx="6" fill="#EFEAE0" />
      <rect x="80" y="156" width="78" height="26" rx="10" fill="#D7263D" />

      {/* Verified response shield & location pin */}
      <circle cx="248" cy="112" r="48" fill="#FFFFFF" stroke="#0B1B2E" strokeWidth="2.5" />
      <path d="M182 112 H194" stroke="#1F8A8A" strokeWidth="3" strokeDasharray="4 4" strokeLinecap="round" />
      <circle cx="248" cy="100" r="14" fill="#1F8A8A" stroke="#0B1B2E" strokeWidth="2.5" />
      <path d="M242 100 L246 105 L255 95" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="224" y1="132" x2="272" y2="132" stroke="#0B1B2E" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}
