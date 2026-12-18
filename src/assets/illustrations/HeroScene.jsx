export function HeroScene({ className = '' }) {
  return (
    <div className={`relative overflow-hidden rounded-card border border-ink-700 bg-ink-800 p-4 shadow-soft ${className}`}>
      <svg
        viewBox="0 0 560 400"
        className="h-auto w-full"
        aria-hidden="true"
      >
        {/* Base dark street canvas */}
        <rect x="8" y="8" width="544" height="384" rx="14" fill="#12263F" stroke="#223D5E" strokeWidth="2.5" />

        {/* Subtle city blocks representing South Chennai grid */}
        <g fill="#0B1B2E" stroke="#223D5E" strokeWidth="2">
          <rect x="36" y="38" width="112" height="72" rx="8" />
          <rect x="172" y="38" width="128" height="72" rx="8" />
          <rect x="324" y="38" width="196" height="72" rx="8" />

          <rect x="36" y="136" width="112" height="92" rx="8" />
          <rect x="172" y="136" width="128" height="92" rx="8" />
          <rect x="324" y="136" width="96" height="92" rx="8" />
          <rect x="444" y="136" width="76" height="92" rx="8" />

          <rect x="36" y="254" width="192" height="106" rx="8" />
          <rect x="252" y="254" width="144" height="106" rx="8" />
          <rect x="420" y="254" width="100" height="106" rx="8" />
        </g>

        {/* Adyar river bend motif */}
        <path
          d="M20 318 C 120 290, 220 342, 340 314 C 430 294, 490 316, 540 302"
          fill="none"
          stroke="#1F8A8A"
          strokeWidth="10"
          strokeLinecap="round"
          opacity="0.35"
        />

        {/* Locality tag plates (tabular labels, non-live schematic) */}
        <g fontFamily="JetBrains Mono, monospace" fontSize="11" fill="#EFEAE0" opacity="0.82">
          <text x="50" y="64">T. NAGAR</text>
          <text x="186" y="64">ADYAR</text>
          <text x="338" y="64">VELACHERY</text>
          <text x="50" y="282">TAMBARAM CORRIDOR</text>
        </g>

        {/* Responder origin base marker */}
        <g transform="translate(88, 208)">
          <circle cx="0" cy="0" r="18" fill="#1F8A8A" opacity="0.24" />
          <circle cx="0" cy="0" r="10" fill="#1F8A8A" stroke="#F7F4EE" strokeWidth="2.5" />
          <rect x="-26" y="-34" width="74" height="22" rx="11" fill="#F7F4EE" stroke="#0B1B2E" strokeWidth="2" />
          <text x="11" y="-19" textAnchor="middle" fontFamily="Archivo, sans-serif" fontSize="10" fontWeight="700" fill="#0B1B2E">
            UNIT
          </text>
        </g>

        {/* Base route line */}
        <path
          d="M 96 208 L 160 208 L 160 122 L 312 122 L 312 240 L 432 240 L 432 146"
          fill="none"
          stroke="#EFEAE0"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.35"
        />

        {/* Single continuous animated route trace */}
        <path
          d="M 96 208 L 160 208 L 160 122 L 312 122 L 312 240 L 432 240 L 432 146"
          fill="none"
          stroke="#2F8F5B"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="10 12"
          className="anim-route-dash"
        />

        {/* Moving responder vehicle badge mid-route */}
        <g transform="translate(274, 122)">
          <rect x="-18" y="-14" width="36" height="28" rx="8" fill="#2F8F5B" stroke="#F7F4EE" strokeWidth="2.5" />
          <path d="M-6 0 H6 M0 -6 V6" stroke="#F7F4EE" strokeWidth="2.5" strokeLinecap="round" />
        </g>

        {/* Emergency destination pin */}
        <g transform="translate(432, 134)">
          <circle cx="0" cy="0" r="24" fill="#D7263D" opacity="0.22" />
          <circle cx="0" cy="0" r="14" fill="#D7263D" stroke="#F7F4EE" strokeWidth="2.5" />
          <path d="M0 -6 V1 M0 5 V5.5" stroke="#F7F4EE" strokeWidth="2.8" strokeLinecap="round" />
          <rect x="-54" y="-44" width="108" height="24" rx="12" fill="#F7F4EE" stroke="#0B1B2E" strokeWidth="2" />
          <text x="0" y="-28" textAnchor="middle" fontFamily="Archivo, sans-serif" fontSize="10" fontWeight="700" fill="#0B1B2E">
            CITIZEN PIN
          </text>
        </g>
      </svg>
    </div>
  );
}
