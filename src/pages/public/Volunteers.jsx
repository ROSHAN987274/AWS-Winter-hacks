import { Link } from 'react-router-dom';
import { ArrowRight, Compass, MapPin, ShieldCheck } from 'lucide-react';
import { VolunteerScene } from '../../assets/illustrations';
import { DISASTER_MEDIA } from '../../assets/mediaConfig';
import { MediaFrame } from '../../components/media/MediaFrame';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { useTranslation } from '../../hooks/useTranslation';

const SKILL_TAGS = [
  'First aid',
  'Boat & flood rescue',
  '4WD transport',
  'Food & water',
  'Shelter setup',
  'Elder mobility',
];

export function Volunteers() {
  const { t } = useTranslation();
  const rescueCrewPhoto = DISASTER_MEDIA.find((m) => m.id === 'rescue-boat-team');

  const responderRows = [
    {
      title: 'Register verified skills & range',
      detail: 'Set travel radius, languages and equipment readiness.',
      Icon: Compass,
    },
    {
      title: 'Zone preview before accepting',
      detail: 'Review approximate area first, receive full address on acceptance.',
      Icon: MapPin,
    },
    {
      title: 'Update live task status',
      detail: 'Mark En route, In progress and Resolved straight from phone.',
      Icon: ShieldCheck,
    },
  ];

  return (
    <PublicLayout
      breadcrumbs={[
        { label: t('nav.home'), to: '/' },
        { label: t('nav.volunteers') },
      ]}
    >
      {/* 1. Warm Dotted Paper Hero (Unified with all public pages) */}
      <section className="dotted-paper-bg border-b-2 border-ink-900 py-8 md:py-12">
        <div className="mx-auto grid max-w-site grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="hero-enter space-y-4 lg:col-span-6">
            <span className="sticker-tag bg-teal-tint text-teal-text">Verified Field Responders</span>
            <h1 className="font-heading text-40 font-extrabold leading-tight text-ink-900 md:text-56">
              {t('volunteersPage.titlePrefix')}{' '}
              <span className="text-gradient-sea">{t('volunteersPage.titleGrad')}</span>
            </h1>
            <p className="text-18 font-medium text-ink-700">{t('volunteersPage.sub')}</p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/register?role=VOLUNTEER"
                className="poster-press inline-flex min-h-[56px] items-center gap-2 rounded-control border-2 border-ink-900 bg-teal px-7 py-3.5 text-18 font-bold text-white shadow-hard no-underline hover:bg-teal-text"
              >
                <span>{t('landing.pathVolunteerCta')}</span>
                <ArrowRight size={20} strokeWidth={2} aria-hidden="true" />
              </Link>
              <Link
                to="/login"
                className="poster-press inline-flex min-h-[56px] items-center rounded-control border-2 border-ink-900 bg-white px-6 py-3.5 text-16 font-bold text-ink-900 shadow-hard no-underline hover:bg-sand"
              >
                {t('nav.signIn')}
              </Link>
            </div>
          </div>

          <div className="hero-enter-delay grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
            <div className="poster-photo-frame bg-white p-3">
              <VolunteerScene />
            </div>
            {rescueCrewPhoto && (
              <MediaFrame
                item={rescueCrewPhoto}
                ratio="4/3"
                tilt="left"
                sticker="Field Team"
                overlayCaption
                eager
              />
            )}
          </div>
        </div>
      </section>

      {/* 2. Open Capability Divider List + Skill Tags */}
      <section className="bg-white py-10 md:py-12">
        <div className="mx-auto grid max-w-site grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <h2 className="font-heading text-28 font-extrabold text-ink-900">
              What volunteer responders do
            </h2>
            <ul className="mt-4 divide-y-2 divide-ink-200 border-y-2 border-ink-200">
              {responderRows.map((row) => {
                const RowIcon = row.Icon;
                return (
                  <li key={row.title} className="flex items-start gap-4 py-4">
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-control border-2 border-ink-900 bg-teal-tint text-teal-text">
                      <RowIcon size={20} strokeWidth={2} aria-hidden="true" />
                    </span>
                    <div>
                      <strong className="block font-heading text-18 font-extrabold text-ink-900">
                        {row.title}
                      </strong>
                      <p className="mt-0.5 text-16 text-ink-700">{row.detail}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="poster-card bg-mist p-6 lg:col-span-5">
            <h2 className="font-heading text-22 font-extrabold text-ink-900">
              Skills needed in Chennai zones
            </h2>
            <div className="mt-4 flex flex-wrap gap-2.5">
              {SKILL_TAGS.map((skill) => (
                <span key={skill} className="sticker-tag bg-white text-ink-900">
                  {skill}
                </span>
              ))}
            </div>
            <p className="mt-5 text-14 font-semibold text-ink-700">
              Availability toggles stay under your control at all times.
            </p>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
export default Volunteers;
