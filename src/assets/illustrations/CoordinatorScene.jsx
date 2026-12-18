export function CoordinatorScene({ className = '' }) {
  return (
    <svg
      viewBox="0 0 420 260"
      className={`h-auto w-full ${className}`}
      role="img"
      aria-label="Coordination dispatch console diagram showing priority triage queue, zone pins, and SLA escalation monitor"
    >
      <rect x="6" y="6" width="408" height="248" rx="16" fill="#FDF1E8" stroke="#0B1B2E" strokeWidth="2.5" />

      {/* Top console status bar */}
      <rect x="20" y="18" width="380" height="30" rx="10" fill="#0B1B2E" />
      <text x="34" y="37" fontFamily="JetBrains Mono, monospace" fontSize="10.5" fontWeight="700" fill="#FFC83D">
        COORDINATION DESK | LIVE TRIAGE MATRIX
      </text>

      {/* Left monitor: Priority Queue with 4px left triage bars */}
      <rect x="20" y="58" width="218" height="182" rx="12" fill="#FFFFFF" stroke="#0B1B2E" strokeWidth="2.5" />

      {/* Row 1 Critical */}
      <rect x="32" y="72" width="194" height="44" rx="8" fill="#FBE9EC" stroke="#0B1B2E" strokeWidth="1.5" />
      <rect x="32" y="72" width="6" height="44" rx="3" fill="#D7263D" />
      <text x="46" y="90" fontFamily="JetBrains Mono, monospace" fontSize="10.5" fontWeight="700" fill="#0B1B2E">
        RSQ1042  CRITICAL
      </text>
      <text x="46" y="106" fontFamily="Atkinson Hyperlegible Next, sans-serif" fontSize="10" fill="#9E192B">
        Adyar Flood -&gt; Matched Boat
      </text>

      {/* Row 2 High */}
      <rect x="32" y="124" width="194" height="44" rx="8" fill="#FDF1E6" stroke="#0B1B2E" strokeWidth="1.5" />
      <rect x="32" y="124" width="6" height="44" rx="3" fill="#E8751A" />
      <text x="46" y="142" fontFamily="JetBrains Mono, monospace" fontSize="10.5" fontWeight="700" fill="#0B1B2E">
        RSQ1041  HIGH
      </text>
      <text x="46" y="158" fontFamily="Atkinson Hyperlegible Next, sans-serif" fontSize="10" fill="#8C3F04">
        Medical Aid -&gt; En Route
      </text>

      {/* Row 3 SLA Escalation Watch */}
      <rect x="32" y="176" width="194" height="48" rx="8" fill="#FCF7E3" stroke="#E5B80B" strokeWidth="1.8" />
      <rect x="32" y="176" width="6" height="48" rx="3" fill="#E5B80B" />
      <text x="46" y="196" fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="700" fill="#0B1B2E">
        OVERDUE SLA WATCHDOG
      </text>
      <text x="46" y="212" fontFamily="Atkinson Hyperlegible Next, sans-serif" fontSize="10" fill="#6E5500">
        Auto-escalates unassigned alerts
      </text>

      {/* Right monitor: Sector Map & Resource Kit Dispatch */}
      <rect x="248" y="58" width="152" height="182" rx="12" fill="#0B1B2E" stroke="#0B1B2E" strokeWidth="2.5" />
      <path d="M258 102 H390 M258 148 H390 M302 68 V186 M348 68 V186" stroke="#1E3A5F" strokeWidth="1.4" />
      <path d="M276 156 L324 102 L370 124" fill="none" stroke="#5FD6C2" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="276" cy="156" r="8" fill="#D7263D" stroke="#FFFFFF" strokeWidth="2" />
      <circle cx="324" cy="102" r="8" fill="#E5B80B" stroke="#FFFFFF" strokeWidth="2" />
      <circle cx="370" cy="124" r="8" fill="#2F8F5B" stroke="#FFFFFF" strokeWidth="2" />

      <rect x="262" y="196" width="124" height="30" rx="8" fill="#12263F" stroke="#5FD6C2" strokeWidth="1.5" />
      <text x="324" y="215" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="700" fill="#FFFFFF">
        ASSIGN + ALLOCATE
      </text>
    </svg>
  );
}
