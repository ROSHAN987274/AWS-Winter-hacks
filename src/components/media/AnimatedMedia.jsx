import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { DISASTER_ACCENTS } from '../../assets/mediaConfig';
import { useTranslation } from '../../hooks/useTranslation';

function isMotionBlockedByEnvironment() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return true;
  if (document.hidden) return true;
  if (
    document.documentElement.classList.contains('reduce-motion') ||
    document.documentElement.getAttribute('data-reduce-motion') === 'true'
  ) {
    return true;
  }
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    return true;
  }
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  if (conn?.saveData) return true;
  if (conn?.effectiveType === '2g' || conn?.effectiveType === 'slow-2g') return true;
  return false;
}

export function AnimatedMedia({
  item,
  ratio = '4/3',
  tilt = 'none',
  caption,
  overlayCaption = true,
  className = '',
}) {
  const { t } = useTranslation();
  const containerRef = useRef(null);
  const [inView, setInView] = useState(false);
  const [envBlocked, setEnvBlocked] = useState(() => isMotionBlockedByEnvironment());
  const [userPaused, setUserPaused] = useState(false);

  useEffect(() => {
    const updateEnv = () => setEnvBlocked(isMotionBlockedByEnvironment());
    updateEnv();

    const observer =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(updateEnv)
        : null;
    observer?.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-reduce-motion'],
    });

    const mql = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    mql?.addEventListener?.('change', updateEnv);
    document.addEventListener('visibilitychange', updateEnv);

    return () => {
      observer?.disconnect();
      mql?.removeEventListener?.('change', updateEnv);
      document.removeEventListener('visibilitychange', updateEnv);
    };
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setInView(Boolean(entry && entry.intersectionRatio >= 0.5 && entry.isIntersecting));
      },
      { threshold: [0, 0.5] }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const isPlaying = Boolean(inView && !envBlocked && !userPaused);
  const activeSrc = isPlaying ? item.src : item.poster || item.src;
  const accent = DISASTER_ACCENTS[item?.type] || DISASTER_ACCENTS.flood;
  const resolvedCaption = caption || (item?.captionKey ? t(item.captionKey, item.alt) : item?.alt);
  const ratioClass = ratio === '16/9' ? 'aspect-[16/9]' : 'aspect-[4/3]';
  const tiltClass = tilt === 'left' ? 'tilt-left' : tilt === 'right' ? 'tilt-right' : '';

  return (
    <figure
      ref={containerRef}
      className={`poster-photo-frame relative ${tiltClass} ${className}`}
    >
      <div className={`relative w-full overflow-hidden bg-sand ${ratioClass}`}>
        <img
          src={activeSrc}
          alt={item.alt}
          width={item.width}
          height={item.height}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />

        <span className={`sticker-tag absolute left-3 top-3 ${accent.badgeClass}`}>
          {t(`disaster.type.${accent.key}`, accent.label)}
          {isPlaying ? ' (Live clip)' : ' (Poster)'}
        </span>

        <button
          type="button"
          onClick={() => setUserPaused((p) => !p)}
          aria-pressed={!isPlaying}
          aria-label={isPlaying ? t('media.pauseAnim') : t('media.playAnim')}
          className="sticker-tag absolute right-3 top-3 min-h-[44px] cursor-pointer bg-white text-ink-900 hover:bg-sand"
        >
          {isPlaying ? (
            <>
              <Pause size={15} strokeWidth={2} aria-hidden="true" />
              <span>{t('media.pause')}</span>
            </>
          ) : (
            <>
              <Play size={15} strokeWidth={2} aria-hidden="true" />
              <span>{t('media.play')}</span>
            </>
          )}
        </button>

        {overlayCaption && resolvedCaption && (
          <figcaption className="absolute inset-x-0 bottom-0 border-t-2 border-ink-900 bg-ink-900/60 px-3.5 py-2 text-14 font-medium text-white">
            {resolvedCaption}
          </figcaption>
        )}
      </div>

      {!overlayCaption && resolvedCaption && (
        <figcaption className="border-t-2 border-ink-900 bg-white px-4 py-3 text-14 font-medium leading-snug text-ink-900">
          {resolvedCaption}
        </figcaption>
      )}
    </figure>
  );
}
