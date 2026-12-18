export function VolunteerScene({ className = '' }) {
  return (
    <svg
      viewBox="0 0 420 260"
      className={`h-auto w-full ${className}`}
      role="img"
      aria-label="Volunteer zone matching schematic showing skill filter, privacy zone preview, and route acceptance"
    >
      <rect x="6" y="6" width="408" height="248" rx="16" fill="#E6F4F4" stroke="#0B1B2E" strokeWidth="2.5" />

      {/* Left Panel: Responder Card & Verified Skills */}
      <rect x="20" y="20" width="174" height="220" rx="12" fill="#FFFFFF" stroke="#0B1B2E" strokeWidth="2.5" />
      <rect x="34" y="34" width="146" height="26" rx="8" fill="#0B1B2E" />
      <text x="107" y="51" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10.5" fontWeight="700" fill="#5FD6C2">
        VETTED RESPONDER
      </text>

      <circle cx="62" cy="92" r="18" fill="#1F8A8A" stroke="#0B1B2E" strokeWidth="2" />
      <text x="62" y="96" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#FFFFFF">
        KS
      </text>
      <text x="90" y="88" fontFamily="Archivo, sans-serif" fontSize="12" fontWeight="700" fill="#0B1B2E">
        Active: 10 km
      </text>
      <text x="90" y="104" fontFamily="JetBrains Mono, monospace" fontSize="10" fill="#33465C">
        Velachery Zone
      </text>

      <rect x="34" y="124" width="68" height="24" rx="8" fill="#E9F5EE" stroke="#2F8F5B" strokeWidth="1.5" />
      <text x="68" y="140" textAnchor="middle" fontFamily="Archivo, sans-serif" fontSize="10" fontWeight="700" fill="#1E663F">
        FLOOD BOAT
      </text>
      <rect x="110" y="124" width="70" height="24" rx="8" fill="#FDF1E6" stroke="#E8751A" strokeWidth="1.5" />
      <text x="145" y="140" textAnchor="middle" fontFamily="Archivo, sans-serif" fontSize="10" fontWeight="700" fill="#8C3F04">
        FIRST AID
      </text>

      <rect x="34" y="160" width="146" height="64" rx="10" fill="#F7F4EE" stroke="#0B1B2E" strokeWidth="1.8" />
      <text x="44" y="178" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#0B1B2E">
        TASK OFFER #RSQ1042
      </text>
      <text x="44" y="194" fontFamily="Atkinson Hyperlegible Next, sans-serif" fontSize="10" fill="#33465C">
        Zone shown before accept
      </text>
      <rect x="44" y="202" width="126" height="16" rx="6" fill="#2F8F5B" />
      <text x="107" y="213" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9" fontWeight="700" fill="#FFFFFF">
        ACCEPT -&gt; VIEW STREET
      </text>

      {/* Connector */}
      <path d="M 198 130 H 222" stroke="#0B1B2E" strokeWidth="3" strokeDasharray="4 4" strokeLinecap="round" />
      <polygon points="218,123 230,130 218,137" fill="#0B1B2E" />

      {/* Right Panel: Interactive Route Map */}
      <rect x="232" y="20" width="168" height="220" rx="12" fill="#0B1B2E" stroke="#0B1B2E" strokeWidth="2.5" />
      <path d="M244 80 H388 M244 135 H388 M290 36 V200 M344 36 V200" stroke="#1E3A5F" strokeWidth="1.5" />
      <circle cx="352" cy="78" r="34" fill="#D7263D" fillOpacity="0.18" stroke="#D7263D" strokeWidth="1.8" strokeDasharray="4 3" />

      {/* Route arc */}
      <path
        d="M 268 176 C 282 126, 326 146, 352 78"
        fill="none"
        stroke="#5FD6C2"
        strokeWidth="3.5"
        strokeDasharray="6 5"
        strokeLinecap="round"
      />
      <circle cx="268" cy="176" r="9" fill="#2F8F5B" stroke="#FFFFFF" strokeWidth="2" />
      <circle cx="352" cy="78" r="10" fill="#D7263D" stroke="#FFFFFF" strokeWidth="2" />

      <rect x="246" y="198" width="140" height="28" rx="8" fill="#12263F" stroke="#5FD6C2" strokeWidth="1.5" />
      <text x="316" y="216" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="700" fill="#FFFFFF">
        EN_ROUTE -&gt; RESOLVED
      </text>
    </svg>
  );
}
