import { Link } from 'react-router-dom';
import { ArrowRight, Flame, Mail, Phone, PhoneCall, Truck } from 'lucide-react';
import { useHelplineCall } from '../../context/HelplineContext';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { useTranslation } from '../../hooks/useTranslation';
import { HELPLINES } from '../../utils/constants';

const LINE_ICONS = {
  '112': PhoneCall,
  '108': Truck,
  '101': Flame,
};

export function About() {
  const { t } = useTranslation();
  const { requestCall } = useHelplineCall();

  return (
    <PublicLayout
      breadcrumbs={[
        { label: t('nav.home'), to: '/' },
        { label: t('nav.about') },
      ]}
    >
      <section className="dotted-paper-bg border-b-2 border-ink-900 py-10 md:py-12">
        <div className="mx-auto max-w-site space-y-8 px-4 sm:px-6 lg:px-8">
          <div className="hero-enter max-w-2xl space-y-3">
            <h1 className="font-heading text-40 font-extrabold leading-tight text-ink-900 md:text-56">
              {t('aboutPage.titlePrefix')}{' '}
              <span className="text-gradient-fire">{t('aboutPage.titleGrad')}</span>
            </h1>
            <p className="text-18 font-medium text-ink-700">{t('aboutPage.sub')}</p>
          </div>

          <div className="poster-card bg-white p-6">
            <p className="text-18 font-bold text-ink-900">{t('footer.independent')}</p>
            <p className="mt-2 text-16 font-medium text-ink-700">{t('footer.coverage')}</p>
          </div>

          <div>
            <h2 className="mb-4 font-heading text-22 font-extrabold text-ink-900">
              {t('footer.helplinesTitle')} (Tap to call)
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {HELPLINES.map((line) => {
                const IconComp = LINE_ICONS[line.number] || Phone;
                return (
                  <button
                    key={line.number}
                    type="button"
                    onClick={() => requestCall(line.number)}
                    className="poster-card poster-press flex min-h-[76px] cursor-pointer items-center justify-between gap-4 bg-white p-5 text-left hover:bg-rescue-red-tint"
                  >
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-pill border-2 border-ink-900 bg-rescue-red text-white">
                        <IconComp size={20} strokeWidth={2} aria-hidden="true" />
                      </span>
                      <div>
                        <p className="font-mono text-22 font-extrabold text-ink-900 tabular-nums">
                          {line.number}
                        </p>
                        <p className="text-14 font-bold text-ink-700">
                          {t(`helpline.${line.number}`, line.label)}
                        </p>
                      </div>
                    </div>
                    <span className="sticker-tag bg-paper text-ink-900">Call</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="poster-card bg-sand p-5">
              <p className="font-mono text-14 font-bold text-ink-500">
                {t('footer.pilotEmailLabel')}
              </p>
              <a
                href="mailto:desk@resqlink.in"
                className="mt-2 inline-flex min-h-[44px] items-center gap-2 font-mono text-18 font-bold text-ink-900 underline"
              >
                <Mail size={18} strokeWidth={2} aria-hidden="true" />
                <span>desk@resqlink.in</span>
              </a>
            </div>

            <Link
              to="/credits"
              className="poster-card poster-press flex items-center justify-between gap-4 bg-white p-5 no-underline hover:bg-mist"
            >
              <div>
                <p className="font-heading text-22 font-extrabold text-ink-900">
                  {t('footer.creditsLink')}
                </p>
                <p className="mt-1 text-14 font-medium text-ink-700">
                  Source and licence details for all public media.
                </p>
              </div>
              <ArrowRight size={20} strokeWidth={2} className="shrink-0 text-ink-900" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
export default About;
