import { Link } from 'react-router-dom';
import { Phone } from 'lucide-react';
import { useHelplineCall } from '../../context/HelplineContext';
import { useAuth } from '../../hooks/useAuth';
import { useTranslation } from '../../hooks/useTranslation';
import { HELPLINES } from '../../utils/constants';
import { can } from '../../utils/permissions';

export function PortalFooter() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const { requestCall } = useHelplineCall();

  const canContactSupport = can(user, 'support:contact');

  return (
    <footer className="border-t border-ink-800 bg-ink-900 text-paper">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 pr-16 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8 lg:pr-20">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-14">
          <span className="font-heading font-bold text-white">ResQLink</span>
          <span className="text-paper">{t('footer.independent')}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-14">
          <div className="flex flex-wrap items-center gap-1.5">
            {HELPLINES.map((line) => (
              <button
                key={line.number}
                type="button"
                onClick={() => requestCall(line.number)}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-pill border border-ink-700 bg-ink-800 px-3 py-1 font-mono text-14 font-semibold text-white hover:bg-ink-700"
              >
                <Phone size={13} strokeWidth={1.75} className="text-teal-tint" aria-hidden="true" />
                <span className="tabular-nums">{line.number}</span>
              </button>
            ))}
          </div>

          {canContactSupport && (
            <Link
              to="/citizen/support"
              className="inline-flex min-h-[36px] items-center rounded-control border border-ink-700 px-3 py-1 text-14 font-medium text-paper hover:bg-ink-800 hover:text-white"
            >
              {t('navItem.Support', 'Support')}
            </Link>
          )}

          <span className="font-semibold text-white">{t('footer.call112')}</span>
        </div>
      </div>
    </footer>
  );
}

export { PortalFooter as Footer };
