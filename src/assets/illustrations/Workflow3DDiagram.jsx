import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BellRing,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Radio,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { StatusBadge } from '../../components/common/StatusBadge';

const STAGES_3D = [
  {
    id: 'alert',
    step: '01',
    title: 'Disaster strikes',
    shortLabel: 'Incident',
    role: 'Citizen / Alert',
    status: 'SUBMITTED',
    slaNote: 'Call 112 first if life-threatening',
    summary: 'Urgent community hazard interrupts safety, power or road access.',
    x: 52,
    y: 148,
    topColor: '#D7263D',
    leftColor: '#9E192B',
    rightColor: '#6D0F1D',
    capColor: '#FBE9EC',
    Icon: AlertTriangle,
  },
  {
    id: 'report',
    step: '02',
    title: 'Citizen reports',
    shortLabel: 'Intake Form',
    role: 'Citizen',
    status: 'SUBMITTED',
    slaNote: '5-step guided intake + GPS pin',
    summary: 'Citizen logs category, headcount and GPS or street landmark.',
    x: 204,
    y: 94,
    topColor: '#1F8A8A',
    leftColor: '#146464',
    rightColor: '#0C4343',
    capColor: '#E6F4F4',
    Icon: Radio,
  },
  {
    id: 'review',
    step: '03',
    title: 'Coordinator reviews',
    shortLabel: 'Triage Desk',
    role: 'Coordinator',
    status: 'UNDER_REVIEW',
    slaNote: 'Severity & 112 check verified',
    summary: 'Duty coordinator checks priority and confirms 112 escalation need.',
    x: 356,
    y: 148,
    topColor: '#E5B80B',
    leftColor: '#B89105',
    rightColor: '#826502',
    capColor: '#FCF7E3',
    Icon: ShieldCheck,
  },
  {
    id: 'match',
    step: '04',
    title: 'Volunteers matched',
    shortLabel: 'Skill Match',
    role: 'Coordinator',
    status: 'MATCHING',
    slaNote: 'Radius, skill & availability',
    summary: 'Nearby verified responders with required skills receive the task.',
    x: 508,
    y: 94,
    topColor: '#E8751A',
    leftColor: '#B85A0E',
    rightColor: '#823D06',
    capColor: '#FDF1E6',
    Icon: ClipboardCheck,
  },
  {
    id: 'arrive',
    step: '05',
    title: 'Help arrives',
    shortLabel: 'Dispatch',
    role: 'Volunteer',
    status: 'EN_ROUTE',
    slaNote: 'Exact street unlocked on accept',
    summary: 'Responder accepts task, views full address and heads on site.',
    x: 660,
    y: 148,
    topColor: '#2F8F5B',
    leftColor: '#216C44',
    rightColor: '#14472B',
    capColor: '#E9F5EE',
    Icon: Truck,
  },
  {
    id: 'recover',
    step: '06',
    title: 'Safe recovery',
    shortLabel: 'Resolved',
    role: 'Volunteer + Desk',
    status: 'RESOLVED',
    slaNote: 'Audit log & citizen archive',
    summary: 'On-site help completes and coordinator closes incident record.',
    x: 812,
    y: 94,
    topColor: '#0F6BA8',
    leftColor: '#0A4E7C',
    rightColor: '#073555',
    capColor: '#E7F2FA',
    Icon: CheckCircle2,
  },
];

