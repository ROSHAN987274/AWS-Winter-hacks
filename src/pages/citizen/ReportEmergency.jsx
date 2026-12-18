import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CitizenLayout } from '../../components/layout/CitizenLayout';
import { EmergencyForm } from '../../components/emergency/EmergencyForm';
import { useAuth } from '../../hooks/useAuth';
import { useTranslation } from '../../hooks/useTranslation';
import { emergencyService } from '../../services/emergencyService';

export function ReportEmergency() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const redirectTimerRef = useRef(null);
  const [createdRecord, setCreatedRecord] = useState(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        window.clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const handleSubmitRequest = async (payload) => {
    const created = await emergencyService.create(user, payload);
    setCreatedRecord(created);

    redirectTimerRef.current = window.setTimeout(() => {
      navigate(`/citizen/track/${created.id}`, {
        replace: true,
        state: { justCreated: true },
      });
    }, 1200);
  };

  return (
    <CitizenLayout
      breadcrumbs={[
        { label: 'Citizen portal', to: '/citizen/dashboard' },
        { label: 'Report emergency' },
      ]}
    >
      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6 border-b border-border pb-4">
          <h1 className="text-28 font-bold text-ink-900">{t('report.title')}</h1>
          <p className="mt-1 text-16 text-text-secondary">
            {t('report.subtitle')}
          </p>
          <p className="mt-2 border-l-4 border-signal-critical pl-3 text-16 font-semibold text-ink-900">
            {t('footer.call112')}
          </p>
        </div>

        {createdRecord ? (
          <div
            role="status"
            className="max-w-2xl rounded border border-border border-l-4 border-l-signal-normal bg-signal-normal-bg p-5"
          >
            <p className="font-mono text-14 font-semibold uppercase text-signal-normal-text">
              Request submitted
            </p>
            <h2 className="mt-1 text-22 font-bold text-ink-900">
              Reference ID:{' '}
              <span className="font-mono tabular-nums">{createdRecord.id}</span>
            </h2>
            <p className="mt-2 text-16 text-text-primary">
              Your emergency report is logged in the intake queue. Redirecting to live tracking now.
            </p>
            <div className="mt-4">
              <Link
                to={`/citizen/track/${createdRecord.id}`}
                state={{ justCreated: true }}
                className="inline-flex min-h-[44px] items-center rounded bg-ink-900 px-4 py-2 text-16 font-medium text-white hover:bg-ink-700"
              >
                Track request {createdRecord.id}
              </Link>
            </div>
          </div>
        ) : (
          <EmergencyForm user={user} onSubmitRequest={handleSubmitRequest} />
        )}
      </div>
    </CitizenLayout>
  );
}
