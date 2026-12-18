import { PortalShell } from './PortalShell';

export function CoordinatorLayout({ breadcrumbs = [], children }) {
  return (
    <PortalShell
      portalTag="COORDINATION DESK"
      portalSubtitle="Incident Dispatch Console"
      homePath="/coordinator/dashboard"
      breadcrumbs={breadcrumbs}
    >
      {children}
    </PortalShell>
  );
}
