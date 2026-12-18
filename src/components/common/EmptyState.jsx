import { EmptyStateArt } from '../../assets/illustrations/EmptyStateArt';

export function EmptyState({
  title,
  description,
  action,
  variant = 'no-requests',
  className = '',
}) {
  return (
    <div
      className={`flex flex-col items-start gap-5 rounded-card border border-ink-200 bg-white p-6 shadow-soft sm:flex-row sm:items-center ${className}`}
    >
      <EmptyStateArt variant={variant} />
      <div className="min-w-0">
        <h3 className="font-heading text-22 font-bold text-ink-900">{title}</h3>
        {description && (
          <p className="mt-1.5 text-16 leading-relaxed text-ink-700">{description}</p>
        )}
        {action && <div className="mt-4">{action}</div>}
      </div>
    </div>
  );
}
