export function CoordinatorScene({ className = '' }) {
  return (
    <svg
      viewBox="0 0 360 240"
      className={`h-auto w-full ${className}`}
      aria-hidden="true"
    >
      <rect x="8" y="8" width="344" height="224" rx="16" fill="#FDF1E8" stroke="#0B1B2E" strokeWidth="2.5" />
      {/* Desk */}
      <path d="M28 194 H332" stroke="#0B1B2E" strokeWidth="2.5" strokeLinecap="round" />

      {/* Coordinator monitor left: triage queue */}
      <rect x="48" y="48" width="132" height="96" rx="10" fill="#0B1B2E" stroke="#0B1B2E" strokeWidth="2.5" />
      <rect x="64" y="68" width="16" height="12" rx="3" fill="#D7263D" />
      <line x1="88" y1="74" x2="162" y2="74" stroke="#F7F4EE" strokeWidth="3" strokeLinecap="round" />
      <rect x="64" y="92" width="16" height="12" rx="3" fill="#E8751A" />
      <line x1="88" y1="98" x2="152" y2="98" stroke="#F7F4EE" strokeWidth="3" strokeLinecap="round" />
      <rect x="64" y="116" width="16" height="12" rx="3" fill="#2F8F5B" />
      <line x1="88" y1="122" x2="144" y2="122" stroke="#1F8A8A" strokeWidth="3" strokeLinecap="round" />
      <path d="M104 144 V166 M84 166 H144" stroke="#0B1B2E" strokeWidth="2.5" strokeLinecap="round" />

      {/* Coordinator monitor right: locality pins */}
      <rect x="198" y="56" width="114" height="88" rx="10" fill="#FFFFFF" stroke="#0B1B2E" strokeWidth="2.5" />
      <path d="M214 122 L248 92 L292 104" fill="none" stroke="#1F8A8A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="214" cy="122" r="7" fill="#D7263D" stroke="#0B1B2E" strokeWidth="2" />
      <circle cx="248" cy="92" r="7" fill="#E5B80B" stroke="#0B1B2E" strokeWidth="2" />
      <circle cx="292" cy="104" r="7" fill="#2F8F5B" stroke="#0B1B2E" strokeWidth="2" />
      <path d="M245 144 V166 M225 166 H285" stroke="#0B1B2E" strokeWidth="2.5" strokeLinecap="round" />

      {/* Desk top */}
      <rect x="40" y="166" width="280" height="28" rx="8" fill="#FFFFFF" stroke="#0B1B2E" strokeWidth="2.5" />
    </svg>
  );
}
