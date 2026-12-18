import { Link } from 'react-router-dom';
import { ArrowRight, BellRing, ClipboardList, Lock, Mail, PackageCheck } from 'lucide-react';
import { CoordinatorScene } from '../../assets/illustrations';
import { DISASTER_MEDIA } from '../../assets/mediaConfig';
import { MediaFrame } from '../../components/media/MediaFrame';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { useTranslation } from '../../hooks/useTranslation';

export function Organisations() {
  const { t } = useTranslation();
  const commandPhoto = DISASTER_MEDIA.find((m) => m.id === 'command-operations-desk');

  const deskCapabilities = [
    {
      num: '01',
      title: 'Triage intake queues',
      summary: 'Review locality urgency and assign priority tags cleanly.',
      Icon: ClipboardList,
    },
    {
      num: '02',
      title: 'Dispatch vetted teams',
      summary: 'Match verified nearby volunteers and monitor task acceptance.',
      Icon: BellRing,
    },
    {
      num: '03',
      title: 'Escalate & allocate stock',
      summary: 'Flag overdue incidents and route water, food or shelter kits.',
      Icon: PackageCheck,
    },
  ];

  return (
    <PublicLayout
      breadcrumbs={[
        { label: t('nav.home'), to: '/' },
        { label: t('nav.organisations') },
      ]}
    >
      {/* 1. Warm Dotted Paper Hero (Unified with all public pages) */}
      <section className="dotted-paper-bg border-b-2 border-ink-900 py-8 md:py-12">
        <div className="mx-auto grid max-w-site grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="hero-enter space-y-4 lg:col-span-6">
            <span className="sticker-tag bg-amber-tint text-amber-text">
              Relief NGOs & Dispatch Desks
            </span>
            <h1 className="font-heading text-40 font-extrabold leading-tight text-ink-900 md:text-56">
              {t('orgsPage.titlePrefix')}{' '}
              <span className="text-gradient-sea">{t('orgsPage.titleGrad')}</span>
            </h1>
            <p className="text-18 font-medium text-ink-700">{t('orgsPage.sub')}</p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/staff/login"
                className="poster-press inline-flex min-h-[56px] items-center gap-2 rounded-control border-2 border-ink-900 bg-ink-900 px-7 py-3.5 text-18 font-bold text-white shadow-hard no-underline hover:bg-ink-800"
              >
                <span>{t('landing.pathTeamCta')}</span>
                <ArrowRight size={20} strokeWidth={2} aria-hidden="true" />
              </Link>
              <a
                href="mailto:desk@resqlink.in?subject=ResQLink%20NGO%20Onboarding"
                className="poster-press inline-flex min-h-[56px] items-center gap-2 rounded-control border-2 border-ink-900 bg-white px-5 py-3.5 text-16 font-bold text-ink-900 shadow-hard no-underline hover:bg-sand"
              >
                <Mail size={18} strokeWidth={2} aria-hidden="true" />
                <span>{t('landing.pathTeamContact')}</span>
              </a>
            </div>
          </div>

          <div className="hero-enter-delay space-y-4 lg:col-span-6">
            {commandPhoto && (
              <MediaFrame
                item={commandPhoto}
                ratio="16/9"
                sticker="Operations Desk"
                overlayCaption
                eager
              />
            )}
          </div>
        </div>
      </section>

      {/* 2. Staff Invite Policy Notice + Capabilities + Coordinator Scene */}
      <section className="bg-white py-10 md:py-12">
        <div className="mx-auto max-w-site space-y-8 px-4 sm:px-6 lg:px-8">
          <div className="poster-card flex flex-wrap items-center gap-4 bg-amber-tint p-5">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-control border-2 border-ink-900 bg-white text-amber-text">
              <Lock size={20} strokeWidth={2} aria-hidden="true" />
            </span>
            <p className="text-16 font-bold text-ink-900">
              {t('orgsPage.inviteNote')}
            </p>
          </div>

          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-8">
              {deskCapabilities.map((cap) => {
                const IconComp = cap.Icon;
                return (
                  <div key={cap.num} className="poster-card bg-paper p-5">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-control border-2 border-ink-900 bg-white text-ink-900">
                        <IconComp size={18} strokeWidth={2} aria-hidden="true" />
                      </span>
                      <span className="font-mono text-14 font-bold text-ink-500">{cap.num}</span>
                    </div>
                    <h2 className="mt-4 font-heading text-18 font-extrabold text-ink-900">
                      {cap.title}
                    </h2>
                    <p className="mt-1 text-14 font-medium text-ink-700">{cap.summary}</p>
                  </div>
                );
              })}
            </div>

            <div className="poster-photo-frame bg-paper p-3 lg:col-span-4">
              <CoordinatorScene />
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
export default Organisations;
