import { useEffect, useState } from 'react';
import { VolunteerLayout } from '../../components/layout/VolunteerLayout';
import { ErrorBanner } from '../../components/common/ErrorBanner';
import { Loader } from '../../components/common/Loader';
import { useAuth } from '../../hooks/useAuth';
import { assignmentService } from '../../services/assignmentService';
import { can } from '../../utils/permissions';

export function VolunteerPlaceholder({ sectionTitle = 'Volunteer assignments' }) {
  const { user, isMockMode } = useAuth();
  const [count, setCount] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    if (!can(user, 'assignment:respond')) return undefined;
    assignmentService
      .listMine(user)
      .then((list) => {
        if (active) setCount(Array.isArray(list) ? list.length : 0);
      })
      .catch((err) => {
        if (active) setError(err?.message || 'Could not load volunteer service status.');
      });
    return () => {
      active = false;
    };
  }, [user]);

  return (
    <VolunteerLayout
      breadcrumbs={[
        { label: 'Volunteer portal', to: '/volunteer/dashboard' },
        { label: sectionTitle },
      ]}
    >
      <div className="mx-auto max-w-5xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
        <div>
          <h1 className="text-28 font-bold text-ink-900">{sectionTitle}</h1>
          <p className="mt-1 text-16 text-text-secondary">
            Signed in as {user?.fullName || 'Volunteer'}
            {isMockMode ? ' | Sample data (mock mode)' : ''}
          </p>
        </div>

        {error && <ErrorBanner title="Service notice" message={error} />}

        <div className="rounded border border-border bg-surface p-5">
          <p className="font-mono text-14 font-semibold uppercase tracking-wide text-text-secondary">
            Integration point | Owned by Hector
          </p>
          <p className="mt-2 text-16 text-text-primary">
            Volunteer assignment acceptance, availability toggles, skill onboarding and task status updates integrate inside VolunteerLayout using shared tokens and assignmentService.
          </p>
          <div className="mt-4 border-t border-border pt-3 text-14">
            {count === null ? (
              <Loader inline label="Checking assignmentService connection..." />
            ) : (
              <p className="font-mono text-ink-900 tabular-nums">
                Service check OK | Assigned tasks visible to account: {count}
              </p>
            )}
          </div>
        </div>
      </div>
    </VolunteerLayout>
  );
}
