import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  ClipboardCheck,
  MapPin,
  ShieldCheck,
  Truck,
  Users,
} from 'lucide-react';
import {
  DISASTER_ACCENTS,
  DISASTER_MEDIA,
  HERO_SLIDE_IDS,
  HOME_SHOWCASE_IDS,
} from '../../assets/mediaConfig';
import { CategoryTile } from '../../components/common/CategoryTile';
import { EmergencyCallPill } from '../../components/common/EmergencyCallPill';
import { HeroPosterSlider } from '../../components/media/HeroPosterSlider';
import { MediaFrame } from '../../components/media/MediaFrame';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { useTranslation } from '../../hooks/useTranslation';
import { EMERGENCY_CATEGORIES } from '../../utils/constants';

export function Home() {
  const { t } = useTranslation();

  const mediaById = Object.fromEntries(DISASTER_MEDIA.map((m) => [m.id, m]));
  const heroSlides = HERO_SLIDE_IDS.map((id) => mediaById[id]).filter(Boolean);
  const showcaseCards = HOME_SHOWCASE_IDS.map((id) => mediaById[id]).filter(Boolean);

  const miniFlow = [
    { num: '01', title: t('landing.flowNode1Title'), Icon: MapPin, tone: 'bg-rescue-red-tint text-rescue-red-text' },
    { num: '02', title: t('landing.flowNode2Title'), Icon: ShieldCheck, tone: 'bg-amber-tint text-amber-text' },
    { num: '03', title: t('landing.flowNode3Title'), Icon: ClipboardCheck, tone: 'bg-teal-tint text-teal-text' },
    { num: '04', title: t('landing.flowNode4Title'), Icon: Truck, tone: 'bg-leaf-tint text-leaf-text' },
  ];

  return (
    <PublicLayout>
      {/* 1. Hero: Warm dotted paper canvas with Ink-900 type, fire gradient headline, and 3s sliding all-photo poster showcase */}
      <section className="dotted-paper-bg border-b-2 border-ink-900 py-8 md:py-10">
        <div className="mx-auto grid max-w-site grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="hero-enter space-y-4 lg:col-span-6">
            <EmergencyCallPill />

            <h1 className="font-heading text-40 font-extrabold leading-[1.06] tracking-tight text-ink-900 md:text-56 lg:text-72">
              {t('home.heroLine1')}{' '}
              <span className="text-gradient-fire">{t('home.heroGrad')}</span>
            </h1>

            <p className="max-w-lg text-18 font-medium leading-relaxed text-ink-700">
              {t('home.heroLine2')}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/citizen/report"
                className="poster-press inline-flex min-h-[56px] items-center justify-center gap-2 rounded-control border-2 border-ink-900 bg-rescue-red px-7 py-3.5 text-18 font-bold text-white shadow-hard no-underline hover:bg-rescue-red-hover"
              >
                <span>{t('landing.heroCta')}</span>
                <ArrowRight size={20} strokeWidth={2.2} aria-hidden="true" />
              </Link>

              <Link
                to="/citizen/track"
                className="poster-press inline-flex min-h-[56px] items-center justify-center rounded-control border-2 border-ink-900 bg-white px-6 py-3.5 text-16 font-bold text-ink-900 shadow-hard no-underline hover:bg-sand"
              >
                {t('landing.trackExisting')}
              </Link>
            </div>
          </div>

          <div className="hero-enter-delay lg:col-span-6">
            <HeroPosterSlider items={heroSlides} intervalMs={3000} />
          </div>
        </div>
      </section>

      {/* 2. Dark Navy How-it-Works Strip (Single dark navy band on Home) */}
      <section className="dotted-navy-bg border-b-2 border-ink-900 py-8 text-white">
        <div className="mx-auto max-w-site px-4 sm:px-6 lg:px-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-heading text-28 font-extrabold md:text-40">
              <span className="text-gradient-sea-on-dark">{t('nav.howItWorks')}</span>
            </h2>
            <Link
              to="/how-it-works"
              className="sticker-tag min-h-[44px] bg-white text-ink-900 no-underline hover:bg-sand"
            >
              <span>{t('home.seeFullFlow')}</span>
              <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
            </Link>
          </div>

          <ol className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {miniFlow.map((step) => {
              const IconComponent = step.Icon;
              return (
                <li key={step.num} className="poster-card flex items-center gap-3 p-4 text-ink-900">
                  <div className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-control border-2 border-ink-900 ${step.tone}`}>
                    <IconComponent size={18} strokeWidth={2} aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <span className="font-mono text-14 font-bold text-ink-500">{step.num}</span>
                    <p className="font-heading text-18 font-bold leading-snug text-ink-900">
                      {step.title}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* 3. What do you need? (8 Category Boxes) */}
      <section className="border-b-2 border-ink-900 bg-white py-8">
        <div className="mx-auto max-w-site px-4 sm:px-6 lg:px-8">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-heading text-28 font-extrabold text-ink-900 md:text-40">
              {t('home.whatNeedHeading')}
            </h2>
            <span className="sticker-tag bg-sun-tint text-sun-text">
              {t('landing.catSub')}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
            {EMERGENCY_CATEGORIES.map((category) => (
              <CategoryTile
                key={category.code}
                code={category.code}
                label={t(`cat.${category.code}`, category.label)}
                hint={t(`budget.card.cat${category.code}`, category.guidance)}
                to={`/citizen/report?category=${encodeURIComponent(category.code)}`}
                className="poster-card poster-press"
              />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Disasters We Coordinate For (3 Media Cards) + Two Action Boxes */}
      <section className="bg-mist py-8 md:py-10">
        <div className="mx-auto max-w-site space-y-8 px-4 sm:px-6 lg:px-8">
          <div>
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="font-mono text-14 font-semibold uppercase tracking-wider text-teal-text">
                  {t('home.disastersOverline')}
                </p>
                <h2 className="mt-1 font-heading text-28 font-extrabold text-ink-900 md:text-40">
                  {t('home.disastersHeading')}
                </h2>
              </div>
              <Link
                to="/disasters"
                className="sticker-tag min-h-[44px] bg-white text-ink-900 no-underline hover:bg-sand"
              >
                <span>{t('home.seeAllDisasters')}</span>
                <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {showcaseCards.map((item, idx) => {
                const accent = DISASTER_ACCENTS[item.type] || DISASTER_ACCENTS.rescue;
                return (
                  <Link
                    key={item.id}
                    to={`/disasters/${item.type}`}
                    className="block no-underline"
                  >
                    <MediaFrame
                      item={item}
                      ratio="16/9"
                      tilt={idx === 0 ? 'left' : idx === 2 ? 'right' : 'none'}
                      sticker={t(`disaster.type.${accent.key}`, accent.label)}
                    />
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Link
              to="/volunteers"
              className="poster-card poster-press flex items-center justify-between gap-4 bg-teal-tint p-6 no-underline"
            >
              <div className="space-y-1.5">
                <span className="sticker-tag bg-white text-teal-text">
                  <Users size={14} strokeWidth={2} aria-hidden="true" />
                  <span>{t('nav.volunteers')}</span>
                </span>
                <h3 className="font-heading text-22 font-extrabold text-ink-900">
                  {t('landing.pathVolunteerTitle')}
                </h3>
                <p className="text-16 text-ink-700">{t('budget.card.pathVol')}</p>
              </div>
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-pill border-2 border-ink-900 bg-white text-ink-900">
                <ArrowRight size={20} strokeWidth={2} aria-hidden="true" />
              </span>
            </Link>

            <Link
              to="/organisations"
              className="poster-card poster-press flex items-center justify-between gap-4 bg-amber-tint p-6 no-underline"
            >
              <div className="space-y-1.5">
                <span className="sticker-tag bg-white text-amber-text">
                  <Building2 size={14} strokeWidth={2} aria-hidden="true" />
                  <span>{t('nav.organisations')}</span>
                </span>
                <h3 className="font-heading text-22 font-extrabold text-ink-900">
                  {t('landing.pathTeamTitle')}
                </h3>
                <p className="text-16 text-ink-700">{t('budget.card.pathTeam')}</p>
              </div>
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-pill border-2 border-ink-900 bg-white text-ink-900">
                <ArrowRight size={20} strokeWidth={2} aria-hidden="true" />
              </span>
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
export default Home;
