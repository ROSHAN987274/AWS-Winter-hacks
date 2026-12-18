import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useTranslation } from '../../hooks/useTranslation';
import { can } from '../../utils/permissions';
import { PortalShell } from './PortalShell';

export function CitizenLayout({ breadcrumbs = [], children }) {
  const { user } = useAuth();
  const { t } = useTranslation();
  const canCreate = can(user, 'emergency:create');

  return (
    <PortalShell
      portalTag="CITIZEN PORTAL"
      portalSubtitle="Citizen Request Desk"
      homePath="/citizen/dashboard"
      breadcrumbs={breadcrumbs}
      sidebarAction={
        canCreate ? (
          <div className="border-t border-border px-3 py-3">
            <Link
              to="/citizen/report"
              className="flex min-h-[44px] w-full items-center justify-center rounded bg-signal-critical px-3 py-2 text-16 font-semibold text-white hover:bg-signal-critical-text"
            >
              {t('nav.reportEmergency')}
            </Link>
          </div>
        ) : null
      }
    >
      {children}
    </PortalShell>
  );
}
