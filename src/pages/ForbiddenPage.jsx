import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getHomeRouteForUser } from '../utils/permissions';

export function ForbiddenPage() {
  const { user } = useAuth();
  const homePath = getHomeRouteForUser(user);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded border border-border border-l-4 border-l-signal-critical bg-surface p-6">
        <p className="font-mono text-14 font-semibold uppercase tracking-wide text-signal-critical-text">
          HTTP 403 | Access restricted
        </p>
        <h1 className="mt-1 text-28 font-bold text-ink-900">
          You do not have access to this page
        </h1>
        <p className="mt-2 text-16 text-text-secondary">
          Your current account role does not permit viewing this section. Use your assigned portal below.
        </p>
        <div className="mt-5">
          <Link
            to={homePath}
            className="inline-flex min-h-[44px] items-center rounded bg-ink-900 px-4 py-2 text-16 font-medium text-white hover:bg-ink-700"
          >
            Return to your dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
