import { DISASTER_ACCENTS, DISASTER_MEDIA, EXCLUDED_MEDIA } from '../../assets/mediaConfig';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { useTranslation } from '../../hooks/useTranslation';

export function Credits() {
  const { t } = useTranslation();

  return (
    <PublicLayout
      breadcrumbs={[
        { label: t('nav.home'), to: '/' },
        { label: t('footer.creditsLink') },
      ]}
    >
      <section className="dotted-paper-bg border-b-2 border-ink-900 py-8 md:py-10">
        <div className="mx-auto max-w-site px-4 sm:px-6 lg:px-8">
          <div className="hero-enter max-w-2xl space-y-2">
            <h1 className="font-heading text-40 font-extrabold leading-tight text-ink-900 md:text-56">
              {t('creditsPage.titlePrefix')}{' '}
              <span className="text-gradient-sea">{t('creditsPage.titleGrad')}</span>
            </h1>
            <p className="text-18 font-medium text-ink-700">{t('creditsPage.sub')}</p>
          </div>
        </div>
      </section>

      <section className="bg-white py-10">
        <div className="mx-auto max-w-site space-y-10 px-4 sm:px-6 lg:px-8">
          <div>
            <h2 className="mb-4 font-heading text-22 font-extrabold text-ink-900">
              Active public media ({DISASTER_MEDIA.length} files)
            </h2>
            <div className="overflow-x-auto rounded-card border-2 border-ink-900 bg-white shadow-hard">
              <table className="w-full border-collapse text-left text-14">
                <thead className="border-b-2 border-ink-900 bg-sand font-mono uppercase text-ink-900">
                  <tr>
                    <th className="p-3.5">Preview</th>
                    <th className="p-3.5">Category & Description</th>
                    <th className="p-3.5">Source</th>
                    <th className="p-3.5">Licence / Attribution</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-200">
                  {DISASTER_MEDIA.map((item) => {
                    const acc = DISASTER_ACCENTS[item.type] || DISASTER_ACCENTS.rescue;
                    return (
                      <tr key={item.id} className="align-top">
                        <td className="p-3.5">
                          <img
                            src={item.poster || item.src}
                            alt={item.alt}
                            width={112}
                            height={72}
                            loading="lazy"
                            className="h-16 w-24 rounded-control border-2 border-ink-900 object-cover"
                          />
                        </td>
                        <td className="p-3.5">
                          <span className={`sticker-tag mb-1.5 ${acc.badgeClass}`}>
                            {t(`disaster.type.${acc.key}`, acc.label)}
                          </span>
                          <p className="font-semibold text-ink-900">
                            {item.captionKey ? t(item.captionKey, item.alt) : item.alt}
                          </p>
                        </td>
                        <td className="p-3.5 font-medium text-ink-700">{item.source}</td>
                        <td className="p-3.5">
                          <p className="font-mono font-bold text-ink-900">{item.licence}</p>
                          <p className="mt-0.5 text-ink-700">{item.attributionRequired}</p>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h2 className="mb-4 font-heading text-22 font-extrabold text-ink-900">
              Excluded files (not displayed in UI, left on disk for manual review)
            </h2>
            <ul className="divide-y-2 divide-ink-200 rounded-card border-2 border-ink-900 bg-paper">
              {EXCLUDED_MEDIA.map((ex) => (
                <li key={ex.path} className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div>
                    <p className="font-mono text-14 font-bold text-ink-900">{ex.path}</p>
                    <p className="mt-0.5 text-14 text-ink-700">{ex.reason}</p>
                  </div>
                  <span className="sticker-tag bg-rescue-red-tint text-rescue-red-text">
                    {ex.actionRecommended}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
export default Credits;
