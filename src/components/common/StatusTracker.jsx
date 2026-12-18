import { Check } from 'lucide-react';
import { STAGE_GROUPS, STATUS_ICONS } from '../../utils/categoryIcons';
import { STATUS_MAP } from '../../utils/constants';
import { useTranslation } from '../../hooks/useTranslation';

export function StatusTracker({ currentStatus = 'SUBMITTED', className = '' }) {
  const { t } = useTranslation();
  const isEscalated = currentStatus === 'ESCALATED';

  const activeStageIndex = isEscalated
    ? 1
    : Math.max(
        0,
        STAGE_GROUPS.findIndex((stage) => stage.statuses.includes(currentStatus))
      );

  const fillPct = Math.round((activeStageIndex / (STAGE_GROUPS.length - 1)) * 100);
  const statusMeta = STATUS_MAP[currentStatus] || { code: currentStatus, label: currentStatus };
  const ActiveIcon = STATUS_ICONS[currentStatus];

  return (
    <div className={`rounded-card border border-ink-200 bg-white p-5 sm:p-6 shadow-soft ${className}`}>
      <div className="relative">
        <div
          className="absolute left-5 right-5 top-5 hidden h-1.5 rounded-pill bg-sand sm:block"
          aria-hidden="true"
        >
          <div
            className="h-full rounded-pill bg-leaf transition-all duration-500 ease-out"
            style={{ width: `${fillPct}%` }}
          />
        </div>

        <ol className="relative grid grid-cols-1 gap-4 sm:grid-cols-5 sm:gap-2">
          {STAGE_GROUPS.map((stage, idx) => {
            const isComplete = idx < activeStageIndex;
            const isCurrent = idx === activeStageIndex;

            return (
              <li
                key={stage.key}
                aria-current={isCurrent ? 'step' : undefined}
                className="flex items-center gap-3 sm:flex-col sm:text-center"
              >
                <div
                  className={[
                    'relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-pill border-2 font-mono text-14 font-bold',
                    isComplete
                      ? 'border-leaf bg-leaf text-white'
                      : isCurrent
                      ? 'anim-soft-breathe border-ink-900 bg-ink-900 text-white'
                      : 'border-ink-200 bg-white text-ink-500',
                  ].join(' ')}
                >
                  {isComplete ? (
                    <Check size={18} strokeWidth={2.2} aria-hidden="true" />
                  ) : (
                    <span>{idx + 1}</span>
                  )}
                </div>

                <div className="min-w-0">
                  <p
                    className={`text-14 font-bold ${
                      isCurrent ? 'text-ink-900' : isComplete ? 'text-leaf-text' : 'text-ink-500'
                    }`}
                  >
                    {stage.label}
                  </p>
                  {isCurrent && (
                    <p className="mt-0.5 inline-flex items-center gap-1 font-mono text-14 font-semibold text-teal-text">
                      {ActiveIcon && <ActiveIcon size={14} strokeWidth={1.75} aria-hidden="true" />}
                      <span>{t(`status.${statusMeta.code}`, statusMeta.label)}</span>
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
