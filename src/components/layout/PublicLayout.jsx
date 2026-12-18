import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';
import { UtilityStrip } from './UtilityStrip';
import { PublicNavbar } from './PublicNavbar';
import { PublicFooter } from './PublicFooter';

export function PublicLayout({
  children,
  breadcrumbs = [],
  containerClassName = 'max-w-site',
}) {
  const { t } = useTranslation();

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink-900">
      <a href="#main-content" className="skip-link">
        {t('nav.skip')}
      </a>

      <div className="w-full bg-ink-900 text-white">
        <UtilityStrip />
      </div>

      <PublicNavbar />

      {breadcrumbs.length > 0 && (
        <nav aria-label="Breadcrumb" className="border-b border-ink-200 bg-sand">
          <ol className={`mx-auto flex flex-wrap items-center gap-1.5 px-4 py-2.5 text-14 sm:px-6 lg:px-8 ${containerClassName}`}>
            {breadcrumbs.map((crumb, index) => {
              const isLast = index === breadcrumbs.length - 1;
              return (
                <li key={`${crumb.label}-${index}`} className="flex items-center gap-1.5">
                  {index > 0 && (
                    <ChevronRight
                      size={14}
                      strokeWidth={1.75}
                      className="text-ink-500"
                      aria-hidden="true"
                    />
                  )}
                  {isLast || !crumb.to ? (
                    <span
                      aria-current={isLast ? 'page' : undefined}
                      className={isLast ? 'font-semibold text-ink-900' : 'text-ink-700'}
                    >
                      {crumb.label}
                    </span>
                  ) : (
                    <Link
                      to={crumb.to}
                      className="text-ink-700 underline hover:text-ink-900"
                    >
                      {crumb.label}
                    </Link>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      )}

      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>

      <PublicFooter />
    </div>
  );
}
