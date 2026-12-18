import { Link } from 'react-router-dom';
import { useTranslation } from '../../hooks/useTranslation';
import { CATEGORY_MAP, PRIORITY_MAP } from '../../utils/constants';
import { formatDateTime, formatPhoneDisplay } from '../../utils/formatters';
import { PriorityTag } from '../common/PriorityTag';
import { StatusBadge } from '../common/StatusBadge';

export function EmergencyCard({ emergency }) {
  const { t } = useTranslation();
  const category = CATEGORY_MAP[emergency.category];
  const priority = PRIORITY_MAP[emergency.priority];

  return (
    <article
      className={`rounded border border-border border-l-4 bg-surface p-4 ${priority?.borderLeftClass || 'border-l-border'}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border pb-2.5">
        <div>
          <p className="font-mono text-16 font-semibold text-ink-900 tabular-nums">
            {emergency.id}
          </p>
          <p className="text-14 font-medium text-text-primary">
            {t(`cat.${emergency.category}`, category ? category.label : emergency.category)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <PriorityTag priority={emergency.priority} showBar={false} />
          <StatusBadge status={emergency.status} compact />
        </div>
      </div>

      <p className="mt-2.5 text-14 text-text-primary">{emergency.description}</p>

      <dl className="mt-3 space-y-1 border-t border-border pt-2.5 text-14">
        <div className="flex justify-between gap-3">
          <dt className="text-text-secondary">Locality</dt>
          <dd className="text-right font-medium text-ink-900">{emergency.locality}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-text-secondary">People affected</dt>
          <dd className="font-mono font-semibold text-ink-900 tabular-nums">
            {emergency.affectedCount}
          </dd>
        </div>
        {emergency.assignedVolunteer && (
          <div className="flex justify-between gap-3">
            <dt className="text-text-secondary">Assigned volunteer</dt>
            <dd className="text-right text-ink-900">
              {emergency.assignedVolunteer.firstName} (
              <span className="font-mono tabular-nums">
                {formatPhoneDisplay(emergency.assignedVolunteer.phone)}
              </span>
              )
            </dd>
          </div>
        )}
        <div className="flex justify-between gap-3">
          <dt className="text-text-secondary">Last updated</dt>
          <dd className="font-mono text-text-secondary tabular-nums">
            {formatDateTime(emergency.updatedAt)}
          </dd>
        </div>
      </dl>

      <div className="mt-3 border-t border-border pt-2.5">
        <Link
          to={`/citizen/track/${emergency.id}`}
          className="inline-flex min-h-[44px] items-center rounded border border-border-input bg-surface px-3.5 py-2 text-14 font-medium text-ink-900 hover:bg-paper-200"
        >
          Track request {emergency.id}
        </Link>
      </div>
    </article>
  );
}
