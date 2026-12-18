import { Camera, EyeOff, ShieldCheck } from 'lucide-react';
import { DISASTER_ACCENTS, DISASTER_MEDIA } from '../../assets/mediaConfig';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { useTranslation } from '../../hooks/useTranslation';

const MEDIA_STANDARDS = [
  {
    id: 'accuracy',
    title: 'Factual & Verified Context',
    summary:
      'Every photograph illustrates authentic flood, fire, cyclone, landslide or command-desk operations with neutral, factual captions.',
    Icon: Camera,
    toneClass: 'bg-sky-tint text-sky-text',
  },
  {
    id: 'dignity',
    title: 'Human Dignity & Child Safety',
    summary:
      'Images containing casualties, identifiable hospital patients, children in danger, or third-party watermarks are filtered out before publication.',
    Icon: ShieldCheck,
    toneClass: 'bg-leaf-tint text-leaf-text',
  },
  {
    id: 'calm',
    title: 'Protected Citizen Workflows',
    summary:
      'Disaster scene photography appears only on public guidance pages and is kept out of live emergency reporting and tracking portals.',
    Icon: EyeOff,
    toneClass: 'bg-teal-tint text-teal-text',
  },
];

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
            <span className="sticker-tag bg-teal-tint text-teal-text">
              Open Licences & Editorial Policy
            </span>
            <h1 className="font-heading text-40 font-extrabold leading-tight text-ink-900 md:text-56">
              {t('creditsPage.titlePrefix')}{' '}
              <span className="text-gradient-sea">{t('creditsPage.titleGrad')}</span>
            </h1>
            <p className="text-18 font-medium text-ink-700">{t('creditsPage.sub')}</p>
          </div>
        </div>
      </section>

      <section className="border-b-2 border-ink-900 bg-white py-10">
        <div className="mx-auto max-w-site space-y-10 px-4 sm:px-6 lg:px-8">
          <div>
            <h2 className="mb-4 font-heading text-22 font-extrabold text-ink-900">
              Media selection & privacy standards
            </h2>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {MEDIA_STANDARDS.map((rule) => {
                const RuleIcon = rule.Icon;
                return (
                  <article key={rule.id} className="poster-card bg-paper p-5">
                    <span
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-control border-2 border-ink-900 ${rule.toneClass}`}
                    >
                      <RuleIcon size={20} strokeWidth={2} aria-hidden="true" />
                    </span>
                    <h3 className="mt-3 font-heading text-18 font-extrabold text-ink-900">
                      {rule.title}
                    </h3>
                    <p className="mt-1.5 text-14 font-medium leading-relaxed text-ink-700">
                      {rule.summary}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>

          <div>
            <h2 className="mb-4 font-heading text-22 font-extrabold text-ink-900">
              Active public photography & licences ({DISASTER_MEDIA.length} published items)
            </h2>
            <div className="overflow-x-auto rounded-card border-2 border-ink-900 bg-white shadow-hard">
              <table className="w-full border-collapse text-left text-14">
                <thead className="border-b-2 border-ink-900 bg-sand font-mono uppercase text-ink-900">
                  <tr>
                    <th className="p-3.5">Preview</th>
                    <th className="p-3.5">Category & Description</th>
                    <th className="p-3.5">Collection / Author</th>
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
        </div>
      </section>
    </PublicLayout>
  );
}
export default Credits;
