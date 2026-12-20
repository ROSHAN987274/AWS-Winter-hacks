import { CitizenLayout } from '../../components/layout/CitizenLayout';
import { EmergencyCallPill } from '../../components/common/EmergencyCallPill';
import { useTranslation } from '../../hooks/useTranslation';
import { HELPLINES } from '../../utils/constants';

export function Support() {
  const { t } = useTranslation();

  return (
    <CitizenLayout
      breadcrumbs={[
        { label: t('portal.CITIZEN PORTAL'), to: '/citizen/dashboard' },
        { label: t('navItem.Support') },
      ]}
    >
      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8">
        <h1 className="text-28 font-bold text-ink-900">{t('support.title')}</h1>
        <p className="mt-1.5 text-16 text-text-secondary">
          {t('footer.call112')}
        </p>

        <div className="mt-6 rounded border border-border bg-surface p-5">
          <h2 className="font-mono text-14 font-semibold uppercase tracking-wide text-ink-900">
            {t('footer.helplinesTitle')}
          </h2>
          <dl className="mt-3 divide-y divide-border border-t border-border text-16">
            {HELPLINES.map((line) => (
              <div key={line.number} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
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
            <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
              <dt className="text-text-secondary">Coordination desk (pilot)</dt>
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
        </div>
      </div>
    </CitizenLayout>
  );
}
