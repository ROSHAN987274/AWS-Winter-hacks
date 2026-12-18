import { Camera } from 'lucide-react';
import { PHOTO_SLOTS } from '../../config/photoSlots';
import { useTranslation } from '../../hooks/useTranslation';

const RATIO_CLASS = {
  '16/9': 'aspect-[16/9]',
  '4/3': 'aspect-[4/3]',
  '1/1': 'aspect-square',
  '3/2': 'aspect-[3/2]',
};

const TONE_BG = {
  teal: 'bg-teal-tint',
  red: 'bg-rescue-red-tint',
  amber: 'bg-amber-tint',
  leaf: 'bg-leaf-tint',
};

export function Photo({
  slot,
  ratio = '16/9',
  alt = '',
  rounded = 'card',
  className = '',
  compact = false,
}) {
  const { t } = useTranslation();
  const config = PHOTO_SLOTS[slot] || { src: null, width: 640, height: 360, tone: 'teal' };
  const radiusClass = rounded === 'pill' ? 'rounded-pill' : 'rounded-card';

  if (config.src) {
    return (
      <div className={`overflow-hidden border border-ink-200 bg-sand ${radiusClass} ${RATIO_CLASS[ratio] || RATIO_CLASS['16/9']} ${className}`}>
        <img
          src={config.src}
          alt={alt}
          width={config.width}
          height={config.height}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  if (config.initials) {
    return (
      <div
        role="img"
        aria-label={alt || config.initials}
        className={`flex items-center justify-center border-2 border-ink-900 font-heading text-14 font-bold text-ink-900 ${TONE_BG[config.tone] || 'bg-teal-tint'} ${radiusClass} ${className}`}
      >
        {config.initials}
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={alt || t('photo.placeholder')}
      className={`relative flex w-full flex-col items-center justify-center overflow-hidden border border-ink-200 ${TONE_BG[config.tone] || 'bg-sand'} ${radiusClass} ${RATIO_CLASS[ratio] || RATIO_CLASS['16/9']} ${className}`}
    >
      <svg
        viewBox="0 0 320 180"
        className="h-full w-full"
        aria-hidden="true"
      >
        <rect x="0" y="0" width="320" height="180" fill="#EFEAE0" />
        <path d="M24 146 H296" stroke="#0B1B2E" strokeWidth="2.5" strokeLinecap="round" />
        <rect x="64" y="54" width="192" height="92" rx="10" fill="#F7F4EE" stroke="#0B1B2E" strokeWidth="2.5" />
        <path d="M84 128 L130 88 L168 118 L202 92 L236 128" fill="none" stroke="#1F8A8A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="114" cy="78" r="10" fill="#E5B80B" stroke="#0B1B2E" strokeWidth="2.5" />
      </svg>
      {!compact && (
        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-pill border border-ink-200 bg-white px-3 py-1 text-14 font-medium text-ink-700 shadow-soft">
          <Camera size={14} strokeWidth={1.75} aria-hidden="true" />
          <span>{t('photo.placeholder')}</span>
        </span>
      )}
    </div>
  );
}
