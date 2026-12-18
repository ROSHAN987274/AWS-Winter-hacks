export function AdminScene({ className = '' }) {
  return (
    <svg
      viewBox="0 0 360 240"
      className={`h-auto w-full ${className}`}
      aria-hidden="true"
    >
      <rect x="8" y="8" width="344" height="224" rx="16" fill="#EFEAE0" stroke="#0B1B2E" strokeWidth="2.5" />

      {/* Governance checklist panel */}
      <rect x="52" y="42" width="164" height="156" rx="14" fill="#FFFFFF" stroke="#0B1B2E" strokeWidth="2.5" />
      <rect x="74" y="68" width="18" height="18" rx="5" fill="#2F8F5B" stroke="#0B1B2E" strokeWidth="2" />
      <line x1="104" y1="77" x2="192" y2="77" stroke="#0B1B2E" strokeWidth="2.5" strokeLinecap="round" />

      <rect x="74" y="106" width="18" height="18" rx="5" fill="#2F8F5B" stroke="#0B1B2E" strokeWidth="2" />
      <line x1="104" y1="115" x2="180" y2="115" stroke="#0B1B2E" strokeWidth="2.5" strokeLinecap="round" />

      <rect x="74" y="144" width="18" height="18" rx="5" fill="#E5B80B" stroke="#0B1B2E" strokeWidth="2" />
      <line x1="104" y1="153" x2="168" y2="153" stroke="#0B1B2E" strokeWidth="2.5" strokeLinecap="round" />

      {/* Shield badge */}
      <path
        d="M274 58 L314 74 V116 C314 148, 294 172, 274 182 C254 172, 234 148, 234 116 V74 Z"
        fill="#0B1B2E"
        stroke="#0B1B2E"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M259 116 L269 127 L291 103" fill="none" stroke="#1F8A8A" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
