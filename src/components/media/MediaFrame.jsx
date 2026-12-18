import { DISASTER_ACCENTS } from '../../assets/mediaConfig';
import { useTranslation } from '../../hooks/useTranslation';

const RATIO_MAP = {
  '4/3': 'aspect-[4/3]',
  '16/9': 'aspect-[16/9]',
};

export function MediaFrame({
  item,
  ratio = '4/3',
  tilt = 'none',
  caption,
  sticker,
  overlayCaption = false,
  eager = false,
  sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw',
  hideMobileOverlayCaption = false,
  onClick,
  className = '',
}) {
  const { t } = useTranslation();
  const accent = DISASTER_ACCENTS[item?.type] || DISASTER_ACCENTS.rescue;
  const resolvedCaption = caption || (item?.captionKey ? t(item.captionKey, item.alt) : item?.alt);
  const tiltClass = tilt === 'left' ? 'tilt-left' : tilt === 'right' ? 'tilt-right' : '';

  const imgSrc = item.src || item.poster;

  const content = (
    <figure className={`poster-photo-frame relative ${tiltClass} ${className}`}>
      <div className={`relative w-full overflow-hidden bg-sand ${RATIO_MAP[ratio] || RATIO_MAP['4/3']}`}>
        <img
          src={imgSrc}
          srcSet={item.srcSet}
          sizes={sizes}
          alt={item.alt}
          width={item.width}
          height={item.height}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          className="h-full w-full object-cover contrast-[1.04] saturate-[1.06]"
        />

        {(sticker || accent) && (
          <span
            className={`sticker-tag absolute left-3 top-3 ${accent.badgeClass}`}
          >
            {sticker || t(`disaster.type.${accent.key}`, accent.label)}
          </span>
        )}

        {overlayCaption && resolvedCaption && (
          <figcaption
            className={`absolute inset-x-0 bottom-0 border-t-2 border-ink-900 bg-ink-900/60 px-3.5 py-2 text-14 font-medium text-white ${
              hideMobileOverlayCaption ? 'hidden sm:block' : ''
            }`}
          >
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

  if (onClick) {
    return (
      <button
        type="button"
        onClick={() => onClick(item)}
        className="poster-press block w-full cursor-pointer text-left focus:outline-none"
      >
        {content}
      </button>
    );
  }

  return content;
}
