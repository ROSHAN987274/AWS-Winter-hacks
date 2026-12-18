import { PortalShell } from './PortalShell';

export function VolunteerLayout({ breadcrumbs = [], children }) {
  return (
    <PortalShell
      portalTag="VOLUNTEER PORTAL"
      portalSubtitle="Responder Operations"
      homePath="/volunteer/dashboard"
      breadcrumbs={breadcrumbs}
    >
      {children}
    </PortalShell>
  );
}
