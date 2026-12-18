import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import { Photo } from './Photo';
import { Chip } from './Chip';

export function TestimonialSlider({ stories = [], sampleBadge, className = '' }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const touchStartX = useRef(null);

  if (!stories.length) return null;

  const active = stories[activeIdx] || stories[0];
  const prev = () => setActiveIdx((i) => (i - 1 + stories.length) % stories.length);
  const next = () => setActiveIdx((i) => (i + 1) % stories.length);

  const onTouchStart = (e) => {
    touchStartX.current = e.touches?.[0]?.clientX ?? null;
  };

  const onTouchEnd = (e) => {
    if (touchStartX.current === null || stories.length < 2) return;
    const dx = (e.changedTouches?.[0]?.clientX ?? touchStartX.current) - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) < 40) return;
    if (dx < 0) next();
    else prev();
  };

  return (
    <div
      className={`overflow-hidden rounded-card border border-ink-200 bg-paper shadow-soft ${className}`}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') prev();
        if (e.key === 'ArrowRight') next();
      }}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="border-b border-ink-200 lg:col-span-5 lg:border-b-0 lg:border-r">
          <Photo
            slot={active.photoSlot}
            ratio="4/3"
            alt={active.title}
            className="h-full rounded-none border-0"
          />
        </div>

        <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
          <div key={active.id} className="anim-tab-panel space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              {sampleBadge && <Chip tone="sun">{sampleBadge}</Chip>}
              <span className="font-mono text-14 font-semibold text-ink-500 tabular-nums">
                {String(activeIdx + 1).padStart(2, '0')} / {String(stories.length).padStart(2, '0')}
              </span>
            </div>

            <div className="inline-flex items-center gap-1.5 text-14 font-semibold text-teal-text">
              <MapPin size={15} strokeWidth={1.75} aria-hidden="true" />
              <span>{active.location}</span>
            </div>

            <h3 className="font-heading text-22 md:text-28 font-bold leading-snug text-ink-900">
              {active.title}
            </h3>

            <blockquote className="text-16 md:text-18 leading-relaxed text-ink-700">
              &ldquo;{active.quote}&rdquo;
            </blockquote>

            <div className="flex items-center gap-3 pt-2">
              <Photo
                slot={active.avatarSlot}
                ratio="1/1"
                rounded="pill"
                alt={active.author}
                className="h-11 w-11 shrink-0"
                compact
              />
              <div>
                <p className="text-16 font-semibold text-ink-900">{active.author}</p>
                <p className="text-14 text-ink-500">{active.role}</p>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-ink-200 pt-5">
            <div className="flex items-center gap-2" role="group" aria-label="Select story">
              {stories.map((item, idx) => {
                const selected = idx === activeIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    aria-label={`Story ${idx + 1}: ${item.author}`}
                    aria-pressed={selected}
                    className={[
                      'inline-flex h-11 w-11 items-center justify-center rounded-pill border-2 transition-colors duration-150',
                      selected
                        ? 'border-ink-900 bg-white shadow-soft'
                        : 'border-transparent opacity-65 hover:opacity-100',
                    ].join(' ')}
                  >
                    <Photo
                      slot={item.avatarSlot}
                      ratio="1/1"
                      rounded="pill"
                      alt=""
                      className="h-9 w-9"
                      compact
                    />
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={prev}
                aria-label="Previous story"
                className="inline-flex h-12 w-12 items-center justify-center rounded-control border border-ink-200 bg-white text-ink-900 hover:bg-sand"
              >
                <ChevronLeft size={20} strokeWidth={1.75} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next story"
                className="inline-flex h-12 w-12 items-center justify-center rounded-control border border-ink-200 bg-white text-ink-900 hover:bg-sand"
              >
                <ChevronRight size={20} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
