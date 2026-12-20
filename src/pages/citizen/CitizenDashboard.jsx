import { Link } from 'react-router-dom';
import { CitizenLayout } from '../../components/layout/CitizenLayout';
import { EmergencyCallPill } from '../../components/common/EmergencyCallPill';
import { EmergencyCard } from '../../components/emergency/EmergencyCard';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorBanner } from '../../components/common/ErrorBanner';
import { Loader } from '../../components/common/Loader';
import { PriorityTag } from '../../components/common/PriorityTag';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useAuth } from '../../hooks/useAuth';
import { useEmergency } from '../../hooks/useEmergency';
import { useTranslation } from '../../hooks/useTranslation';
import { CATEGORY_MAP, HELPLINES, PRIORITY_MAP } from '../../utils/constants';
import { formatDateTime, formatPhoneDisplay, formatTimeShort } from '../../utils/formatters';
import { can } from '../../utils/permissions';

export function CitizenDashboard() {
  const { user, isMockMode } = useAuth();
  const { t } = useTranslation();
  const { data, error, loading, lastCheckedAt, refetch } = useEmergency();

  const canCreate = can(user, 'emergency:create');
  const emergencies = Array.isArray(data) ? data : [];
  const activeRequests = emergencies.filter((item) => item.status !== 'RESOLVED');
  const resolvedRequests = emergencies.filter((item) => item.status === 'RESOLVED');

  return (
    <CitizenLayout
      breadcrumbs={[
        { label: 'Citizen portal', to: '/citizen/dashboard' },
        { label: 'Dashboard' },
      ]}
    >
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* Header row */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-28 font-bold text-ink-900">{t('citizenDash.title')}</h1>
              {isMockMode && (
                <span className="rounded-xs border border-border bg-paper-200 px-2 py-0.5 font-mono text-14 text-text-secondary">
                  {t('citizenDash.sampleBadge')}
                </span>
              )}
            </div>
            <p className="text-16 text-text-secondary">
              {t('citizenDash.signedInAs')} <span className="font-medium text-text-primary">{user?.fullName || 'Citizen'}</span>
              {' | '}
              {t('citizenDash.location')} <span className="font-medium text-text-primary">{user?.locality || 'Chennai'}</span>
            </p>
          </div>

          {canCreate && (
            <div className="space-y-1">
              <Link
                to="/citizen/report"
                className="inline-flex min-h-[44px] items-center justify-center rounded bg-signal-critical px-5 py-2.5 text-16 font-semibold text-white hover:bg-signal-critical-text"
              >
                {t('nav.reportEmergency')}
              </Link>
              <p className="text-14 text-text-secondary">
                {t('footer.call112')}
              </p>
            </div>
          )}
        </div>

        {/* Compact ruled request count summary row (no KPI tiles) */}
        <dl
          aria-label="Request counts"
          className="grid grid-cols-3 divide-x divide-border rounded border border-border bg-surface"
        >
          <div className="px-4 py-3">
            <dt className="font-mono text-14 uppercase text-text-secondary">{t('citizenDash.total')}</dt>
            <dd className="mt-0.5 font-mono text-22 font-bold text-ink-900 tabular-nums">
              {emergencies.length}
            </dd>
          </div>
          <div className="px-4 py-3">
            <dt className="font-mono text-14 uppercase text-text-secondary">{t('citizenDash.active')}</dt>
            <dd className="mt-0.5 font-mono text-22 font-bold text-ink-900 tabular-nums">
              {activeRequests.length}
            </dd>
          </div>
          <div className="px-4 py-3">
            <dt className="font-mono text-14 uppercase text-text-secondary">{t('citizenDash.resolved')}</dt>
            <dd className="mt-0.5 font-mono text-22 font-bold text-signal-normal-text tabular-nums">
              {resolvedRequests.length}
            </dd>
          </div>
        </dl>

        {error && (
          <ErrorBanner
            title="Could not load your requests"
            message={error.message || 'Check your connection and try refreshing.'}
          />
        )}

        {/* Active emergency requests */}
        <section aria-labelledby="active-requests-heading" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2">
            <h2
              id="active-requests-heading"
              className="font-mono text-18 font-semibold text-ink-900"
            >
              {t('citizenDash.sec01')}
            </h2>
            <div className="flex flex-wrap items-center gap-3">
              {lastCheckedAt && (
                <span className="font-mono text-14 text-text-secondary tabular-nums">
                  Last checked: {formatTimeShort(lastCheckedAt)}
                </span>
              )}
              <button
                type="button"
                onClick={refetch}
                disabled={loading}
                className="min-h-[36px] rounded border border-border-input bg-surface px-3 py-1 text-14 font-medium text-ink-900 hover:bg-paper-200 disabled:opacity-60"
              >
                {loading ? 'Refreshing...' : t('citizenDash.refresh')}
              </button>
            </div>
          </div>

          {loading && emergencies.length === 0 ? (
            <Loader label="Loading your emergency requests..." />
          ) : activeRequests.length === 0 ? (
            <EmptyState
              title={t('citizenDash.emptyTitle')}
              description={t('citizenDash.emptyDesc')}
              action={
                canCreate ? (
                  <Link
                    to="/citizen/report"
                    className="inline-flex min-h-[44px] items-center rounded bg-signal-critical px-4 py-2 text-16 font-semibold text-white hover:bg-signal-critical-text"
                  >
                    {t('nav.reportEmergency')}
                  </Link>
                ) : null
              }
            />
          ) : (
            <>
              {/* Desktop ruled table (lg+ where main pane fits all 7 columns cleanly) */}
              <div className="hidden overflow-x-auto rounded border border-border bg-surface lg:block">
                <table className="w-full border-collapse text-left text-14">
                  <thead>
                    <tr className="border-b border-border bg-paper-200 text-text-secondary">
                      <th scope="col" className="px-2.5 py-2.5 font-mono font-semibold">
                        ID
                      </th>
                      <th scope="col" className="px-2.5 py-2.5 font-semibold">
                        Category / Locality
                      </th>
                      <th scope="col" className="px-2.5 py-2.5 font-semibold">
                        Priority
                      </th>
                      <th scope="col" className="px-2.5 py-2.5 font-semibold">
                        Status
                      </th>
                      <th scope="col" className="px-2.5 py-2.5 font-semibold">
                        {t('citizenDash.assignedVolunteer')}
                      </th>
                      <th scope="col" className="px-2.5 py-2.5 font-mono font-semibold">
                        {t('citizenDash.lastUpdated')}
                      </th>
                      <th scope="col" className="px-2.5 py-2.5 text-right font-semibold">
                        {t('citizenDash.action')}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeRequests.map((item) => {
                      const cat = CATEGORY_MAP[item.category];
                      const prio = PRIORITY_MAP[item.priority];
                      return (
                        <tr
                          key={item.id}
                          className={`border-b border-border last:border-b-0 border-l-4 ${prio?.borderLeftClass || 'border-l-border'}`}
                        >
                          <td className="whitespace-nowrap px-2.5 py-2.5 font-mono font-semibold text-ink-900 tabular-nums">
                            {item.id}
                          </td>
                          <td className="px-2.5 py-2.5">
                            <span className="block font-medium text-text-primary">
                              {t(`cat.${item.category}`, cat ? cat.label : item.category)}
                            </span>
                            <span className="block text-14 text-text-secondary">
                              {item.locality}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-2.5 py-2.5">
                            <PriorityTag priority={item.priority} showBar={false} />
                          </td>
                          <td className="whitespace-nowrap px-2.5 py-2.5">
                            <StatusBadge status={item.status} compact />
                          </td>
                          <td className="px-2.5 py-2.5 text-text-primary">
                            {item.assignedVolunteer ? (
                              <span>
                                {item.assignedVolunteer.firstName}
                                <span className="block font-mono text-14 text-text-secondary tabular-nums">
                                  {formatPhoneDisplay(item.assignedVolunteer.phone)}
                                </span>
                              </span>
                            ) : (
                              <span className="text-text-secondary">{t('citizenDash.pendingAssignment')}</span>
                            )}
                          </td>
                          <td className="whitespace-nowrap px-2.5 py-2.5 font-mono text-text-secondary tabular-nums">
                            {formatDateTime(item.updatedAt)}
                          </td>
                          <td className="whitespace-nowrap px-2.5 py-2.5 text-right">
                            <Link
                              to={`/citizen/track/${item.id}`}
                              className="inline-flex min-h-[36px] items-center rounded border border-border-input bg-surface px-3 py-1 text-14 font-medium text-ink-900 hover:bg-paper-200"
                            >
                              {t('citizenDash.track')}
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile & tablet card list (360px and 768px) */}
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:hidden">
                {activeRequests.map((item) => (
                  <EmergencyCard key={item.id} emergency={item} />
                ))}
              </div>
            </>
          )}
        </section>

        {/* Bottom 7/5 split: Recent resolved history & Contact support */}
        <div className="grid grid-cols-1 gap-6 border-t border-border pt-6 lg:grid-cols-12">
          <section aria-labelledby="recent-history-heading" className="space-y-3 lg:col-span-7">
            <div className="flex items-center justify-between border-b border-border pb-2">
              <h2
                id="recent-history-heading"
                className="font-mono text-18 font-semibold text-ink-900"
              >
                {t('citizenDash.sec02')}
              </h2>
              <Link
                to="/citizen/history"
                className="text-14 font-medium text-ink-900 underline hover:text-ink-700"
              >
                {t('citizenDash.viewHistory')}
              </Link>
            </div>

            {resolvedRequests.length === 0 ? (
              <p className="rounded border border-border bg-surface p-4 text-14 text-text-secondary">
                {t('citizenDash.noResolved')}
              </p>
            ) : (
              <ul className="divide-y divide-border rounded border border-border bg-surface">
                {resolvedRequests.slice(0, 3).map((item) => {
                  const cat = CATEGORY_MAP[item.category];
                  return (
                    <li
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                    >
                      <div>
                        <p className="font-mono text-14 font-semibold text-ink-900 tabular-nums">
                          {item.id}{' '}
                          <span className="font-sans font-medium text-text-primary">
                            {t(`cat.${item.category}`, cat ? cat.label : item.category)}
                          </span>
                        </p>
                        <p className="text-14 text-text-secondary">
                          {item.locality} | {formatDateTime(item.updatedAt)}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <StatusBadge status={item.status} compact />
                        <Link
                          to={`/citizen/track/${item.id}`}
                          className="text-14 font-medium text-ink-900 underline"
                        >
                          {t('citizenDash.details')}
                        </Link>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <aside aria-labelledby="support-desk-heading" className="space-y-3 lg:col-span-5">
            <div className="border-b border-border pb-2">
              <h2
                id="support-desk-heading"
                className="font-mono text-18 font-semibold text-ink-900"
              >
                {t('citizenDash.sec03')}
              </h2>
            </div>
            <div className="rounded border border-border bg-surface p-4 text-14">
              <p className="text-text-primary">
                {t('citizenDash.supportDesc')}
              </p>
              <dl className="mt-3 divide-y divide-border border-t border-border">
                {HELPLINES.map((line) => (
                  <div key={line.number} className="flex flex-wrap items-center justify-between gap-2 py-2">
                    <dt className="text-text-secondary">{t(`helpline.${line.number}`, line.label)}</dt>
                    <dd>
                      <EmergencyCallPill
                        number={line.number}
                        label={`Call ${line.number}`}
                        compact
                      />
                    </dd>
                  </div>
                ))}
                <div className="flex flex-wrap items-center justify-between gap-2 py-2">
                  <dt className="text-text-secondary">Citizen desk email</dt>
                  <dd className="font-mono text-ink-900">
                    <a
                      href="mailto:desk@resqlink.in?subject=ResQLink%20Citizen%20Support"
                      className="break-all underline hover:text-rescue-red-text"
                    >
                      desk@resqlink.in
                    </a>
                  </dd>
                </div>
              </dl>
              <div className="mt-3 border-t border-border pt-3">
                <Link
                  to="/citizen/support"
                  className="text-14 font-medium text-ink-900 underline hover:text-ink-700"
                >
                  {t('citizenDash.openSupport')}
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </CitizenLayout>
  );
}
