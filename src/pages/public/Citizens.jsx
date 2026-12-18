import { Link } from 'react-router-dom';
import { ArrowRight, LockKeyhole, Radio, ShieldCheck } from 'lucide-react';
import { CitizenScene } from '../../assets/illustrations';
import { DISASTER_MEDIA } from '../../assets/mediaConfig';
import { EmergencyCallPill } from '../../components/common/EmergencyCallPill';
import { MediaFrame } from '../../components/media/MediaFrame';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { useTranslation } from '../../hooks/useTranslation';

export function Citizens() {
  const { t } = useTranslation();
  const boatPhoto = DISASTER_MEDIA.find((m) => m.id === 'flood-boat-relief');

  const actions = [
    {
      num: '01',
      title: 'Five-step request form',
      summary: 'Select category, pin locality, send in under a minute.',
      Icon: Radio,
    },
    {
      num: '02',
      title: 'Address protection',
      summary: 'Exact street details stay private until volunteer accepts.',
      Icon: LockKeyhole,
    },
    {
      num: '03',
      title: 'Live stage tracking',
      summary: 'Follow all 9 checkpoints with automatic status refresh.',
      Icon: ShieldCheck,
    },
  ];

  const stories = [
    {
      id: 'c1',
      badge: 'Chennai · 2015 & Dec 2023',
      title: t('story.1.title'),
      line: t('story.1.quote'),
      source: t('story.1.role'),
    },
    {
      id: 'c2',
      badge: 'Kerala · August 2018',
      title: t('story.2.title'),
      line: t('story.2.quote'),
      source: t('story.2.role'),
    },
    {
      id: 'c3',
      badge: 'India Floods · 2015–2023',
      title: t('story.3.title'),
      line: t('story.3.quote'),
      source: t('story.3.role'),
    },
  ];

  return (
    <PublicLayout
      breadcrumbs={[
        { label: t('nav.home'), to: '/' },
        { label: t('nav.citizens') },
      ]}
    >
      {/* 1. Unified Dotted Paper Hero */}
      <section className="dotted-paper-bg border-b-2 border-ink-900 py-8 md:py-12">
        <div className="mx-auto grid max-w-site grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="hero-enter space-y-4 lg:col-span-6">
            <EmergencyCallPill />
            <h1 className="font-heading text-40 font-extrabold leading-tight text-ink-900 md:text-56">
              {t('citizensPage.titlePrefix')}{' '}
              <span className="text-gradient-fire">{t('citizensPage.titleGrad')}</span>
            </h1>
            <p className="text-18 font-medium text-ink-700">{t('citizensPage.sub')}</p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/citizen/report"
                className="poster-press inline-flex min-h-[56px] items-center gap-2 rounded-control border-2 border-ink-900 bg-rescue-red px-7 py-3.5 text-18 font-bold text-white shadow-hard no-underline hover:bg-rescue-red-hover"
              >
                <span>{t('landing.heroCta')}</span>
                <ArrowRight size={20} strokeWidth={2} aria-hidden="true" />
              </Link>
              <Link
                to="/citizen/track"
                className="poster-press inline-flex min-h-[56px] items-center rounded-control border-2 border-ink-900 bg-paper px-6 py-3.5 text-16 font-bold text-ink-900 shadow-hard no-underline hover:bg-sand"
              >
                {t('landing.trackExisting')}
              </Link>
            </div>
          </div>

          <div className="hero-enter-delay grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
            <div className="poster-photo-frame bg-paper p-3">
              <CitizenScene />
            </div>
            {boatPhoto && (
              <MediaFrame
                item={boatPhoto}
                ratio="4/3"
                tilt="right"
                sticker="Field Support"
                overlayCaption
                eager
              />
            )}
          </div>
        </div>
      </section>

      {/* 2. 3 Bold Visual Capabilities */}
      <section className="dotted-paper-bg border-b-2 border-ink-900 py-10">
        <div className="mx-auto grid max-w-site grid-cols-1 gap-5 px-4 sm:px-6 md:grid-cols-3 lg:px-8">
          {actions.map((item) => {
            const IconComp = item.Icon;
            return (
              <div key={item.num} className="poster-card bg-white p-6">
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-control border-2 border-ink-900 bg-rescue-red-tint text-rescue-red-text">
                    <IconComp size={20} strokeWidth={2} aria-hidden="true" />
                  </span>
                  <span className="font-mono text-16 font-bold text-ink-500">{item.num}</span>
                </div>
                <h2 className="mt-4 font-heading text-22 font-extrabold text-ink-900">
                  {item.title}
                </h2>
                <p className="mt-1.5 text-16 font-medium text-ink-700">{item.summary}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Real Documented Community Disaster Coordination Cases */}
      <section className="bg-sand py-10">
        <div className="mx-auto max-w-site px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-heading text-28 font-extrabold text-ink-900">
                {t('budget.sectionHeading.stories')}
              </h2>
              <p className="mt-1 text-16 text-ink-700">{t('landing.storiesSub')}</p>
            </div>
            <span className="sticker-tag bg-leaf-tint text-leaf-text">{t('landing.sampleChip')}</span>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {stories.map((story) => (
              <article key={story.id} className="poster-card flex flex-col justify-between bg-white p-5">
                <div>
                  <span className="sticker-tag bg-sky-tint text-sky-text">{story.badge}</span>
                  <h3 className="mt-3 font-heading text-18 font-extrabold text-ink-900">
                    {story.title}
                  </h3>
                  <p className="mt-2 text-16 leading-snug text-ink-700">
                    {story.line}
                  </p>
                </div>
                <p className="mt-4 border-t border-ink-200 pt-3 font-mono text-14 text-ink-500">
                  {story.source}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
export default Citizens;
