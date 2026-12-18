import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import {
  CitizenScene,
  FlowDiagram,
  ModelDiagram,
  Workflow3DDiagram,
} from '../../assets/illustrations';
import { DISASTER_MEDIA } from '../../assets/mediaConfig';
import { EmergencyCallPill } from '../../components/common/EmergencyCallPill';
import { MediaFrame } from '../../components/media/MediaFrame';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { useTranslation } from '../../hooks/useTranslation';
import { STATUS_ICONS, STATUS_TONES } from '../../utils/categoryIcons';
import { EMERGENCY_STATUSES } from '../../utils/constants';

export function HowItWorks() {
  const { t } = useTranslation();
  const mediaMap = Object.fromEntries(DISASTER_MEDIA.map((m) => [m.id, m]));

  const storyboard = [
    {
      num: '01',
      title: 'Disaster strikes a neighbourhood',
      role: 'Incident',
      status: 'SUBMITTED',
      point: 'Rising water, fallen debris or fires strand households.',
      visual: mediaMap['flood-town-aerial'] ? (
        <MediaFrame
          item={mediaMap['flood-town-aerial']}
          ratio="16/9"
          sticker="Alert"
          overlayCaption
        />
      ) : null,
    },
    {
      num: '02',
      title: 'Citizen submits 5-step request',
      role: 'Citizen',
      status: 'SUBMITTED',
      point: 'Category, headcount and pin logged with an emergency ID.',
      visual: (
        <div className="poster-photo-frame bg-paper p-3">
          <CitizenScene />
        </div>
      ),
    },
    {
      num: '03',
      title: 'Coordinator verifies & triages queue',
      role: 'Coordinator',
      status: 'UNDER_REVIEW',
      point: 'Duty desk confirms priority, notes 112 need and opens matching.',
      visual: mediaMap['command-operations-desk'] ? (
        <MediaFrame
          item={mediaMap['command-operations-desk']}
          ratio="16/9"
          sticker="Dispatch Desk"
          overlayCaption
        />
      ) : null,
    },
    {
      num: '04',
      title: 'Nearby vetted volunteers accept',
      role: 'Volunteer',
      status: 'ACCEPTED',
      point: 'Qualified responders accept task, unlocking exact street directions.',
      visual: mediaMap['rescue-raft-street'] ? (
        <MediaFrame
          item={mediaMap['rescue-raft-street']}
          ratio="16/9"
          sticker="Responder Dispatch"
          overlayCaption
        />
      ) : null,
    },
    {
      num: '05',
      title: 'Field team reaches & assists',
      role: 'Volunteer',
      status: 'IN_PROGRESS',
      point: 'Live status steps update citizen view while overdue cases escalate.',
      visual: mediaMap['relief-supplies-pickup'] ? (
        <MediaFrame
          item={mediaMap['relief-supplies-pickup']}
          ratio="16/9"
          sticker="Relief"
          overlayCaption
        />
      ) : null,
    },
    {
      num: '06',
      title: 'Incident verified & closed safely',
      role: 'Coordinator',
      status: 'RESOLVED',
      point: 'Delivery or evacuation completes and record moves to history.',
      visual: mediaMap['flood-boat-relief'] ? (
        <MediaFrame
          item={mediaMap['flood-boat-relief']}
          ratio="16/9"
          sticker="Recovery"
          overlayCaption
        />
      ) : null,
    },
  ];

  const doesList = [
    t('howPage.does1'),
    t('howPage.does2'),
    t('howPage.does3'),
    t('howPage.does4'),
    t('howPage.does5'),
  ];

  const doesNotList = [
    t('howPage.doesNot1'),
    t('howPage.doesNot2'),
    t('howPage.doesNot3'),
  ];

  return (
    <PublicLayout
      breadcrumbs={[
        { label: t('nav.home'), to: '/' },
        { label: t('nav.howItWorks') },
      ]}
    >
      {/* 1. Hero header */}
      <section className="dotted-paper-bg border-b-2 border-ink-900 py-8 md:py-10">
        <div className="mx-auto flex max-w-site flex-col gap-5 px-4 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-8">
          <div className="hero-enter max-w-2xl space-y-3">
            <span className="sticker-tag bg-sun-tint text-sun-text">
              6-Stage Dispatch Lifecycle
            </span>
            <h1 className="font-heading text-40 font-extrabold leading-tight text-ink-900 md:text-56">
              {t('howPage.titlePrefix')}{' '}
              <span className="text-gradient-sea">{t('howPage.titleGrad')}</span>
            </h1>
            <p className="text-18 font-medium text-ink-700">{t('howPage.sub')}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/citizen/report"
              className="poster-press inline-flex min-h-[52px] items-center gap-2 rounded-control border-2 border-ink-900 bg-rescue-red px-6 py-3 text-16 font-bold text-white shadow-hard no-underline hover:bg-rescue-red-hover"
            >
              <span>{t('landing.heroCta')}</span>
              <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
            </Link>
            <Link
              to="/disasters"
              className="poster-press inline-flex min-h-[52px] items-center rounded-control border-2 border-ink-900 bg-white px-5 py-3 text-16 font-bold text-ink-900 shadow-hard no-underline hover:bg-sand"
            >
              {t('nav.disasters')}
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Interactive 3D Animated Operating Workflow Diagram */}
      <section className="dotted-navy-bg border-b-2 border-ink-900 py-10 text-white md:py-12">
        <div className="mx-auto max-w-site px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-mono text-14 font-semibold uppercase tracking-wider text-teal-tint">
                Interactive 3D Operating Architecture
              </p>
              <h2 className="mt-1 font-heading text-28 font-extrabold md:text-40">
                <span className="text-gradient-fire-on-dark">End-to-end 3D dispatch pipeline</span>
              </h2>
            </div>
            <p className="text-14 font-medium text-paper">
              Click any 3D block to inspect role ownership and live status.
            </p>
          </div>

          <Workflow3DDiagram />
        </div>
      </section>

      {/* 3. Visual Six-Stage Storyboard */}
      <section className="border-b-2 border-ink-900 bg-white py-10 md:py-12">
        <div className="mx-auto max-w-site px-4 sm:px-6 lg:px-8">
          <div className="mb-8 max-w-2xl">
            <p className="font-mono text-14 font-semibold uppercase tracking-wider text-teal-text">
              Field Walk-Through
            </p>
            <h2 className="mt-1 font-heading text-28 font-extrabold text-ink-900 md:text-40">
              What happens at each checkpoint
            </h2>
          </div>

          <ol className="space-y-8 border-l-4 border-ink-900 pl-5 sm:pl-8">
            {storyboard.map((stage, idx) => (
              <li
                key={stage.num}
                className="relative grid grid-cols-1 items-center gap-6 lg:grid-cols-12"
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-[31px] top-2 inline-flex h-6 w-6 items-center justify-center rounded-pill border-2 border-ink-900 bg-sun sm:-left-[43px]"
                />
                <div className={`space-y-2 lg:col-span-6 ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-heading text-28 font-extrabold text-gradient-fire tabular-nums">
                      {stage.num}
                    </span>
                    <span className="sticker-tag bg-sand text-ink-900">{stage.role}</span>
                    <span className="sticker-tag bg-teal-tint text-teal-text font-mono">
                      {stage.status}
                    </span>
                  </div>
                  <h3 className="font-heading text-22 font-extrabold text-ink-900">
                    {stage.title}
                  </h3>
                  <p className="text-16 font-medium text-ink-700">{stage.point}</p>
                </div>

                <div className={`lg:col-span-6 ${idx % 2 === 1 ? 'lg:order-1' : ''}`}>
                  {stage.visual}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 4. Interactive Flow Diagram + Model Diagram */}
      <section className="border-b-2 border-ink-900 bg-paper py-10 md:py-12">
        <div className="mx-auto max-w-site space-y-10 px-4 sm:px-6 lg:px-8">
          <FlowDiagram />
          <ModelDiagram />
        </div>
      </section>

      {/* 5. Open Split Comparison (Does / Does not) + 9 Stage Stickers */}
      <section className="bg-mist py-10 md:py-12">
        <div className="mx-auto max-w-site space-y-10 px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <div className="poster-card bg-white p-6">
              <h2 className="font-heading text-22 font-extrabold text-ink-900">
                {t('howPage.doesTitle')}
              </h2>
              <ul className="mt-4 divide-y divide-ink-200">
                {doesList.map((item) => (
                  <li key={item} className="flex items-start gap-3 py-3 text-16 font-semibold text-ink-900">
                    <CheckCircle2 size={20} strokeWidth={2} className="mt-0.5 shrink-0 text-leaf-text" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="poster-card bg-white p-6">
              <h2 className="font-heading text-22 font-extrabold text-ink-900">
                {t('howPage.doesNotTitle')}
              </h2>
              <ul className="mt-4 divide-y divide-ink-200">
                {doesNotList.map((item) => (
                  <li key={item} className="flex items-start gap-3 py-3 text-16 font-semibold text-ink-900">
                    <XCircle size={20} strokeWidth={2} className="mt-0.5 shrink-0 text-rescue-red-text" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4">
                <EmergencyCallPill />
              </div>
            </div>
          </div>

          <div>
            <h2 className="mb-4 font-heading text-22 font-extrabold text-ink-900">
              {t('budget.sectionHeading.stages')}
            </h2>
            <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {EMERGENCY_STATUSES.map((st, idx) => {
                const IconComp = STATUS_ICONS[st.code];
                const tone = STATUS_TONES[st.code] || 'bg-white text-ink-900 border-ink-200';
                return (
                  <li
                    key={st.code}
                    className="flex items-center gap-3 rounded-control border-2 border-ink-900 bg-white px-4 py-3 shadow-hard"
                  >
                    <span className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-pill border ${tone}`}>
                      {IconComp && <IconComp size={16} strokeWidth={2} aria-hidden="true" />}
                    </span>
                    <div className="min-w-0">
                      <span className="font-mono text-14 font-bold text-ink-500">
                        {String(idx + 1).padStart(2, '0')} &middot; {st.code}
                      </span>
                      <p className="text-16 font-bold text-ink-900">
                        {t(`status.${st.code}`, st.label)}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
export default HowItWorks;
