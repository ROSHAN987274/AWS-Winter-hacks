export function EmptyStateArt({ variant = 'no-requests', className = '' }) {
  const palette = {
    'no-requests': { bg: '#E6F4F4', accent: '#1F8A8A' },
    'no-notifications': { bg: '#EFEAE0', accent: '#1F8A8A' },
    'no-results': { bg: '#FDF8E6', accent: '#E5B80B' },
    offline: { bg: '#FDF1E8', accent: '#E8751A' },
    '404': { bg: '#EFEAE0', accent: '#0B1B2E' },
    '403': { bg: '#FBE9EC', accent: '#D7263D' },
    pending: { bg: '#FDF8E6', accent: '#E8751A' },
  }[variant] || { bg: '#E6F4F4', accent: '#1F8A8A' };

  return (
    <svg
      viewBox="0 0 160 120"
      className={`h-24 w-32 shrink-0 ${className}`}
      aria-hidden="true"
    >
      <rect x="6" y="6" width="148" height="108" rx="16" fill={palette.bg} stroke="#0B1B2E" strokeWidth="2.5" />
      {variant === '403' && (
        <g>
          <rect x="54" y="52" width="52" height="40" rx="8" fill="#FFFFFF" stroke="#0B1B2E" strokeWidth="2.5" />
          <path d="M66 52 V40 C66 30, 94 30, 94 40 V52" fill="none" stroke="#0B1B2E" strokeWidth="2.5" />
          <circle cx="80" cy="72" r="6" fill={palette.accent} />
        </g>
      )}
      {variant === '404' && (
        <g>
          <circle cx="74" cy="56" r="22" fill="#FFFFFF" stroke="#0B1B2E" strokeWidth="2.5" />
          <line x1="90" y1="72" x2="108" y2="90" stroke="#0B1B2E" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M68 50 L80 62 M80 50 L68 62" stroke={palette.accent} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
      {variant === 'offline' && (
        <g>
          <path d="M44 74 C58 56, 102 56, 116 74" fill="none" stroke="#0B1B2E" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="80" cy="84" r="6" fill={palette.accent} stroke="#0B1B2E" strokeWidth="2" />
          <line x1="48" y1="42" x2="112" y2="86" stroke="#D7263D" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
      {variant === 'pending' && (
        <g>
          <circle cx="80" cy="60" r="26" fill="#FFFFFF" stroke="#0B1B2E" strokeWidth="2.5" />
          <path d="M80 44 V62 L92 70" fill="none" stroke={palette.accent} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {(variant === 'no-requests' || variant === 'no-notifications' || variant === 'no-results') && (
        <g>
          <rect x="44" y="30" width="72" height="60" rx="10" fill="#FFFFFF" stroke="#0B1B2E" strokeWidth="2.5" />
          <line x1="58" y1="48" x2="102" y2="48" stroke={palette.accent} strokeWidth="3" strokeLinecap="round" />
          <line x1="58" y1="62" x2="92" y2="62" stroke="#0B1B2E" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="58" y1="74" x2="78" y2="74" stroke="#0B1B2E" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}
