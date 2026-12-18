import { useEffect, useRef, useState } from 'react';
import { STATUS_ICONS, STATUS_TONES } from '../../utils/categoryIcons';

export function Timeline({ items = [], className = '' }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }

    const rect = el.getBoundingClientRect();
    if (rect.top <= (window.innerHeight || 900) + 120) {
      setVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting || e.boundingClientRect.top <= window.innerHeight)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: '120px 0px' }
    );

    observer.observe(el);
    const safetyTimer = window.setTimeout(() => setVisible(true), 900);
    return () => {
      observer.disconnect();
      window.clearTimeout(safetyTimer);
    };
  }, []);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <div className="mb-6 hidden h-1.5 w-full overflow-hidden rounded-pill bg-white lg:block" aria-hidden="true">
        <div
          className="h-full rounded-pill bg-teal transition-all duration-700 ease-out"
          style={{ width: visible ? '100%' : '0%' }}
        />
      </div>

      <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, idx) => {
          const IconComponent = STATUS_ICONS[item.code];
          const toneClass = STATUS_TONES[item.code] || 'bg-white text-ink-900 border-ink-200';
          return (
            <li
              key={item.code}
              style={{
                opacity: visible ? 1 : 0,
                transform: visible ? 'translateY(0)' : 'translateY(12px)',
                transition: `opacity 260ms ease-out ${(idx % 6) * 60}ms, transform 260ms ease-out ${(idx % 6) * 60}ms`,
              }}
              className="flex items-start gap-4 rounded-card border border-ink-200 bg-white p-5 shadow-soft"
            >
              <div
                className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-control border ${toneClass}`}
              >
                {IconComponent && (
                  <IconComponent size={20} strokeWidth={1.75} aria-hidden="true" />
                )}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-14 font-semibold text-ink-500 tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h3 className="font-heading text-18 font-bold text-ink-900">
                    {item.label}
                  </h3>
                </div>
                <p className="mt-1 text-16 leading-snug text-ink-700">
                  {item.hint}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
