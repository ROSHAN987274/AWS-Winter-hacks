import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { DISASTER_ACCENTS } from '../../assets/mediaConfig';
import { useTranslation } from '../../hooks/useTranslation';

export function Lightbox({
  items = [],
  activeIndex = -1,
  onClose,
  onChangeIndex,
}) {
  const { t } = useTranslation();
  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);
  const previousFocusRef = useRef(null);

  const isOpen = activeIndex >= 0 && activeIndex < items.length;
  const current = isOpen ? items[activeIndex] : null;

  useEffect(() => {
    if (!isOpen) return undefined;
    previousFocusRef.current = document.activeElement;
    closeBtnRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowRight' && items.length > 1) {
        e.preventDefault();
        onChangeIndex((activeIndex + 1) % items.length);
      } else if (e.key === 'ArrowLeft' && items.length > 1) {
        e.preventDefault();
        onChangeIndex((activeIndex - 1 + items.length) % items.length);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen, activeIndex, items.length, onClose, onChangeIndex]);

  if (!current) return null;

  const accent = DISASTER_ACCENTS[current.type] || DISASTER_ACCENTS.rescue;
  const caption = current.captionKey ? t(current.captionKey, current.alt) : current.alt;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/80 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={caption}
        tabIndex={-1}
        className="poster-card flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden bg-white"
      >
        <div className="flex items-center justify-between gap-3 border-b-2 border-ink-900 bg-paper px-4 py-3">
          <span className={`sticker-tag ${accent.badgeClass}`}>
            {t(`disaster.type.${accent.key}`, accent.label)}
          </span>
          <span className="font-mono text-14 font-semibold text-ink-700 tabular-nums">
            {activeIndex + 1} / {items.length}
          </span>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close image viewer"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-control border-2 border-ink-900 bg-white text-ink-900 hover:bg-sand"
          >
            <X size={20} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto bg-ink-900 p-4">
          <img
            src={current.isAnimated ? current.src : current.poster || current.src}
            srcSet={current.isAnimated ? undefined : current.srcSet}
            sizes="(max-width: 768px) 100vw, 760px"
            alt={current.alt}
            width={current.width}
            height={current.height}
            className="mx-auto max-h-[58vh] w-auto rounded-control border-2 border-white object-contain"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-ink-900 bg-white px-5 py-4">
          <div className="min-w-0 flex-1">
            <p className="text-16 font-semibold text-ink-900">{caption}</p>
            <p className="mt-1 font-mono text-14 text-ink-500">
              {current.licence} | {current.source}
            </p>
          </div>
          {items.length > 1 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onChangeIndex((activeIndex - 1 + items.length) % items.length)}
                aria-label="Previous image"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-control border-2 border-ink-900 bg-paper text-ink-900 hover:bg-sand"
              >
                <ChevronLeft size={20} strokeWidth={2} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onChangeIndex((activeIndex + 1) % items.length)}
                aria-label="Next image"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-control border-2 border-ink-900 bg-paper text-ink-900 hover:bg-sand"
              >
                <ChevronRight size={20} strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
