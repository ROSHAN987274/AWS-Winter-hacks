import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useTranslation } from '../../hooks/useTranslation';
import { getHomeRouteForUser } from '../../utils/permissions';
import { Drawer } from '../common/Drawer';

export function PublicNavbar() {
  const { user, isAuthenticated, signOut } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const dashboardPath = getHomeRouteForUser(user);

  const handleSignOut = async () => {
    await signOut();
    setMobileMenuOpen(false);
    navigate('/');
  };

  const navLinks = [
    { to: '/disasters', label: t('nav.disasters') },
    { to: '/how-it-works', label: t('nav.howItWorks') },
    { to: '/citizens', label: t('nav.citizens') },
    { to: '/volunteers', label: t('nav.volunteers') },
    { to: '/organisations', label: t('nav.organisations') },
    { to: '/about', label: t('nav.about') },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b-2 border-ink-800 bg-ink-900 text-white shadow-soft">
        <div className="mx-auto flex max-w-site items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3 text-white no-underline">
            <img
              src={`${import.meta.env.BASE_URL}logo.svg`}
              alt="ResQLink mark"
              width={36}
              height={36}
              className="h-9 w-9 shrink-0 rounded-control border border-ink-700"
            />
            <span className="flex flex-col leading-none">
              <span className="font-heading text-22 font-extrabold tracking-tight text-white">
                ResQLink
              </span>
              <span className="hidden text-14 text-paper xl:inline">
                {t('nav.brandSub')}
              </span>
            </span>
          </Link>

          <nav aria-label="Public navigation" className="hidden items-center gap-2 lg:flex">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <Link
                  to={dashboardPath}
                  className="inline-flex min-h-[44px] items-center rounded-control border-2 border-teal bg-ink-800 px-4 py-2 text-14 font-semibold text-white no-underline hover:bg-ink-700"
                >
                  {t('nav.goToDashboard')}
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="min-h-[44px] rounded-control border border-ink-700 px-4 py-2 text-14 font-semibold text-paper hover:bg-ink-700 hover:text-white"
                >
                  {t('nav.signOut')}
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-1">
                  {navLinks.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={({ isActive }) =>
                        [
                          'min-h-[44px] inline-flex items-center rounded-control px-2.5 xl:px-3 py-2 text-14 font-semibold no-underline transition-colors whitespace-nowrap',
                          isActive
                            ? 'bg-teal text-white'
                            : 'text-paper hover:bg-ink-800 hover:text-white',
                        ].join(' ')
                      }
                    >
                      {item.label}
                    </NavLink>
                  ))}
                </div>

                <div className="flex items-center gap-2.5 border-l border-ink-700 pl-3">
                  <NavLink
                    to="/login"
                    className={({ isActive }) =>
                      [
                        'inline-flex min-h-[44px] items-center rounded-control border px-3.5 py-2 text-14 font-semibold no-underline',
                        isActive
                          ? 'border-white bg-ink-800 text-white'
                          : 'border-ink-700 text-white hover:bg-ink-800',
                      ].join(' ')
                    }
                  >
                    {t('nav.signIn')}
                  </NavLink>
                  <Link
                    to="/citizen/report"
                    className="inline-flex min-h-[48px] items-center rounded-control border-2 border-white bg-rescue-red px-4 py-2 text-16 font-bold text-white no-underline hover:bg-rescue-red-hover"
                  >
                    {t('nav.reportEmergency')}
                  </Link>
                </div>
              </>
            )}
          </nav>

          <div className="flex items-center gap-2 lg:hidden">
            {!isAuthenticated && (
              <Link
                to="/citizen/report"
                className="inline-flex min-h-[44px] items-center rounded-control border-2 border-white bg-rescue-red px-3.5 py-2 text-14 font-bold text-white no-underline hover:bg-rescue-red-hover"
              >
                {t('nav.reportShort')}
              </Link>
            )}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-expanded={mobileMenuOpen}
              aria-label="Open navigation menu"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-control border border-ink-700 text-white hover:bg-ink-800"
            >
              <Menu size={20} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <Drawer
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        title="ResQLink"
      >
        <nav aria-label="Mobile public navigation">
          <ul className="space-y-2 text-16">
            {isAuthenticated ? (
              <>
                <li>
                  <Link
                    to={dashboardPath}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-[48px] items-center rounded-control bg-ink-900 px-4 py-2.5 font-semibold text-white no-underline"
                  >
                    {t('nav.goToDashboard')}
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="flex min-h-[48px] w-full items-center rounded-control border border-ink-200 px-4 py-2.5 text-left font-semibold text-ink-900 hover:bg-sand"
                  >
                    {t('nav.signOut')}
                  </button>
                </li>
              </>
            ) : (
              <>
                {navLinks.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      onClick={() => setMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        [
                          'flex min-h-[44px] items-center rounded-control px-3 py-2 font-semibold no-underline',
                          isActive ? 'bg-ink-900 text-white' : 'text-ink-900 hover:bg-sand',
                        ].join(' ')
                      }
                    >
                      {item.label}
                    </NavLink>
                  </li>
                ))}
                <li className="border-t border-ink-200 pt-3">
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-[48px] items-center justify-center rounded-control border-2 border-ink-900 px-4 py-2.5 font-semibold text-ink-900 no-underline hover:bg-sand"
                  >
                    {t('nav.signIn')}
                  </Link>
                </li>
                <li>
                  <Link
                    to="/citizen/report"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-[52px] items-center justify-center rounded-control bg-rescue-red px-4 py-3 font-bold text-white no-underline hover:bg-rescue-red-hover"
                  >
                    {t('nav.reportEmergency')}
                  </Link>
                </li>
              </>
            )}
          </ul>
        </nav>
      </Drawer>
    </>
  );
}
