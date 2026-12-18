import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Copy,
  Flame,
  Mail,
  Phone,
  PhoneCall,
  Send,
  Truck,
} from 'lucide-react';
import { useHelplineCall } from '../../context/HelplineContext';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { useTranslation } from '../../hooks/useTranslation';
import { HELPLINES } from '../../utils/constants';

const LINE_ICONS = {
  '112': PhoneCall,
  '108': Truck,
  '101': Flame,
};

const DESK_EMAIL = 'desk@resqlink.in';

export function About() {
  const { t } = useTranslation();
  const { requestCall } = useHelplineCall();

  const [senderName, setSenderName] = useState('');
  const [subject, setSubject] = useState('ResQLink Coordination Enquiry');
  const [body, setBody] = useState('');
  const [mailStatus, setMailStatus] = useState('');
  const [copied, setCopied] = useState(false);

  const formattedBody = [
    senderName.trim() ? `From: ${senderName.trim()}` : null,
    body.trim() || 'Hello ResQLink coordination desk,',
  ]
    .filter(Boolean)
    .join('\n\n');

  const mailtoHref = `mailto:${DESK_EMAIL}?subject=${encodeURIComponent(
    subject.trim() || 'ResQLink Enquiry'
  )}&body=${encodeURIComponent(formattedBody)}`;

  const handleOpenMailClient = (e) => {
    e.preventDefault();
    setMailStatus(`Opening your mail app to write to ${DESK_EMAIL}...`);
    if (typeof window !== 'undefined') {
      window.location.href = mailtoHref;
    }
  };

  const handleCopyDraft = async () => {
    const fullText = `To: ${DESK_EMAIL}\nSubject: ${subject}\n\n${formattedBody}`;
    try {
      await navigator.clipboard?.writeText(fullText);
      setCopied(true);
      setMailStatus('Copied email address and message draft to clipboard.');
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setMailStatus(`Send your message manually to ${DESK_EMAIL}.`);
    }
  };

  return (
    <PublicLayout
      breadcrumbs={[
        { label: t('nav.home'), to: '/' },
        { label: t('nav.about') },
      ]}
    >
      <section className="dotted-paper-bg border-b-2 border-ink-900 py-10 md:py-12">
        <div className="mx-auto max-w-site space-y-8 px-4 sm:px-6 lg:px-8">
          <div className="hero-enter max-w-2xl space-y-3">
            <h1 className="font-heading text-40 font-extrabold leading-tight text-ink-900 md:text-56">
              {t('aboutPage.titlePrefix')}{' '}
              <span className="text-gradient-fire">{t('aboutPage.titleGrad')}</span>
            </h1>
            <p className="text-18 font-medium text-ink-700">{t('aboutPage.sub')}</p>
          </div>

          <div className="poster-card bg-white p-6">
            <p className="text-18 font-bold text-ink-900">{t('footer.independent')}</p>
            <p className="mt-2 text-16 font-medium text-ink-700">{t('footer.coverage')}</p>
          </div>

          <div>
            <h2 className="mb-4 font-heading text-22 font-extrabold text-ink-900">
              {t('footer.helplinesTitle')} (Tap to call)
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {HELPLINES.map((line) => {
                const IconComp = LINE_ICONS[line.number] || Phone;
                return (
                  <button
                    key={line.number}
                    type="button"
                    onClick={() => requestCall(line.number)}
                    className="poster-card poster-press flex h-full w-full flex-col justify-between gap-4 overflow-hidden bg-white p-5 text-left hover:bg-rescue-red-tint"
                  >
                    <div className="flex items-start gap-3">
                      <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-pill border-2 border-ink-900 bg-rescue-red text-white">
                        <IconComp size={20} strokeWidth={2} aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-mono text-22 font-extrabold text-ink-900 tabular-nums">
                          {line.number}
                        </p>
                        <p className="text-16 font-bold leading-snug text-ink-700">
                          {t(`helpline.${line.number}`, line.label)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-ink-200 pt-3">
                      <span className="text-14 font-medium text-ink-500">Direct toll-free dial</span>
                      <span className="sticker-tag shrink-0 bg-rescue-red-tint text-rescue-red-text">
                        Call {line.number}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Clickable desk email + Ready-to-write mail composer */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <div className="poster-card bg-sand p-6">
                <p className="font-mono text-14 font-bold uppercase text-ink-500">
                  {t('footer.pilotEmailLabel')}
                </p>
                <p className="mt-1 text-14 font-medium text-ink-700">
                  Click the address below to launch your email client directly, or compose your note on the right.
                </p>
                <a
                  href={`mailto:${DESK_EMAIL}?subject=${encodeURIComponent(subject)}`}
                  className="poster-press mt-4 inline-flex min-h-[48px] max-w-full items-center gap-2.5 rounded-control border-2 border-ink-900 bg-white px-4 py-2 font-mono text-16 font-bold text-ink-900 shadow-hard hover:bg-paper"
                >
                  <Mail size={18} strokeWidth={2} className="shrink-0 text-rescue-red-text" aria-hidden="true" />
                  <span className="truncate">{DESK_EMAIL}</span>
                </a>
              </div>

              <Link
                to="/credits"
                className="poster-card poster-press flex items-center justify-between gap-4 bg-white p-5 no-underline hover:bg-mist"
              >
                <div>
                  <p className="font-heading text-22 font-extrabold text-ink-900">
                    {t('footer.creditsLink')}
                  </p>
                  <p className="mt-1 text-14 font-medium text-ink-700">
                    Source, licence and privacy standards for public photography.
                  </p>
                </div>
                <ArrowRight size={20} strokeWidth={2} className="shrink-0 text-ink-900" aria-hidden="true" />
              </Link>
            </div>

            <form
              onSubmit={handleOpenMailClient}
              className="poster-card space-y-4 bg-white p-6 lg:col-span-7"
            >
              <div className="border-b border-ink-200 pb-3">
                <h2 className="font-heading text-22 font-extrabold text-ink-900">
                  Write to coordination desk
                </h2>
                <p className="mt-1 text-14 font-medium text-ink-700">
                  Prepare your subject and message here, then open directly inside your mail app addressed to{' '}
                  <a href={`mailto:${DESK_EMAIL}`} className="font-mono font-bold text-ink-900 underline">
                    {DESK_EMAIL}
                  </a>.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="about-mail-name" className="mb-1 block text-14 font-bold text-ink-900">
                    Your name (optional)
                  </label>
                  <input
                    id="about-mail-name"
                    type="text"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="e.g. Karthik or Chennai Relief NGO"
                    className="min-h-[44px] w-full rounded-control border-2 border-ink-200 bg-paper px-3 py-2 text-16 text-ink-900 focus:border-ink-900"
                  />
                </div>

                <div>
                  <label htmlFor="about-mail-subject" className="mb-1 block text-14 font-bold text-ink-900">
                    Subject
                  </label>
                  <input
                    id="about-mail-subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    required
                    className="min-h-[44px] w-full rounded-control border-2 border-ink-200 bg-paper px-3 py-2 text-16 text-ink-900 focus:border-ink-900"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="about-mail-body" className="mb-1 block text-14 font-bold text-ink-900">
                  Message
                </label>
                <textarea
                  id="about-mail-body"
                  rows={4}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Write your question, NGO onboarding request, or feedback..."
                  className="w-full rounded-control border-2 border-ink-200 bg-paper px-3 py-2 text-16 text-ink-900 focus:border-ink-900"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  className="poster-press inline-flex min-h-[48px] items-center gap-2 rounded-control border-2 border-ink-900 bg-ink-900 px-5 py-2.5 text-16 font-bold text-white shadow-hard hover:bg-ink-800"
                >
                  <Send size={16} strokeWidth={2} aria-hidden="true" />
                  <span>Open in my mail app</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyDraft}
                  className="poster-press inline-flex min-h-[48px] items-center gap-2 rounded-control border-2 border-ink-900 bg-paper px-4 py-2.5 text-14 font-bold text-ink-900 hover:bg-sand"
                >
                  {copied ? (
                    <Check size={16} strokeWidth={2} className="text-leaf-text" aria-hidden="true" />
                  ) : (
                    <Copy size={16} strokeWidth={2} aria-hidden="true" />
                  )}
                  <span>{copied ? 'Draft copied' : 'Copy address & message'}</span>
                </button>
              </div>

              {mailStatus && (
                <p role="status" className="font-mono text-14 font-semibold text-teal-text">
                  {mailStatus}
                </p>
              )}
            </form>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
export default About;
