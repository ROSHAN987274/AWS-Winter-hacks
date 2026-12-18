import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import {
  getLoginPathForRoute,
  hasAnyRole,
  isPendingAccount,
  isSuspendedAccount,
} from '../../utils/permissions';
import { Loader } from '../common/Loader';
import { PublicLayout } from './PublicLayout';
import { RoleShell } from './RoleShell';
import { ForbiddenPage } from '../../pages/ForbiddenPage';
import { AccountStatusPage } from '../../pages/AccountStatusPage';

export function ProtectedRoute({ allowedRoles, children }) {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <PublicLayout>
        <div className="mx-auto max-w-3xl px-4 py-10">
          <Loader label="Checking session..." />
        </div>
      </PublicLayout>
    );
  }

  if (!isAuthenticated) {
    const loginPath = getLoginPathForRoute(location.pathname);
    const next = encodeURIComponent(`${location.pathname}${location.search}`);
    return <Navigate to={`${loginPath}?next=${next}`} replace />;
  }

  if (isPendingAccount(user) || isSuspendedAccount(user)) {
    return <AccountStatusPage />;
  }

  if (allowedRoles && !hasAnyRole(user, allowedRoles)) {
    return (
      <RoleShell
        user={user}
        breadcrumbs={[{ label: 'Access restricted' }]}
      >
        <ForbiddenPage />
      </RoleShell>
    );
  }

  return children;
}
