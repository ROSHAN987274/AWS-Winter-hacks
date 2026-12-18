import { ROLES } from '../../utils/constants';
import { PublicLayout } from './PublicLayout';
import { CitizenLayout } from './CitizenLayout';
import { VolunteerLayout } from './VolunteerLayout';
import { CoordinatorLayout } from './CoordinatorLayout';
import { AdminLayout } from './AdminLayout';

const LAYOUT_BY_ROLE = {
  [ROLES.CITIZEN]: CitizenLayout,
  [ROLES.VOLUNTEER]: VolunteerLayout,
  [ROLES.COORDINATOR]: CoordinatorLayout,
  [ROLES.ADMIN]: AdminLayout,
};

export function RoleShell({ user, breadcrumbs = [], children }) {
  const ShellComponent = (user && LAYOUT_BY_ROLE[user.role]) || PublicLayout;
  return <ShellComponent breadcrumbs={breadcrumbs}>{children}</ShellComponent>;
}
