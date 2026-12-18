import { useEffect, useRef, useState } from 'react';
import { useTranslation } from '../../hooks/useTranslation';

export function ModelDiagram() {
  const { t } = useTranslation();
  const ref = useRef(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setActive(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setActive(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="rounded-card border border-ink-200 bg-paper p-5 sm:p-8 shadow-soft">
      {/* Desktop horizontal flow SVG diagram */}
      <svg
        viewBox="0 0 960 290"
        className="h-auto w-full"
        role="img"
        aria-label={`${t('landing.modelNodeCitizen')} -> ${t('landing.modelNodeDesk')} -> ${t('landing.modelNodeVolunteer')}`}
      >
        {/* Top connector Citizen -> Desk */}
        <path
          d="M 248 118 H 374"
          fill="none"
          stroke="#0B1B2E"
          strokeWidth="2.5"
          strokeLinecap="round"
          style={{
            strokeDasharray: 140,
            strokeDashoffset: active ? 0 : 140,
            transition: 'stroke-dashoffset 550ms ease-out',
          }}
        />
        <polygon points="370,111 384,118 370,125" fill="#0B1B2E" />
        <rect x="270" y="86" width="90" height="24" rx="12" fill="#FBE9EC" stroke="#D7263D" strokeWidth="1.5" />
        <text x="315" y="102" textAnchor="middle" fontFamily="Archivo, sans-serif" fontSize="12" fontWeight="700" fill="#9E192B">
          {t('landing.modelArrowReq')}
        </text>

        {/* Top connector Desk -> Volunteer */}
        <path
          d="M 578 118 H 706"
          fill="none"
          stroke="#1F8A8A"
          strokeWidth="2.5"
          strokeLinecap="round"
          style={{
            strokeDasharray: 140,
            strokeDashoffset: active ? 0 : 140,
            transition: 'stroke-dashoffset 550ms ease-out 180ms',
          }}
        />
        <polygon points="702,111 716,118 702,125" fill="#1F8A8A" />
        <rect x="602" y="86" width="88" height="24" rx="12" fill="#E6F4F4" stroke="#1F8A8A" strokeWidth="1.5" />
        <text x="646" y="102" textAnchor="middle" fontFamily="Archivo, sans-serif" fontSize="12" fontWeight="700" fill="#146464">
          {t('landing.modelArrowMatch')}
        </text>

        {/* Return feedback arc Volunteer -> Citizen */}
        <path
          d="M 810 198 C 810 258, 150 258, 150 198"
          fill="none"
          stroke="#2F8F5B"
          strokeWidth="2.5"
          strokeDasharray="7 7"
          strokeLinecap="round"
        />
        <polygon points="143,204 150,190 157,204" fill="#2F8F5B" />
        <rect x="424" y="232" width="112" height="24" rx="12" fill="#E9F5EE" stroke="#2F8F5B" strokeWidth="1.5" />
        <text x="480" y="248" textAnchor="middle" fontFamily="Archivo, sans-serif" fontSize="12" fontWeight="700" fill="#1F6640">
          {t('landing.modelArrowResp')}
        </text>

        {/* Node 1: Citizens */}
        <g transform="translate(36, 52)">
          <rect x="0" y="0" width="212" height="140" rx="16" fill="#FFFFFF" stroke="#0B1B2E" strokeWidth="2.5" />
          <circle cx="42" cy="46" r="18" fill="#FBE9EC" stroke="#0B1B2E" strokeWidth="2.5" />
          <circle cx="42" cy="42" r="5" fill="#D7263D" />
          <path d="M31 56 C33 49, 51 49, 53 56" fill="none" stroke="#0B1B2E" strokeWidth="2.5" strokeLinecap="round" />
          <text x="24" y="92" fontFamily="Archivo, sans-serif" fontSize="18" fontWeight="700" fill="#0B1B2E">
            {t('landing.modelNodeCitizen')}
          </text>
          <text x="24" y="116" fontFamily="Atkinson Hyperlegible Next, sans-serif" fontSize="13" fill="#33465C">
            {t('landing.modelNodeCitizenSub')}
          </text>
        </g>

        {/* Node 2: Coordination desk */}
        <g transform="translate(384, 42)">
          <rect x="0" y="0" width="194" height="156" rx="16" fill="#0B1B2E" stroke="#0B1B2E" strokeWidth="2.5" />
          <rect x="24" y="26" width="44" height="34" rx="8" fill="#12263F" stroke="#E5B80B" strokeWidth="2.5" />
          <line x1="33" y1="39" x2="59" y2="39" stroke="#F7F4EE" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="33" y1="48" x2="51" y2="48" stroke="#1F8A8A" strokeWidth="2.5" strokeLinecap="round" />
          <text x="24" y="98" fontFamily="Archivo, sans-serif" fontSize="18" fontWeight="700" fill="#FFFFFF">
            {t('landing.modelNodeDesk')}
          </text>
          <text x="24" y="124" fontFamily="Atkinson Hyperlegible Next, sans-serif" fontSize="13" fill="#EFEAE0">
            {t('landing.modelNodeDeskSub')}
          </text>
        </g>

        {/* Node 3: Volunteers */}
        <g transform="translate(716, 52)">
          <rect x="0" y="0" width="212" height="140" rx="16" fill="#FFFFFF" stroke="#0B1B2E" strokeWidth="2.5" />
          <circle cx="42" cy="46" r="18" fill="#E6F4F4" stroke="#0B1B2E" strokeWidth="2.5" />
          <path d="M35 46 L40 51 L51 40" fill="none" stroke="#1F8A8A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <text x="24" y="92" fontFamily="Archivo, sans-serif" fontSize="18" fontWeight="700" fill="#0B1B2E">
            {t('landing.modelNodeVolunteer')}
          </text>
          <text x="24" y="116" fontFamily="Atkinson Hyperlegible Next, sans-serif" fontSize="13" fill="#33465C">
            {t('landing.modelNodeVolunteerSub')}
          </text>
        </g>
      </svg>

      <p className="mt-4 text-center text-16 font-medium text-ink-700">
        {t('landing.modelCaption')}
      </p>
    </div>
  );
}
