import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ChevronRight, Menu, X } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useTranslation } from '../../hooks/useTranslation';
import { can, getNavForUser } from '../../utils/permissions';
import { NotificationBell } from '../common/NotificationBell';
import { UtilityStrip } from './UtilityStrip';
import { Footer } from './Footer';

export function PortalShell({
  portalTag,
  portalSubtitle,
  homePath,
  sidebarAction = null,
  breadcrumbs = [],
  children,
}) {
  const { user, signOut } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = getNavForUser(user);
  const translatedTag = t(`portal.${portalTag}`, portalTag);
  const translatedSub = t(`portalSub.${portalSubtitle}`, portalSubtitle);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className="flex min-h-screen flex-col bg-paper text-text-primary">
      <a href="#main-content" className="skip-link">
        {t('nav.skip')}
      </a>

      <header className="w-full border-b border-ink-700 bg-ink-900 text-white">
        <UtilityStrip />

        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:gap-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-expanded={sidebarOpen}
              aria-label={sidebarOpen ? 'Close portal menu' : 'Open portal menu'}
              className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded border border-ink-700 text-white hover:bg-ink-700 lg:hidden"
            >
              {sidebarOpen ? (
                <X size={20} strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <Menu size={20} strokeWidth={1.5} aria-hidden="true" />
              )}
            </button>

            <Link to={homePath} className="flex min-w-0 items-center gap-2.5 text-white no-underline">
              <img
                src={`${import.meta.env.BASE_URL}logo.svg`}
                alt="ResQLink mark"
                width={32}
                height={32}
                className="h-8 w-8 shrink-0 rounded-control"
              />
              <span className="flex flex-col leading-none">
                <span className="font-heading text-18 font-extrabold tracking-tight text-white">
                  ResQLink
                </span>
                <span className="hidden text-14 text-paper md:inline">
                  {translatedSub}
                </span>
              </span>
            </Link>

            <span className="hidden shrink-0 rounded-pill border border-ink-700 bg-ink-800 px-3 py-1 font-mono text-14 font-semibold uppercase tracking-wide text-white sm:inline-block">
              {translatedTag}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {can(user, 'notification:read_own') && <NotificationBell />}
            {user && (
              <span className="hidden text-14 text-paper-200 md:inline">
                {user.fullName}
              </span>
            )}
            <button
              type="button"
              onClick={handleSignOut}
              className="min-h-[40px] whitespace-nowrap rounded border border-ink-700 px-3 py-1.5 text-14 font-medium text-paper-200 hover:bg-ink-700 hover:text-white"
            >
              {t('nav.signOut')}
            </button>
          </div>
        </div>

        {/* Mobile role context strip inside header so 360px never clips */}
        <div className="flex items-center justify-between gap-2 border-t border-ink-700 bg-ink-800 px-4 py-1.5 sm:hidden">
          <span className="font-mono text-14 font-semibold uppercase tracking-wide text-white">
            {translatedTag}
          </span>
          {user && (
            <span className="truncate text-14 text-paper-200">{user.fullName}</span>
          )}
        </div>
      </header>

      {breadcrumbs.length > 0 && (
        <nav
          aria-label="Breadcrumb"
          className="border-b border-border bg-surface-muted"
        >
          <ol className="mx-auto flex max-w-7xl flex-wrap items-center gap-1.5 px-4 py-2 text-14 sm:px-6 lg:px-8">
            {breadcrumbs.map((crumb, index) => {
              const isLast = index === breadcrumbs.length - 1;
              return (
                <li key={`${crumb.label}-${index}`} className="flex items-center gap-1.5">
                  {index > 0 && (
                    <ChevronRight
                      size={14}
                      strokeWidth={1.5}
                      className="text-text-muted"
                      aria-hidden="true"
                    />
                  )}
                  {isLast || !crumb.to ? (
                    <span
                      aria-current={isLast ? 'page' : undefined}
                      className={isLast ? 'font-medium text-ink-900' : 'text-text-secondary'}
                    >
                      {crumb.label}
                    </span>
                  ) : (
                    <Link
                      to={crumb.to}
                      className="text-text-secondary underline hover:text-ink-900"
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

      <div className="flex flex-1 flex-col lg:flex-row">
        <aside
          aria-label={`${portalTag} navigation`}
          className={[
            'w-full shrink-0 border-b border-border bg-surface lg:block lg:w-60 lg:border-b-0 lg:border-r',
            sidebarOpen ? 'block' : 'hidden',
          ].join(' ')}
        >
          <div className="border-b border-border px-4 py-3.5">
            <p className="font-mono text-14 font-semibold uppercase tracking-wide text-text-secondary">
              {translatedTag}
            </p>
            {user && (
              <>
                <p className="mt-1 text-16 font-semibold text-ink-900">
                  {user.fullName}
                </p>
                {user.locality && (
                  <p className="text-14 text-text-secondary">{user.locality}</p>
                )}
              </>
            )}
          </div>

          <nav aria-label="Role navigation" className="p-2">
            <ul className="space-y-1">
              {navItems.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      [
                        'block min-h-[44px] rounded px-3 py-2.5 text-16 transition-colors duration-100',
                        isActive
                          ? 'border-l-4 border-ink-900 bg-paper-200 font-semibold text-ink-900'
                          : 'text-text-primary hover:bg-paper',
                      ].join(' ')
                    }
                  >
                    {t(`navItem.${item.label}`, item.label)}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          {sidebarAction}
        </aside>

        <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
      </div>

      <Footer />
    </div>
  );
}