function IsometricTower({ stage, selected, onSelect, index }) {
  const liftY = selected ? -14 : 0;
  const { x, y, topColor, leftColor, rightColor, capColor, shortLabel, role, step } = stage;

  // Pedestal base dimensions (wider stepped 3D base)
  const bw = 62;
  const bd = 30;
  const bh = 12;

  // Upper main prism dimensions
  const w = 52;
  const d = 25;
  const h = 42;

  return (
    <g
      transform={`translate(${x + 62}, ${y})`}
      role="button"
      tabIndex={0}
      aria-label={`Stage ${step}: ${stage.title}`}
      aria-pressed={selected}
      onClick={() => onSelect(index)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(index);
        }
      }}
      className="cursor-pointer focus:outline-none"
    >
      {/* Generous invisible pointer hit target covering shadow + tower + pill */}
      <rect x="-66" y="-44" width="132" height="144" fill="transparent" />

      {/* Grounded extruded 3D pedestal base */}
      <polygon
        points={`4,${-bd + h + 18} ${bw + 4},${h + 18} 4,${bd + h + 18} ${-bw + 4},${h + 18}`}
        fill="#040B14"
        opacity="0.6"
      />
      <polygon
        points={`${-bw},${h + 8} 0,${bd + h + 8} 0,${bd + h + 8 + bh} ${-bw},${h + 8 + bh}`}
        fill="#162E4D"
        stroke="#0B1B2E"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <polygon
        points={`0,${bd + h + 8} ${bw},${h + 8} ${bw},${h + 8 + bh} 0,${bd + h + 8 + bh}`}
        fill="#0E2038"
        stroke="#0B1B2E"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <polygon
        points={`0,${-bd + h + 8} ${bw},${h + 8} 0,${bd + h + 8} ${-bw},${h + 8}`}
        fill={selected ? '#264B77' : '#1E3A5F'}
        stroke="#0B1B2E"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* Lifting main 3D prism + cap */}
      <g
        style={{
          transform: `translateY(${liftY}px)`,
          transition: 'transform 220ms ease-out',
        }}
      >
        {/* Left face with inner technical louver lines */}
        <polygon
          points={`${-w},0 0,${d} 0,${d + h} ${-w},${h}`}
          fill={leftColor}
          stroke="#0B1B2E"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <line
          x1={-w + 10}
          y1={16}
          x2={-12}
          y2={d + 8}
          stroke={capColor}
          strokeWidth="2"
          strokeOpacity="0.45"
          strokeLinecap="round"
        />
        <line
          x1={-w + 10}
          y1={26}
          x2={-18}
          y2={d + 15}
          stroke={capColor}
          strokeWidth="2"
          strokeOpacity="0.3"
          strokeLinecap="round"
        />

        {/* Right vertical face */}
        <polygon
          points={`0,${d} ${w},0 ${w},${h} 0,${d + h}`}
          fill={rightColor}
          stroke="#0B1B2E"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* Vertical edge specular highlight */}
        <line
          x1="0"
          y1={d + 2}
          x2="0"
          y2={d + h - 2}
          stroke="#FFFFFF"
          strokeWidth="1.5"
          strokeOpacity="0.3"
        />

        {/* Top diamond face */}
        <polygon
          points={`0,${-d} ${w},0 0,${d} ${-w},0`}
          fill={topColor}
          stroke={selected ? '#FFFFFF' : '#0B1B2E'}
          strokeWidth={selected ? '3.2' : '2.5'}
          strokeLinejoin="round"
        />

        {/* Inner floating top medallion */}
        <polygon
          points={`0,${-d + 7} ${w - 15},0 0,${d - 7} ${-w + 15},0`}
          fill={capColor}
          fillOpacity="0.22"
          stroke={selected ? '#FFFFFF' : capColor}
          strokeWidth="1.4"
          strokeOpacity="0.7"
        />

        {/* Selection diamond ring */}
        {selected && (
          <polygon
            points={`0,${-d - 8} ${w + 10},0 0,${d + 8} ${-w - 10},0`}
            fill="none"
            stroke="#FFC83D"
            strokeWidth="2.5"
            strokeDasharray="6 4"
          />
        )}

        {/* Stage number in isometric roof */}
        <text
          x="0"
          y="5"
          textAnchor="middle"
          fontFamily="JetBrains Mono, monospace"
          fontSize="15"
          fontWeight="800"
          fill={stage.step === '03' ? '#0B1B2E' : '#FFFFFF'}
        >
          {step}
        </text>
      </g>

      {/* Role tag above prism when elevated */}
      <rect
        x="-38"
        y={-d - 32 + liftY}
        width="76"
        height="18"
        rx="9"
        fill={selected ? '#FFC83D' : '#12263F'}
        stroke={selected ? '#0B1B2E' : '#35567E'}
        strokeWidth="1.5"
      />
      <text
        x="0"
        y={-d - 20 + liftY}
        textAnchor="middle"
        fontFamily="JetBrains Mono, monospace"
        fontSize="9.5"
        fontWeight="700"
        fill={selected ? '#0B1B2E' : '#D2E1F3'}
      >
        {role.split(' ')[0].toUpperCase()}
      </text>

      {/* Bottom stage label badge */}
      <rect
        x="-54"
        y={bd + h + 24}
        width="108"
        height="26"
        rx="13"
        fill={selected ? '#FFFFFF' : '#10243D'}
        stroke={selected ? '#FFC83D' : '#35567E'}
        strokeWidth="2"
      />
      <text
        x="0"
        y={bd + h + 41}
        textAnchor="middle"
        fontFamily="Atkinson Hyperlegible Next, sans-serif"
        fontSize="12"
        fontWeight="700"
        fill={selected ? '#0B1B2E' : '#F7F4EE'}
      >
        {shortLabel}
      </text>
    </g>
  );
}

