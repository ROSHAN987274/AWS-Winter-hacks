import { useEffect, useRef, useState } from 'react';
import { ClipboardCheck, MapPin, ShieldCheck, Truck } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';

const STEPS = [
  {
    id: '01',
    titleKey: 'landing.flowNode1Title',
    descKey: 'budget.card.flow1',
    Icon: MapPin,
    bgClass: 'bg-rescue-red-tint',
    iconClass: 'text-rescue-red-text',
  },
  {
    id: '02',
    titleKey: 'landing.flowNode2Title',
    descKey: 'budget.card.flow2',
    Icon: ShieldCheck,
    bgClass: 'bg-amber-tint',
    iconClass: 'text-amber-text',
  },
  {
    id: '03',
    titleKey: 'landing.flowNode3Title',
    descKey: 'budget.card.flow3',
    Icon: ClipboardCheck,
    bgClass: 'bg-teal-tint',
    iconClass: 'text-teal-text',
  },
  {
    id: '04',
    titleKey: 'landing.flowNode4Title',
    descKey: 'budget.card.flow4',
    Icon: Truck,
    bgClass: 'bg-leaf-tint',
    iconClass: 'text-leaf-text',
  },
];

export function FlowDiagram() {
  const { t } = useTranslation();
  const containerRef = useRef(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setDrawn(true);
      return undefined;
    }

    const rect = el.getBoundingClientRect();
    if (rect.top <= (window.innerHeight || 900) + 120) {
      setDrawn(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting || e.boundingClientRect.top <= window.innerHeight)) {
          setDrawn(true);
          observer.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: '120px 0px' }
    );

    observer.observe(el);
    const safetyTimer = window.setTimeout(() => setDrawn(true), 900);
    return () => {
      observer.disconnect();
      window.clearTimeout(safetyTimer);
    };
  }, []);

  return (
    <div ref={containerRef} className="relative">
      {/* Desktop animated connecting trace */}
      <svg
        viewBox="0 0 1000 36"
        className="pointer-events-none mb-4 hidden h-8 w-full lg:block"
        aria-hidden="true"
      >
        <line
          x1="90"
          y1="18"
          x2="910"
          y2="18"
          stroke="#DCE1E7"
          strokeWidth="3"
          strokeDasharray="6 6"
        />
        <line
          x1="90"
          y1="18"
          x2="910"
          y2="18"
          stroke="#1F8A8A"
          strokeWidth="3.5"
          strokeLinecap="round"
          style={{
            strokeDasharray: 820,
            strokeDashoffset: drawn ? 0 : 820,
            transition: 'stroke-dashoffset 750ms ease-out',
          }}
        />
      </svg>

      <ol className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, idx) => {
          const IconComponent = step.Icon;
          return (
            <li
              key={step.id}
              style={{
                opacity: drawn ? 1 : 0,
                transform: drawn ? 'translateY(0)' : 'translateY(12px)',
                transition: `opacity 260ms ease-out ${idx * 60}ms, transform 260ms ease-out ${idx * 60}ms`,
              }}
              className="rounded-card border border-ink-200 bg-white p-6 shadow-soft"
            >
              <div className="flex items-center justify-between gap-3">
                <div className={`inline-flex h-12 w-12 items-center justify-center rounded-control border border-ink-200 ${step.bgClass}`}>
                  <IconComponent size={24} strokeWidth={1.75} className={step.iconClass} aria-hidden="true" />
                </div>
                <span className="font-mono text-14 font-semibold text-ink-500">
                  {step.id}
                </span>
              </div>
              <h3 className="mt-5 font-heading text-22 font-bold leading-snug text-ink-900">
                {t(step.titleKey)}
              </h3>
              <p className="mt-2 text-16 leading-relaxed text-ink-700">
                {t(step.descKey)}
              </p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
