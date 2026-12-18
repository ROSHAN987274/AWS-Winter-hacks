import { PortalShell } from './PortalShell';

export function AdminLayout({ breadcrumbs = [], children }) {
  return (
    <PortalShell
      portalTag="ADMINISTRATION"
      portalSubtitle="Platform Governance"
      homePath="/admin/dashboard"
      breadcrumbs={breadcrumbs}
    >
      {children}
    </PortalShell>
  );
}