export function Workflow3DDiagram() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [autoReduced, setAutoReduced] = useState(false);

  useEffect(() => {
    const sync = () => {
      const blocked =
        typeof document !== 'undefined' &&
        (document.hidden ||
          document.documentElement.classList.contains('reduce-motion') ||
          document.documentElement.getAttribute('data-reduce-motion') === 'true' ||
          window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
      setAutoReduced(Boolean(blocked));
    };
    sync();
    const mo =
      typeof MutationObserver !== 'undefined' ? new MutationObserver(sync) : null;
    mo?.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-reduce-motion'],
    });
    document.addEventListener('visibilitychange', sync);
    return () => {
      mo?.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  useEffect(() => {
    if (autoReduced) return undefined;
    const id = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % STAGES_3D.length);
    }, 3400);
    return () => window.clearInterval(id);
  }, [autoReduced]);

  const activeStage = STAGES_3D[activeIdx] || STAGES_3D[0];
  const ActiveIcon = activeStage.Icon;
  const stepPrev = () =>
    setActiveIdx((prev) => (prev - 1 + STAGES_3D.length) % STAGES_3D.length);
  const stepNext = () => setActiveIdx((prev) => (prev + 1) % STAGES_3D.length);

  return (
    <div className="space-y-6">
      <div className="iso-stage-3d overflow-hidden rounded-card border-2 border-ink-700 bg-ink-800 p-4 shadow-hard-lg sm:p-6">
        <div className="iso-stage-plane">
          <svg
            viewBox="0 0 1000 310"
            className="h-auto w-full"
            role="img"
            aria-label="Interactive 3D workflow from Disaster strikes through Safe recovery including automatic overdue escalation watchdog"
          >
            {/* 3D Isometric architectural deck slab under pipeline */}
            <polygon
              points="14,70 986,70 956,262 44,262"
              fill="#0B1B2E"
              stroke="#27476E"
              strokeWidth="2"
            />
            <polygon
              points="44,262 956,262 948,274 52,274"
              fill="#07111D"
              stroke="#27476E"
              strokeWidth="2"
            />

            {/* Isometric perspective floor grid */}
            <g stroke="#1C3656" strokeWidth="1.2">
              <line x1="22" y1="118" x2="978" y2="118" />
              <line x1="30" y1="166" x2="970" y2="166" />
              <line x1="38" y1="214" x2="962" y2="214" />
              <line x1="190" y1="70" x2="198" y2="262" />
              <line x1="342" y1="70" x2="346" y2="262" />
              <line x1="494" y1="70" x2="494" y2="262" />
              <line x1="646" y1="70" x2="642" y2="262" />
              <line x1="798" y1="70" x2="790" y2="262" />
            </g>

            {/* Escalation Watchdog Loop cleanly above Triage -> Skill Match */}
            <path
              d="M 418 96 L 418 32 L 570 32 L 570 46"
              fill="none"
              stroke="#E8751A"
              strokeWidth="2.5"
              strokeDasharray="5 5"
              strokeLinecap="round"
            />
            <polygon points="564,42 570,54 576,42" fill="#E8751A" />
            <rect
              x="432"
              y="20"
              width="124"
              height="22"
              rx="11"
              fill="#36210C"
              stroke="#E8751A"
              strokeWidth="1.8"
            />
            <text
              x="494"
              y="35"
              textAnchor="middle"
              fontFamily="JetBrains Mono, monospace"
              fontSize="10"
              fontWeight="700"
              fill="#FFB273"
            >
              SLA ESCALATION
            </text>

            {/* Connecting thick recessed rail between 6 3D towers */}
            <path
              d="M 114 156 L 266 102 L 418 156 L 570 102 L 722 156 L 874 102"
              fill="none"
              stroke="#1C395A"
              strokeWidth="10"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Single animated signal pulse across pipeline */}
            <path
              d="M 114 156 L 266 102 L 418 156 L 570 102 L 722 156 L 874 102"
              fill="none"
              stroke="#5FD6C2"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="12 14"
              className="anim-route-dash"
            />

            {/* Directional midpoint arrowheads */}
            {[
              { x: 190, y: 129, rot: -19 },
              { x: 342, y: 129, rot: 19 },
              { x: 494, y: 129, rot: -19 },
              { x: 646, y: 129, rot: 19 },
              { x: 798, y: 129, rot: -19 },
            ].map((arr, i) => (
              <polygon
                key={i}
                points="-6,-5 7,0 -6,5"
                fill="#FFC83D"
                transform={`translate(${arr.x}, ${arr.y}) rotate(${arr.rot})`}
              />
            ))}

            {STAGES_3D.map((stage, idx) => (
              <IsometricTower
                key={stage.id}
                stage={stage}
                index={idx}
                selected={idx === activeIdx}
                onSelect={setActiveIdx}
              />
            ))}
          </svg>
        </div>

        {/* Stage selector strip + Prev/Next controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Select 3D workflow stage"
          >
            {STAGES_3D.map((stage, idx) => {
              const isSelected = idx === activeIdx;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  aria-pressed={isSelected}
                  className={[
                    'inline-flex min-h-[44px] items-center gap-2 rounded-pill border-2 px-3.5 py-1.5 text-14 font-semibold transition-colors',
                    isSelected
                      ? 'border-white bg-white text-ink-900'
                      : 'border-ink-700 bg-ink-900 text-paper hover:border-white hover:text-white',
                  ].join(' ')}
                >
                  <span className="font-mono font-bold">{stage.step}</span>
                  <span>{stage.shortLabel}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={stepPrev}
              aria-label="Previous workflow stage"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-control border-2 border-ink-700 bg-ink-900 text-white hover:border-white"
            >
              <ChevronLeft size={18} strokeWidth={2.2} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={stepNext}
              aria-label="Next workflow stage"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-control border-2 border-ink-700 bg-ink-900 text-white hover:border-white"
            >
              <ChevronRight size={18} strokeWidth={2.2} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Active Stage Inspection Telemetry Bar */}
      <div className="poster-card grid grid-cols-1 items-center gap-5 bg-white p-5 text-ink-900 sm:p-6 md:grid-cols-12">
        <div className="flex items-center gap-4 md:col-span-5">
          <div className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-control border-2 border-ink-900 bg-sand">
            <ActiveIcon size={26} strokeWidth={2} className="text-ink-900" aria-hidden="true" />
          </div>
          <div>
            <p className="font-mono text-14 font-bold text-ink-500">
              STAGE {activeStage.step} | <strong className="text-ink-900">{activeStage.role}</strong>
            </p>
            <h3 className="font-heading text-22 font-extrabold text-ink-900">
              {activeStage.title}
            </h3>
          </div>
        </div>

        <div className="space-y-1 md:col-span-5">
          <p className="text-16 font-medium text-ink-700">{activeStage.summary}</p>
          <p className="inline-flex items-center gap-1.5 font-mono text-14 font-semibold text-teal-text">
            <BellRing size={14} strokeWidth={2} aria-hidden="true" />
            <span>{activeStage.slaNote}</span>
          </p>
        </div>

        <div className="flex md:col-span-2 md:justify-end">
          <StatusBadge status={activeStage.status} />
        </div>
      </div>
    </div>
  );
}
