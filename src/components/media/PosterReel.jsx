import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { DISASTER_ACCENTS, DISASTER_MEDIA } from '../../assets/mediaConfig';
import { useTranslation } from '../../hooks/useTranslation';

function buildPosterDeck(t) {
  const photos = DISASTER_MEDIA.filter((m) => !m.isAnimated);
  const photoMap = Object.fromEntries(photos.map((p) => [p.id, p]));

  return [
    {
      id: 'poster-flood',
      tag: t('poster.1.tag'),
      title: t('poster.1.title'),
      gradientClass: 'text-gradient-sea',
      to: '/disasters/flood',
      accentClass: 'bg-sky-tint',
      image: photoMap['flood-boat-relief'],
    },
    {
      id: 'poster-fire',
      tag: t('poster.2.tag'),
      title: t('poster.2.title'),
      gradientClass: 'text-gradient-fire',
      to: '/disasters/fire',
      accentClass: 'bg-amber-tint',
      image: photoMap['fire-engine-response'],
    },
    {
      id: 'poster-landslide',
      tag: t('poster.3.tag'),
      title: t('poster.3.title'),
      gradientClass: 'text-gradient-fire',
      to: '/disasters/landslide',
      accentClass: 'bg-sun-tint',
      image: photoMap['landslide-rescue-wading'],
    },
    {
      id: 'poster-cyclone',
      tag: t('poster.4.tag'),
      title: t('poster.4.title'),
      gradientClass: 'text-gradient-sea',
      to: '/disasters/cyclone',
      accentClass: 'bg-teal-tint',
      image: photoMap['cyclone-orbital'],
    },
    {
      id: 'poster-rescue',
      tag: t('poster.5.tag'),
      title: t('poster.5.title'),
      gradientClass: 'text-gradient-sea',
      to: '/disasters/rescue',
      accentClass: 'bg-mist',
      image: photoMap['rescue-boat-team'],
    },
    {
      id: 'poster-dispatch',
      tag: t('poster.6.tag'),
      title: t('poster.6.title'),
      gradientClass: 'text-gradient-fire',
      to: '/how-it-works',
      accentClass: 'bg-paper',
      image: photoMap['flood-boat-relief'],
      isOverviewBox: true,
    },
  ];
}

export function PosterReel() {
  const { t } = useTranslation();
  const posters = buildPosterDeck(t);
  const [startIdx, setStartIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const syncMotion = () => {
      const reduced =
        typeof document !== 'undefined' &&
        (document.hidden ||
          document.documentElement.classList.contains('reduce-motion') ||
          document.documentElement.getAttribute('data-reduce-motion') === 'true' ||
          window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
      setReduceMotion(Boolean(reduced));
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
    if (paused || reduceMotion) return undefined;
    const id = window.setInterval(() => {
      setStartIdx((prev) => (prev + 1) % posters.length);
    }, 4200);
    return () => window.clearInterval(id);
  }, [paused, reduceMotion, posters.length]);

  const visiblePosters = [0, 1, 2].map(
    (offset) => posters[(startIdx + offset) % posters.length]
  );

  const goPrev = () => setStartIdx((prev) => (prev - 1 + posters.length) % posters.length);
  const goNext = () => setStartIdx((prev) => (prev + 1) % posters.length);

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-pressed={paused}
            className="sticker-tag min-h-[44px] cursor-pointer bg-white text-ink-900 hover:bg-sand"
          >
            {paused || reduceMotion ? (
              <>
                <Play size={15} strokeWidth={2} aria-hidden="true" />
                <span>{t('poster.resume')}</span>
              </>
            ) : (
              <>
                <Pause size={15} strokeWidth={2} aria-hidden="true" />
                <span>{t('poster.pause')}</span>
              </>
            )}
          </button>
          <span className="font-mono text-14 font-semibold text-ink-700 tabular-nums">
            {String(startIdx + 1).padStart(2, '0')} / {String(posters.length).padStart(2, '0')}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous poster"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-control border-2 border-ink-900 bg-white text-ink-900 hover:bg-sand"
          >
            <ChevronLeft size={20} strokeWidth={2} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next poster"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-control border-2 border-ink-900 bg-white text-ink-900 hover:bg-sand"
          >
            <ChevronRight size={20} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {visiblePosters.map((poster, i) => {
          const item = poster.image;
          const accent = item ? DISASTER_ACCENTS[item.type] : DISASTER_ACCENTS.rescue;
          return (
            <Link
              key={`${poster.id}-${startIdx}`}
              to={poster.to}
              className={`poster-card poster-press group flex flex-col overflow-hidden no-underline ${
                i === 0 ? 'tilt-left' : i === 2 ? 'tilt-right' : ''
              }`}
            >
              {poster.isOverviewBox ? (
                <div className="dotted-navy-bg flex aspect-[16/9] flex-col justify-between border-b-2 border-ink-900 p-5 text-white">
                  <span className="sticker-tag self-start bg-sun text-ink-900">
                    {poster.tag}
                  </span>
                  <div>
                    <p className="font-mono text-14 text-teal-tint">01 &rarr; 04 PIPELINE</p>
                    <p className="mt-1 font-heading text-22 font-extrabold text-gradient-fire-on-dark">
                      {t('poster.6.headline')}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="relative aspect-[16/9] overflow-hidden border-b-2 border-ink-900 bg-sand">
                  {item && (
                    <img
                      src={item.poster || item.src}
                      srcSet={item.srcSet}
                      sizes="(max-width: 768px) 100vw, 33vw"
                      alt={item.alt}
                      width={item.width}
                      height={item.height}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  )}
                  <span className={`sticker-tag absolute left-3 top-3 ${accent?.badgeClass || 'bg-white text-ink-900'}`}>
                    {poster.tag}
                  </span>
                </div>
              )}

              <div className={`flex flex-1 items-center justify-between gap-3 p-5 ${poster.accentClass}`}>
                <h3 className={`font-heading text-22 font-extrabold leading-tight ${poster.gradientClass}`}>
                  {poster.title}
                </h3>
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-pill border-2 border-ink-900 bg-white text-ink-900">
                  <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-2" role="group" aria-label="Select poster slide">
        {posters.map((poster, idx) => {
          const active = idx === startIdx;
          return (
            <button
              key={poster.id}
              type="button"
              onClick={() => setStartIdx(idx)}
              aria-label={`Poster ${idx + 1}: ${poster.tag}`}
              aria-pressed={active}
              className={`min-h-[44px] min-w-[44px] rounded-pill border-2 px-3 font-mono text-14 font-bold transition-colors ${
                active
                  ? 'border-ink-900 bg-ink-900 text-white'
                  : 'border-ink-200 bg-white text-ink-700 hover:border-ink-900'
              }`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}
