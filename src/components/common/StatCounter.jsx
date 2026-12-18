import { useEffect, useRef, useState } from 'react';

export function StatCounter({ value, suffix = '', label, className = '' }) {
  const numericValue = Number(value);
  const isNumeric = Number.isFinite(numericValue) && !String(value).includes('/');
  const [displayValue, setDisplayValue] = useState(isNumeric ? numericValue : value);
  const containerRef = useRef(null);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (!isNumeric) {
      setDisplayValue(value);
      return undefined;
    }

    const reduced =
      typeof document !== 'undefined' &&
      (document.documentElement.classList.contains('reduce-motion') ||
        (typeof window !== 'undefined' &&
          window.matchMedia?.('(prefers-reduced-motion: reduce)').matches));

    if (reduced || typeof IntersectionObserver === 'undefined') {
      setDisplayValue(numericValue);
      return undefined;
    }

    const el = containerRef.current;
    if (!el) return undefined;

    let rafId = null;

    const startCount = () => {
      if (hasAnimatedRef.current) return;
      hasAnimatedRef.current = true;
      const start = performance.now();
      const duration = 550;

      const tick = (now) => {
        const elapsed = now - start;
        const progress = Math.min(1, elapsed / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.max(1, Math.round(eased * numericValue));
        setDisplayValue(current);
        if (progress < 1) {
          rafId = requestAnimationFrame(tick);
        } else {
          setDisplayValue(numericValue);
        }
      };

      setDisplayValue(1);
      rafId = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          startCount();
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isNumeric, numericValue, value]);

  return (
    <div
      ref={containerRef}
      className={`rounded-card border border-ink-200 bg-paper p-6 text-left shadow-soft ${className}`}
    >
      <p className="font-heading text-40 md:text-56 font-extrabold leading-none tracking-tight text-ink-900 tabular-nums">
        {displayValue}
        {suffix}
      </p>
      <p className="mt-3 text-16 font-medium text-ink-700">{label}</p>
    </div>
  );
}
