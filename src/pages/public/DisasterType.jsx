import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ClipboardCheck,
  Radio,
  ShieldAlert,
  Truck,
  Users,
} from 'lucide-react';
import { DISASTER_ACCENTS, getMediaByType } from '../../assets/mediaConfig';
import { EmergencyCallPill } from '../../components/common/EmergencyCallPill';
import { AnimatedMedia } from '../../components/media/AnimatedMedia';
import { Gallery } from '../../components/media/Gallery';
import { MediaFrame } from '../../components/media/MediaFrame';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { NotFoundPage } from '../NotFoundPage';
import { useTranslation } from '../../hooks/useTranslation';
import { CATEGORY_ICONS } from '../../utils/categoryIcons';

export function DisasterType() {
  const { type } = useParams();
  const { t } = useTranslation();
  const accent = DISASTER_ACCENTS[type];

  if (!accent) {
    return (
      <PublicLayout
        breadcrumbs={[
          { label: t('nav.home'), to: '/' },
          { label: t('nav.disasters'), to: '/disasters' },
          { label: 'Not found' },
        ]}
      >
        <NotFoundPage />
      </PublicLayout>
    );
  }

  const TypeIcon = CATEGORY_ICONS[accent.categoryCode] || ShieldAlert;
  const allMedia = getMediaByType(accent.key);
  const heroMedia = allMedia.find((m) => m.isAnimated) || allMedia[0];
  const extraMedia = allMedia.filter((m) => m.id !== heroMedia?.id);

  const infoRows = [
    {
      label: t('disasterDetail.rowNeed'),
      value: t(accent.needKey),
      Icon: ShieldAlert,
    },
    {
      label: t('disasterDetail.rowWho'),
      value: t(accent.responderKey),
      Icon: Users,
    },
    {
      label: t('disasterDetail.rowWhen'),
      value: t(accent.actKey),
      Icon: Radio,
    },
  ];

  const miniSteps = [
    { num: '01', title: 'Alert logged', Icon: Radio },
    { num: '02', title: 'Priority checked', Icon: ClipboardCheck },
    { num: '03', title: 'Team matched', Icon: Users },
    { num: '04', title: 'Aid arrives', Icon: Truck },
  ];

  return (
    <PublicLayout
      breadcrumbs={[
        { label: t('nav.home'), to: '/' },
        { label: t('nav.disasters'), to: '/disasters' },
        { label: t(`disaster.type.${accent.key}`, accent.label) },
      ]}
    >
      {/* 1. Accent Hero */}
      <section className={`border-b-2 border-ink-900 py-8 md:py-12 ${accent.bandClass}`}>
        <div className="mx-auto grid max-w-site grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="hero-enter space-y-4 lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`sticker-tag ${accent.badgeClass}`}>
                <TypeIcon size={16} strokeWidth={2} aria-hidden="true" />
                <span>{t(`disaster.type.${accent.key}`, accent.label)}</span>
              </span>
              <EmergencyCallPill />
            </div>

            <h1 className="font-heading text-40 font-extrabold leading-tight text-ink-900 md:text-56">
              <span className="text-gradient-sea">
                {t(`disaster.type.${accent.key}`, accent.label)}
              </span>{' '}
              response
            </h1>

            <div className="space-y-3 pt-1">
              {infoRows.map((row) => {
                const RowIcon = row.Icon;
                return (
                  <div
                    key={row.label}
                    className="poster-card flex items-center gap-3.5 bg-white px-4 py-3"
                  >
                    <RowIcon size={20} strokeWidth={2} className="shrink-0 text-ink-900" aria-hidden="true" />
                    <div className="min-w-0">
                      <span className="font-mono text-14 font-bold text-ink-500">{row.label}: </span>
                      <strong className="text-16 font-bold text-ink-900">{row.value}</strong>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to={`/citizen/report?category=${encodeURIComponent(accent.categoryCode)}`}
                className="poster-press inline-flex min-h-[56px] items-center gap-2 rounded-control border-2 border-ink-900 bg-rescue-red px-6 py-3 text-16 font-bold text-white shadow-hard no-underline hover:bg-rescue-red-hover"
              >
                <span>{t('landing.heroCta')}</span>
                <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
              </Link>

              <Link
                to="/disasters"
                className="poster-press inline-flex min-h-[56px] items-center gap-2 rounded-control border-2 border-ink-900 bg-white px-5 py-3 text-16 font-bold text-ink-900 shadow-hard no-underline hover:bg-sand"
              >
                <ArrowLeft size={18} strokeWidth={2} aria-hidden="true" />
                <span>{t('disasterDetail.backAll')}</span>
              </Link>
            </div>
          </div>

          <div className="hero-enter-delay lg:col-span-6">
            {heroMedia &&
              (heroMedia.isAnimated ? (
                <AnimatedMedia item={heroMedia} ratio="16/9" overlayCaption />
              ) : (
                <MediaFrame item={heroMedia} ratio="16/9" overlayCaption eager />
              ))}
          </div>
        </div>
      </section>

      {/* 2. Mini 4-step timeline + Extra scenes of this disaster type */}
      <section className="bg-white py-10 md:py-12">
        <div className="mx-auto max-w-site space-y-10 px-4 sm:px-6 lg:px-8">
          <div>
            <h2 className="mb-5 font-heading text-22 font-extrabold text-ink-900">
              {t('disasterDetail.miniTimeline')}
            </h2>
            <ol className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {miniSteps.map((st) => {
                const StepIcon = st.Icon;
                return (
                  <li key={st.num} className="poster-card flex items-center gap-3 p-4">
                    <div className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-control border-2 border-ink-900 ${accent.badgeClass}`}>
                      <StepIcon size={18} strokeWidth={2} aria-hidden="true" />
                    </div>
                    <div>
                      <span className="font-mono text-14 font-bold text-ink-500">{st.num}</span>
                      <p className="font-heading text-18 font-bold text-ink-900">{st.title}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          {extraMedia.length > 0 && (
            <div>
              <h2 className="mb-5 font-heading text-22 font-extrabold text-ink-900">
                Additional scenes
              </h2>
              <Gallery items={extraMedia} ratio="16/9" />
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}
export default DisasterType;
