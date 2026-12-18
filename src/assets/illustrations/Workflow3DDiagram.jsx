import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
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
    summary: 'Urgent community hazard interrupts safety, power or road access.',
    x: 42,
    y: 120,
    topColor: '#D7263D',
    leftColor: '#A1182B',
    rightColor: '#700F1C',
    Icon: AlertTriangle,
  },
  {
    id: 'report',
    step: '02',
    title: 'Citizen reports',
    shortLabel: 'Intake Form',
    role: 'Citizen',
    status: 'SUBMITTED',
    summary: 'Citizen logs category, headcount and GPS or street landmark.',
    x: 202,
    y: 78,
    topColor: '#1F8A8A',
    leftColor: '#166868',
    rightColor: '#0E4747',
    Icon: Radio,
  },
  {
    id: 'review',
    step: '03',
    title: 'Coordinator reviews',
    shortLabel: 'Triage Desk',
    role: 'Coordinator',
    status: 'UNDER_REVIEW',
    summary: 'Duty coordinator checks priority and confirms 112 escalation need.',
    x: 362,
    y: 120,
    topColor: '#E5B80B',
    leftColor: '#BD9606',
    rightColor: '#876B03',
    Icon: ShieldCheck,
  },
  {
    id: 'match',
    step: '04',
    title: 'Volunteers matched',
    shortLabel: 'Skill Match',
    role: 'Coordinator',
    status: 'MATCHING',
    summary: 'Nearby verified responders with required skills receive the task.',
    x: 522,
    y: 78,
    topColor: '#E8751A',
    leftColor: '#BA5B10',
    rightColor: '#853E08',
    Icon: ClipboardCheck,
  },
  {
    id: 'arrive',
    step: '05',
    title: 'Help arrives',
    shortLabel: 'Dispatch',
    role: 'Volunteer',
    status: 'EN_ROUTE',
    summary: 'Responder accepts task, views full address and heads on site.',
    x: 682,
    y: 120,
    topColor: '#2F8F5B',
    leftColor: '#226E45',
    rightColor: '#154A2D',
    Icon: Truck,
  },
  {
    id: 'recover',
    step: '06',
    title: 'Safe recovery',
    shortLabel: 'Resolved',
    role: 'Volunteer + Desk',
    status: 'RESOLVED',
    summary: 'On-site help completes and coordinator closes incident record.',
    x: 842,
    y: 78,
    topColor: '#0B72B9',
    leftColor: '#08568C',
    rightColor: '#053A61',
    Icon: CheckCircle2,
  },
];

function IsometricBlock({ stage, selected, onSelect, index }) {
  const liftY = selected ? -12 : 0;
  const { x, y, topColor, leftColor, rightColor, shortLabel, step } = stage;

  // Isometric prism geometry centered around top apex (0,0), half-width 56, depth 28, wall height 38
  const w = 56;
  const d = 28;
  const h = 38;

  const topPoints = `0,${-d} ${w},0 0,${d} ${-w},0`;
  const leftPoints = `${-w},0 0,${d} 0,${d + h} ${-w},${h}`;
  const rightPoints = `0,${d} ${w},0 ${w},${h} 0,${d + h}`;

  return (
    <g
      transform={`translate(${x + 56}, ${y})`}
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
      <g
        style={{
          transform: `translateY(${liftY}px)`,
          transition: 'transform 220ms ease-out',
        }}
      >
        <rect
          x="-60"
          y="-36"
          width="120"
          height="110"
          fill="transparent"
        />
        {/* Hard isometric floor shadow */}
        <polygon
          points={`6,${-d + 50} ${w + 6},${50} 6,${d + 50} ${-w + 6},${50}`}
          fill="#050D17"
          opacity="0.45"
        />

        {/* Left vertical 3D face */}
        <polygon
          points={leftPoints}
          fill={leftColor}
          stroke="#0B1B2E"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Right vertical 3D face */}
        <polygon
          points={rightPoints}
          fill={rightColor}
          stroke="#0B1B2E"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Top diamond 3D face */}
        <polygon
          points={topPoints}
          fill={topColor}
          stroke={selected ? '#FFFFFF' : '#0B1B2E'}
          strokeWidth={selected ? '3.5' : '2.5'}
          strokeLinejoin="round"
        />

        {/* Active highlight beacon ring */}
        {selected && (
          <polygon
            points={`0,${-d - 7} ${w + 10},0 0,${d + 7} ${-w - 10},0`}
            fill="none"
            stroke="#FFC83D"
            strokeWidth="2.5"
            strokeDasharray="6 4"
          />
        )}

        {/* Stage step stamp */}
        <text
          x="0"
          y="4"
          textAnchor="middle"
          fontFamily="JetBrains Mono, monospace"
          fontSize="14"
          fontWeight="700"
          fill={stage.step === '03' ? '#0B1B2E' : '#FFFFFF'}
        >
          {step}
        </text>

        {/* Bottom stage label pill */}
        <rect
          x="-50"
          y={d + h + 12}
          width="100"
          height="24"
          rx="12"
          fill={selected ? '#FFFFFF' : '#12263F'}
          stroke={selected ? '#FFC83D' : '#2E4C73'}
          strokeWidth="2"
        />
        <text
          x="0"
          y={d + h + 28}
          textAnchor="middle"
          fontFamily="Atkinson Hyperlegible Next, sans-serif"
          fontSize="11.5"
          fontWeight="700"
          fill={selected ? '#0B1B2E' : '#F7F4EE'}
        >
          {shortLabel}
        </text>
      </g>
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
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(sync)
        : null;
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

  return (
    <div className="space-y-6">
      <div className="iso-stage-3d overflow-hidden rounded-card border-2 border-ink-700 bg-ink-800 p-4 sm:p-6 shadow-hard-lg">
        <div className="iso-stage-plane">
          <svg
            viewBox="0 0 996 250"
            className="h-auto w-full"
            role="img"
            aria-label="Interactive 3D workflow from Disaster strikes through Safe recovery"
          >
            {/* 3D Isometric base grid floor */}
            <path
              d="M28 190 H968 M48 214 H948 M68 238 H928"
              stroke="#223D5E"
              strokeWidth="1.5"
              strokeDasharray="4 6"
            />

            {/* Connecting base conveyor track */}
            <path
              d="M 98 130 L 258 88 L 418 130 L 578 88 L 738 130 L 898 88"
              fill="none"
              stroke="#223D5E"
              strokeWidth="8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Single animated signal pulse traveling between all 6 3D blocks */}
            <path
              d="M 98 130 L 258 88 L 418 130 L 578 88 L 738 130 L 898 88"
              fill="none"
              stroke="#5FD6C2"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="12 14"
              className="anim-route-dash"
            />

            {STAGES_3D.map((stage, idx) => (
              <IsometricBlock
                key={stage.id}
                stage={stage}
                index={idx}
                selected={idx === activeIdx}
                onSelect={setActiveIdx}
              />
            ))}
          </svg>
        </div>

        {/* Interactive step selector strip */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2" role="group" aria-label="Select 3D workflow stage">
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
      </div>

      {/* Active Stage Inspection Bar */}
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

        <p className="text-16 font-medium text-ink-700 md:col-span-5">
          {activeStage.summary}
        </p>

        <div className="flex md:col-span-2 md:justify-end">
          <StatusBadge status={activeStage.status} />
        </div>
      </div>
    </div>
  );
}
