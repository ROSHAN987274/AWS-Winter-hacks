export function VolunteerScene({ className = '' }) {
  return (
    <svg
      viewBox="0 0 360 240"
      className={`h-auto w-full ${className}`}
      aria-hidden="true"
    >
      <rect x="8" y="8" width="344" height="224" rx="16" fill="#E6F4F4" stroke="#0B1B2E" strokeWidth="2.5" />
      <path d="M32 198 H328" stroke="#0B1B2E" strokeWidth="2.5" strokeLinecap="round" />

      {/* Responder card & route map */}
      <rect x="196" y="42" width="124" height="114" rx="12" fill="#FFFFFF" stroke="#0B1B2E" strokeWidth="2.5" />
      <path d="M214 128 C 234 94, 266 116, 294 74" fill="none" stroke="#1F8A8A" strokeWidth="3" strokeDasharray="6 6" strokeLinecap="round" />
      <circle cx="294" cy="74" r="9" fill="#D7263D" stroke="#0B1B2E" strokeWidth="2.5" />
      <circle cx="214" cy="128" r="7" fill="#2F8F5B" stroke="#0B1B2E" strokeWidth="2.5" />

      {/* Minimalist faceless responder figure in teal vest + first-aid kit */}
      <circle cx="116" cy="82" r="22" fill="#F7F4EE" stroke="#0B1B2E" strokeWidth="2.5" />
      <path d="M74 198 V142 C74 122, 158 122, 158 142 V198" fill="#1F8A8A" stroke="#0B1B2E" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M104 122 V198 M128 122 V198" stroke="#F7F4EE" strokeWidth="2.5" strokeLinecap="round" />

      {/* Medical relief case */}
      <rect x="138" y="146" width="50" height="38" rx="8" fill="#FFFFFF" stroke="#0B1B2E" strokeWidth="2.5" />
      <path d="M157 165 H169 M163 159 V171" stroke="#D7263D" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
}
