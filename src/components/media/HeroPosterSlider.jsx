import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { DISASTER_ACCENTS, DISASTER_MEDIA, HERO_SLIDE_IDS } from '../../assets/mediaConfig';
import { useTranslation } from '../../hooks/useTranslation';

export function HeroPosterSlider({ intervalMs = 3000, items = null }) {
  const { t } = useTranslation();
  const slides =
    items ||
    HERO_SLIDE_IDS.map((id) => DISASTER_MEDIA.find((m) => m.id === id)).filter(Boolean);

  const [activeIdx, setActiveIdx] = useState(0);
  const [envReduced, setEnvReduced] = useState(false);

  useEffect(() => {
    const syncMotion = () => {
      const blocked =
        typeof document !== 'undefined' &&
        (document.hidden ||
          document.documentElement.classList.contains('reduce-motion') ||
          document.documentElement.getAttribute('data-reduce-motion') === 'true' ||
          window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
      setEnvReduced(Boolean(blocked));
    };

    syncMotion();
    const mo =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(syncMotion)
        : null;
    mo?.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-reduce-motion'],
    });
    document.addEventListener('visibilitychange', syncMotion);
    return () => {
      mo?.disconnect();
      document.removeEventListener('visibilitychange', syncMotion);
    };
  }, []);

  useEffect(() => {
    if (envReduced || slides.length < 2) return undefined;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % slides.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [envReduced, intervalMs, slides.length]);

  if (!slides.length) return null;

  const current = slides[activeIdx] || slides[0];
  const accent = DISASTER_ACCENTS[current.type] || DISASTER_ACCENTS.rescue;
  const caption = current.captionKey ? t(current.captionKey, current.alt) : current.alt;
  const posterSrc = current.isAnimated ? current.poster : current.src;
  const goPrev = () => setActiveIdx((prev) => (prev - 1 + slides.length) % slides.length);
  const goNext = () => setActiveIdx((prev) => (prev + 1) % slides.length);

  return (
    <div className="space-y-3">
      <figure className="poster-photo-frame relative bg-white">
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-sand">
          <img
            key={current.id}
            src={posterSrc}
            srcSet={current.isAnimated ? undefined : current.srcSet}
            sizes="(max-width: 1024px) 100vw, 640px"
            alt={current.alt}
            width={current.width}
            height={current.height}
            loading="eager"
            decoding="async"
            className="hero-enter h-full w-full object-cover contrast-[1.04] saturate-[1.06]"
          />

          <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
            <span className={`sticker-tag ${accent.badgeClass}`}>
              {t(`disaster.type.${accent.key}`, accent.label)}
            </span>

            <span className="sticker-tag bg-white text-ink-900 tabular-nums">
              {String(activeIdx + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
            </span>
          </div>

          <figcaption className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 border-t-2 border-ink-900 bg-ink-900/85 px-4 py-3 text-white">
            <span className="text-14 font-semibold leading-snug text-white sm:text-16">
              {caption}
            </span>
            <Link
              to={`/disasters/${current.type}`}
              aria-label={`Inspect ${t(`disaster.type.${accent.key}`, accent.label)} page`}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-pill border border-white bg-ink-800 px-3 py-1 text-14 font-semibold text-white no-underline hover:bg-ink-700"
            >
              <span>Open</span>
              <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
            </Link>
          </figcaption>
        </div>
      </figure>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className="grid flex-1 grid-cols-7 gap-1.5 sm:gap-2"
          role="group"
          aria-label="Disaster poster thumbnails"
        >
          {slides.map((item, idx) => {
            const selected = idx === activeIdx;
            const thumbSrc = item.poster || item.src;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                aria-label={`Show poster ${idx + 1}: ${item.type}`}
                aria-pressed={selected}
                className={[
                  'overflow-hidden rounded-control border-2 transition-transform duration-150',
                  selected
                    ? 'scale-[1.03] border-rescue-red shadow-hard'
                    : 'border-ink-900 opacity-75 hover:opacity-100',
                ].join(' ')}
              >
                <img
                  src={thumbSrc}
                  alt=""
                  width={120}
                  height={80}
                  loading="lazy"
                  className="aspect-[3/2] w-full object-cover"
                />
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous poster"
            className="poster-press inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-control border-2 border-ink-900 bg-white text-ink-900 shadow-hard hover:bg-sand"
          >
            <ChevronLeft size={18} strokeWidth={2.2} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next poster"
            className="poster-press inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-control border-2 border-ink-900 bg-white text-ink-900 shadow-hard hover:bg-sand"
          >
            <ChevronRight size={18} strokeWidth={2.2} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
