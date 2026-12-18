import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getHomeRouteForUser } from '../utils/permissions';

export function NotFoundPage() {
  const { user, isAuthenticated } = useAuth();
  const backPath = isAuthenticated ? getHomeRouteForUser(user) : '/';
  const backLabel = isAuthenticated ? 'Return to your dashboard' : 'Return to ResQLink home';

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded border border-border bg-surface p-6">
        <p className="font-mono text-14 font-semibold uppercase text-text-secondary">
          HTTP 404
        </p>
        <h1 className="mt-1 text-28 font-bold text-ink-900">Page not found</h1>
        <p className="mt-2 text-16 text-text-secondary">
          The address you opened does not match an available page in this section.
        </p>
        <div className="mt-5">
          <Link
            to={backPath}
            className="inline-flex min-h-[44px] items-center rounded bg-ink-900 px-4 py-2 text-16 font-medium text-white hover:bg-ink-700"
          >
            {backLabel}
          </Link>
        </div>
      </div>
    </div>
  );
}
