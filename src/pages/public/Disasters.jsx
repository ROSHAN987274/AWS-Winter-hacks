import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { DISASTER_ACCENTS, getMediaByType } from '../../assets/mediaConfig';
import { EmergencyCallPill } from '../../components/common/EmergencyCallPill';
import { Gallery } from '../../components/media/Gallery';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { useTranslation } from '../../hooks/useTranslation';

const TYPE_KEYS = ['all', 'flood', 'landslide', 'fire', 'cyclone', 'rescue'];

export function Disasters() {
  const { t } = useTranslation();
  const [selectedType, setSelectedType] = useState('all');
  const items = getMediaByType(selectedType);
  const activeAccent = selectedType !== 'all' ? DISASTER_ACCENTS[selectedType] : null;

  return (
    <PublicLayout
      breadcrumbs={[
        { label: t('nav.home'), to: '/' },
        { label: t('nav.disasters') },
      ]}
    >
      {/* 1. Visual Header */}
      <section className="dotted-paper-bg border-b-2 border-ink-900 py-8 md:py-10">
        <div className="mx-auto flex max-w-site flex-col gap-5 px-4 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-8">
          <div className="hero-enter max-w-2xl space-y-3">
            <EmergencyCallPill />
            <h1 className="font-heading text-40 font-extrabold leading-tight text-ink-900 md:text-56">
              {t('disastersPage.titlePrefix')}{' '}
              <span className="text-gradient-fire">{t('disastersPage.titleGrad')}</span>
            </h1>
            <p className="text-18 font-medium text-ink-700">{t('disastersPage.sub')}</p>
          </div>

          <Link
            to="/citizen/report"
            className="poster-press inline-flex min-h-[56px] shrink-0 items-center justify-center gap-2 rounded-control border-2 border-ink-900 bg-rescue-red px-7 py-3.5 text-18 font-bold text-white shadow-hard no-underline hover:bg-rescue-red-hover"
          >
            <span>{t('landing.heroCta')}</span>
            <ArrowRight size={20} strokeWidth={2} aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* 2. Filter Strip + Direct Type Briefing Links + Photo/GIF Gallery with Lightbox */}
      <section className="bg-mist py-10 md:py-12">
        <div className="mx-auto max-w-site space-y-8 px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter disaster photos">
              {TYPE_KEYS.map((key) => {
                const selected = selectedType === key;
                const label = t(`disaster.type.${key}`, key);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedType(key)}
                    aria-pressed={selected}
                    className={[
                      'poster-press min-h-[44px] cursor-pointer rounded-pill border-2 px-4 py-2 text-14 font-bold transition-colors',
                      selected
                        ? 'border-ink-900 bg-ink-900 text-white shadow-hard'
                        : 'border-ink-900 bg-white text-ink-900 hover:bg-sand',
                    ].join(' ')}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {activeAccent ? (
              <Link
                to={`/disasters/${activeAccent.key}`}
                className="sticker-tag min-h-[44px] bg-white text-ink-900 no-underline hover:bg-sand"
              >
                <span>Open {t(`disaster.type.${activeAccent.key}`, activeAccent.label)} guide</span>
                <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
              </Link>
            ) : (
              <div className="flex flex-wrap gap-2">
                {Object.values(DISASTER_ACCENTS).map((acc) => (
                  <Link
                    key={acc.key}
                    to={`/disasters/${acc.key}`}
                    className={`sticker-tag min-h-[40px] no-underline hover:opacity-90 ${acc.badgeClass}`}
                  >
                    <span>{t(`disaster.type.${acc.key}`, acc.label)}</span>
                    <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Gallery items={items} ratio="4/3" />
        </div>
      </section>
    </PublicLayout>
  );
}
export default Disasters;
