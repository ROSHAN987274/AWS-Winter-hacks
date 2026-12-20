import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CitizenLayout } from '../../components/layout/CitizenLayout';
import { EmergencyCard } from '../../components/emergency/EmergencyCard';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorBanner } from '../../components/common/ErrorBanner';
import { Input } from '../../components/common/Input';
import { Loader } from '../../components/common/Loader';
import { PriorityTag } from '../../components/common/PriorityTag';
import { Select } from '../../components/common/Select';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useAuth } from '../../hooks/useAuth';
import { useEmergency } from '../../hooks/useEmergency';
import { useTranslation } from '../../hooks/useTranslation';
import {
  CATEGORY_MAP,
  EMERGENCY_CATEGORIES,
  EMERGENCY_STATUSES,
  PRIORITY_MAP,
} from '../../utils/constants';
import { formatDateTime, formatTimeShort } from '../../utils/formatters';

export function History() {
  const { isMockMode } = useAuth();
  const { t } = useTranslation();
  const { data, error, loading, lastCheckedAt, refetch } = useEmergency();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [sortOrder, setSortOrder] = useState('newest');

  const requests = Array.isArray(data) ? data : [];

  const filteredRequests = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    const list = requests.filter((item) => {
      if (statusFilter && item.status !== statusFilter) return false;
      if (categoryFilter && item.category !== categoryFilter) return false;
      if (query) {
        const haystack = [
          item.id,
          item.locality,
          item.address,
          item.description,
          CATEGORY_MAP[item.category]?.label,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      const tA = new Date(a.createdAt || a.updatedAt).getTime();
      const tB = new Date(b.createdAt || b.updatedAt).getTime();
      return sortOrder === 'oldest' ? tA - tB : tB - tA;
    });

    return list;
  }, [requests, searchTerm, statusFilter, categoryFilter, sortOrder]);

  const hasFilters = Boolean(searchTerm || statusFilter || categoryFilter);

  const handleClearFilters = () => {
    setSearchTerm('');
    setStatusFilter('');
    setCategoryFilter('');
    setSortOrder('newest');
  };

  return (
    <CitizenLayout
      breadcrumbs={[
        { label: 'Citizen portal', to: '/citizen/dashboard' },
        { label: 'History' },
      ]}
    >
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-28 font-bold text-ink-900">{t('history.title')}</h1>
              {isMockMode && (
                <span className="rounded-xs border border-border bg-paper-200 px-2 py-0.5 font-mono text-14 text-text-secondary">
                  {t('citizenDash.sampleBadge')}
                </span>
              )}
            </div>
            <p className="mt-1 text-16 text-text-secondary">
              {t('history.subtitle')}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {lastCheckedAt && (
              <span className="font-mono text-14 text-text-secondary tabular-nums">
                Last checked: {formatTimeShort(lastCheckedAt)}
              </span>
            )}
            <button
              type="button"
              onClick={refetch}
              disabled={loading}
              className="min-h-[44px] rounded border border-border-input bg-surface px-3.5 py-2 text-14 font-medium text-ink-900 hover:bg-paper-200 disabled:opacity-60"
            >
              {loading ? 'Refreshing...' : t('citizenDash.refresh')}
            </button>
            <Link
              to="/citizen/report"
              className="inline-flex min-h-[44px] items-center rounded bg-signal-critical px-4 py-2 text-16 font-semibold text-white hover:bg-signal-critical-text"
            >
              {t('nav.reportEmergency')}
            </Link>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <section
          aria-label="Filter request history"
          className="grid grid-cols-1 gap-4 rounded border border-border bg-surface p-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <Input
            id="history-search"
            label={t('history.search')}
            placeholder="ID, locality or keyword"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Select
            id="history-status"
            label={t('history.status')}
            placeholder="All statuses"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={EMERGENCY_STATUSES.map((s) => ({
              value: s.code,
              label: t(`status.${s.code}`, s.label),
            }))}
          />
          <Select
            id="history-category"
            label={t('history.category')}
            placeholder="All categories"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            options={EMERGENCY_CATEGORIES.map((c) => ({
              value: c.code,
              label: t(`cat.${c.code}`, c.label),
            }))}
          />
          <Select
            id="history-sort"
            label={t('history.sort')}
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            options={[
              { value: 'newest', label: t('history.newest') },
              { value: 'oldest', label: t('history.oldest') },
            ]}
          />

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 sm:col-span-2 lg:col-span-4">
            <p className="font-mono text-14 text-text-secondary tabular-nums">
              Showing {filteredRequests.length} of {requests.length} request(s)
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="min-h-[36px] rounded border border-border-input bg-surface px-3 py-1 text-14 font-medium text-ink-900 hover:bg-paper-200"
              >
                {t('history.clearFilters')}
              </button>
            )}
          </div>
        </section>

        {error && (
          <ErrorBanner
            title="Could not load request history"
            message={error.message || 'Check your connection and try again.'}
          />
        )}

        {loading && requests.length === 0 ? (
          <Loader label="Loading request history..." />
        ) : filteredRequests.length === 0 ? (
          <EmptyState
            title={hasFilters ? t('history.noMatch') : 'No request history yet'}
            description={
              hasFilters
                ? 'Try clearing or adjusting your search term, status or category filter.'
                : 'Requests you submit will appear here for reference and tracking.'
            }
            action={
              hasFilters ? (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="inline-flex min-h-[44px] items-center rounded border border-border-input bg-surface px-4 py-2 text-16 font-medium text-ink-900 hover:bg-paper-200"
                >
                  Clear filters
                </button>
              ) : (
                <Link
                  to="/citizen/report"
                  className="inline-flex min-h-[44px] items-center rounded bg-signal-critical px-4 py-2 text-16 font-semibold text-white hover:bg-signal-critical-text"
                >
                  Report emergency
                </Link>
              )
            }
          />
        ) : (
          <>
            {/* Desktop ruled table */}
            <div className="hidden overflow-x-auto rounded border border-border bg-surface lg:block">
              <table className="w-full border-collapse text-left text-14">
                <thead>
                  <tr className="border-b border-border bg-paper-200 text-text-secondary">
                    <th scope="col" className="px-3 py-2.5 font-mono font-semibold">
                      ID
                    </th>
                    <th scope="col" className="px-3 py-2.5 font-semibold">
                      Category / Locality
                    </th>
                    <th scope="col" className="px-3 py-2.5 font-semibold">
                      Priority
                    </th>
                    <th scope="col" className="px-3 py-2.5 font-semibold">
                      Status
                    </th>
                    <th scope="col" className="px-3 py-2.5 font-mono font-semibold">
                      Reported
                    </th>
                    <th scope="col" className="px-3 py-2.5 text-right font-semibold">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRequests.map((item) => {
                    const cat = CATEGORY_MAP[item.category];
                    const prio = PRIORITY_MAP[item.priority];
                    return (
                      <tr
                        key={item.id}
                        className={`border-b border-border last:border-b-0 border-l-4 ${prio?.borderLeftClass || 'border-l-border'}`}
                      >
                        <td className="whitespace-nowrap px-3 py-2.5 font-mono font-semibold text-ink-900 tabular-nums">
                          {item.id}
                        </td>
                        <td className="px-3 py-2.5">
                          <span className="block font-medium text-text-primary">
                            {cat ? cat.label : item.category}
                          </span>
                          <span className="block text-14 text-text-secondary">
                            {item.locality}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5">
                          <PriorityTag priority={item.priority} showBar={false} />
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5">
                          <StatusBadge status={item.status} compact />
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5 font-mono text-text-secondary tabular-nums">
                          {formatDateTime(item.createdAt)}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5 text-right">
                          <Link
                            to={`/citizen/track/${item.id}`}
                            className="inline-flex min-h-[36px] items-center rounded border border-border-input bg-surface px-3 py-1 text-14 font-medium text-ink-900 hover:bg-paper-200"
                          >
                            Track
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile & tablet cards */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:hidden">
              {filteredRequests.map((item) => (
                <EmergencyCard key={item.id} emergency={item} />
              ))}
            </div>
          </>
        )}
      </div>
    </CitizenLayout>
  );
}
