import { Link } from 'react-router-dom';
import { Flame, Phone, Truck } from 'lucide-react';
import { useHelplineCall } from '../../context/HelplineContext';
import { useAuth } from '../../hooks/useAuth';
import { useTranslation } from '../../hooks/useTranslation';
import { HELPLINES, LANGUAGES } from '../../utils/constants';
import { PortalFooter } from './Footer';

const HELPLINE_ICONS = {
  '112': Phone,
  '108': Truck,
  '101': Flame,
};

export function PublicFooter() {
  const { isAuthenticated } = useAuth();
  const { t, language, setLanguage } = useTranslation();
  const { requestCall } = useHelplineCall();

  if (isAuthenticated) {
    return <PortalFooter />;
  }

  return (
    <footer className="border-t-2 border-ink-800 bg-ink-900 text-paper">
      <div className="mx-auto max-w-site px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="space-y-4 md:col-span-4">
            <div className="flex items-center gap-3">
              <img
                src={`${import.meta.env.BASE_URL}logo.svg`}
                alt="ResQLink mark"
                width={32}
                height={32}
                className="h-8 w-8 rounded-control border border-ink-700"
              />
              <p className="font-heading text-22 font-extrabold text-white">ResQLink</p>
            </div>
            <p className="text-14 leading-relaxed text-paper">{t('footer.coverage')}</p>
            <p className="rounded-control border border-ink-700 bg-ink-800 p-3.5 text-14 font-medium leading-relaxed text-white">
              {t('footer.independent')}
            </p>
            <div className="flex flex-wrap gap-2">
              {HELPLINES.map((line) => {
                const IconComponent = HELPLINE_ICONS[line.number] || Phone;
                return (
                  <button
                    key={line.number}
                    type="button"
                    onClick={() => requestCall(line.number)}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-pill border border-ink-700 bg-ink-800 px-3.5 py-2 text-14 font-semibold text-white hover:bg-ink-700"
                  >
                    <IconComponent size={15} strokeWidth={1.75} className="text-teal-tint" aria-hidden="true" />
                    <span className="font-mono tabular-nums">{line.number}</span>
                    <span className="text-paper">{t(`helpline.${line.number}`, line.label)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 md:col-span-3">
            <h2 className="font-mono text-14 font-semibold uppercase tracking-wider text-teal-tint">
              {t('footer.colResources')}
            </h2>
            <ul className="space-y-2.5 text-14">
              <li>
                <Link to="/disasters" className="text-paper hover:text-white">
                  {t('nav.disasters')}
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="text-paper hover:text-white">
                  {t('nav.howItWorks')}
                </Link>
              </li>
              <li>
                <Link to="/citizen/report" className="text-paper hover:text-white">
                  {t('footer.reportLink')}
                </Link>
              </li>
              <li>
                <Link to="/citizen/track" className="text-paper hover:text-white">
                  {t('footer.trackLink')}
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3 md:col-span-2">
            <h2 className="font-mono text-14 font-semibold uppercase tracking-wider text-teal-tint">
              {t('footer.colRoles')}
            </h2>
            <ul className="space-y-2.5 text-14">
              <li>
                <Link to="/citizens" className="text-paper hover:text-white">
                  {t('nav.citizens')}
                </Link>
              </li>
              <li>
                <Link to="/volunteers" className="text-paper hover:text-white">
                  {t('nav.volunteers')}
                </Link>
              </li>
              <li>
                <Link to="/organisations" className="text-paper hover:text-white">
                  {t('nav.organisations')}
                </Link>
              </li>
              <li>
                <Link to="/login" className="text-paper hover:text-white">
                  {t('nav.signIn')}
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3 md:col-span-3">
            <h2 className="font-mono text-14 font-semibold uppercase tracking-wider text-teal-tint">
              Credits &amp; desk
            </h2>
            <ul className="space-y-2.5 text-14">
              <li>
                <Link to="/credits" className="text-paper hover:text-white">
                  {t('footer.creditsLink')}
                </Link>
              </li>
              <li>
                <Link to="/staff/login" className="text-paper hover:text-white">
                  {t('footer.staffSignIn')}
                </Link>
              </li>
            </ul>

            <div className="pt-2">
              <label htmlFor="footer-language-select" className="mb-1.5 block text-14 font-semibold text-white">
                {t('utility.languageLabel')}
              </label>
              <select
                id="footer-language-select"
                aria-label="Footer display language"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="min-h-[44px] w-full rounded-control border border-ink-700 bg-ink-800 px-3 py-2 text-14 font-medium text-white"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.value} value={lang.value}>
                    {lang.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-ink-800 pt-6 text-14 text-paper">
          {import.meta.env.DEV ? (
            <p className="font-mono">ResQLink Dev Build | Local Mode</p>
          ) : (
            <p>ResQLink Volunteer Coordination</p>
          )}
          <p className="font-semibold text-white">{t('footer.call112')}</p>
        </div>
      </div>
    </footer>
  );
}
