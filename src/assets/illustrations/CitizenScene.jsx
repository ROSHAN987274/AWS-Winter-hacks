export function CitizenScene({ className = '' }) {
  return (
    <svg
      viewBox="0 0 420 260"
      className={`h-auto w-full ${className}`}
      role="img"
      aria-label="5-step citizen emergency intake form schematic linking category, GPS pin, severity, and tracking receipt RSQ-1042"
    >
      {/* Outer blueprint card */}
      <rect x="6" y="6" width="408" height="248" rx="16" fill="#FBE9EC" stroke="#0B1B2E" strokeWidth="2.5" />

      {/* Top step rail header */}
      <rect x="20" y="18" width="380" height="32" rx="10" fill="#FFFFFF" stroke="#0B1B2E" strokeWidth="2" />
      <text x="34" y="39" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#0B1B2E">
        5-STEP CITIZEN INTAKE
      </text>
      <circle cx="290" cy="34" r="6" fill="#D7263D" />
      <circle cx="310" cy="34" r="6" fill="#E8751A" />
      <circle cx="330" cy="34" r="6" fill="#E5B80B" />
      <circle cx="350" cy="34" r="6" fill="#1F8A8A" />
      <circle cx="370" cy="34" r="6" fill="#2F8F5B" />

      {/* Left card: Form intake controls */}
      <rect x="20" y="62" width="184" height="176" rx="12" fill="#FFFFFF" stroke="#0B1B2E" strokeWidth="2.5" />
      <rect x="34" y="76" width="74" height="28" rx="8" fill="#FBE9EC" stroke="#D7263D" strokeWidth="2" />
      <text x="71" y="94" textAnchor="middle" fontFamily="Archivo, sans-serif" fontSize="10.5" fontWeight="700" fill="#9E192B">
        FLOOD AID
      </text>
      <rect x="116" y="76" width="74" height="28" rx="8" fill="#FCF7E3" stroke="#0B1B2E" strokeWidth="1.5" />
      <text x="153" y="94" textAnchor="middle" fontFamily="Archivo, sans-serif" fontSize="10.5" fontWeight="700" fill="#0B1B2E">
        CRITICAL
      </text>

      {/* Mini Chennai GPS pin strip */}
      <rect x="34" y="114" width="156" height="44" rx="8" fill="#EAEEF3" stroke="#0B1B2E" strokeWidth="1.8" />
      <circle cx="52" cy="136" r="8" fill="#D7263D" stroke="#0B1B2E" strokeWidth="2" />
      <text x="68" y="133" fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="700" fill="#0B1B2E">
        ADYAR, CHENNAI
      </text>
      <text x="68" y="148" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fill="#33465C">
        13.0067 N, 80.2572 E
      </text>

      {/* Headcount & Submit button */}
      <text x="112" y="178" textAnchor="middle" fontFamily="Atkinson Hyperlegible Next, sans-serif" fontSize="10" fontWeight="700" fill="#33465C">
        4 people | Boat needed
      </text>
      <rect x="34" y="192" width="156" height="32" rx="10" fill="#D7263D" stroke="#0B1B2E" strokeWidth="2" />
      <text x="112" y="212" textAnchor="middle" fontFamily="Archivo, sans-serif" fontSize="12" fontWeight="800" fill="#FFFFFF">
        SEND REQUEST
      </text>

      {/* Flow connector arrow */}
      <path d="M 208 150 H 236" stroke="#0B1B2E" strokeWidth="3" strokeDasharray="4 4" strokeLinecap="round" />
      <polygon points="232,143 244,150 232,157" fill="#0B1B2E" />

      {/* Right card: Instant Ticket & Privacy Guard */}
      <rect x="246" y="62" width="154" height="176" rx="12" fill="#0B1B2E" stroke="#0B1B2E" strokeWidth="2.5" />
      <rect x="260" y="76" width="126" height="24" rx="8" fill="#12263F" stroke="#5FD6C2" strokeWidth="1.5" />
      <text x="323" y="92" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#5FD6C2">
        ID: RSQ1042
      </text>

      <circle cx="323" cy="134" r="22" fill="#2F8F5B" stroke="#FFFFFF" strokeWidth="2.5" />
      <path d="M314 134 L320 140 L333 127" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

      <text x="323" y="176" textAnchor="middle" fontFamily="Archivo, sans-serif" fontSize="12" fontWeight="700" fill="#FFFFFF">
        LOGGED TO QUEUE
      </text>
      <rect x="260" y="190" width="126" height="34" rx="8" fill="#12263F" stroke="#33465C" strokeWidth="1.5" />
      <text x="323" y="205" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9" fontWeight="600" fill="#EFEAE0">
        ADDRESS MASKED
      </text>
      <text x="323" y="218" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9" fill="#5FD6C2">
        UNTIL ACCEPTED
      </text>
    </svg>
  );
}
