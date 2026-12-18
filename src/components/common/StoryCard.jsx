import { ArrowUpRight, MapPin } from 'lucide-react';
import { Photo } from './Photo';
import { Chip } from './Chip';

export function StoryCard({
  slot,
  location,
  title,
  quote,
  sampleLabel,
  onSelect,
  className = '',
}) {
  return (
    <article
      className={`card-lift flex flex-col overflow-hidden rounded-card border border-ink-200 bg-white shadow-soft ${className}`}
    >
      <Photo slot={slot} ratio="16/9" alt={title} className="rounded-none border-0 border-b border-ink-200" />
      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-14 font-semibold text-teal-text">
              <MapPin size={15} strokeWidth={1.75} aria-hidden="true" />
              <span>{location}</span>
            </span>
            {sampleLabel && <Chip tone="sun">{sampleLabel}</Chip>}
          </div>
          <h3 className="mt-3 font-heading text-22 font-bold leading-snug text-ink-900">
            {title}
          </h3>
          {quote && (
            <p className="mt-2.5 text-16 leading-relaxed text-ink-700">{quote}</p>
          )}
        </div>
        {onSelect && (
          <button
            type="button"
            onClick={onSelect}
            className="mt-5 inline-flex min-h-[44px] items-center gap-1.5 self-start text-16 font-semibold text-ink-900 underline hover:text-rescue-red-text"
          >
            <span>Read</span>
            <ArrowUpRight size={18} strokeWidth={1.75} aria-hidden="true" />
          </button>
        )}
      </div>
    </article>
  );
}
