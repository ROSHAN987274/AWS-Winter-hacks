import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, CheckCircle2, Phone, ShieldAlert } from 'lucide-react';
import { DISASTER_MEDIA } from '../assets/mediaConfig';
import { PublicLayout } from '../components/layout/PublicLayout';
import { Button } from '../components/common/Button';
import { EmergencyCallPill } from '../components/common/EmergencyCallPill';
import { Input } from '../components/common/Input';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { useHelplineCall } from '../context/HelplineContext';
import { useAuth } from '../hooks/useAuth';
import { useTranslation } from '../hooks/useTranslation';
import {
  canAccessRoute,
  getHomeRouteForUser,
  isPublicPortalRole,
  isSafeInternalPath,
} from '../utils/permissions';
import { loginSchema } from '../utils/validators';

const DevDrawer =
  import.meta.env.DEV && import.meta.env.VITE_USE_MOCKS !== 'false'
    ? lazy(() => import('../components/dev/DevMockAccountDrawer'))
    : null;

export function Login() {
  const { signIn, signOut } = useAuth();
  const { requestCall } = useHelplineCall();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const errorSummaryRef = useRef(null);
  const [authError, setAuthError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const mediaMap = Object.fromEntries(DISASTER_MEDIA.map((m) => [m.id, m]));
  const showcaseSlides = [
    mediaMap['relief-supplies-pickup'],
    mediaMap['flood-boat-relief'],
    mediaMap['rescue-boat-team'],
  ].filter(Boolean);
  const [visualIdx, setVisualIdx] = useState(0);

  useEffect(() => {
    const reduced =
      typeof document !== 'undefined' &&
      (document.documentElement.classList.contains('reduce-motion') ||
        document.documentElement.getAttribute('data-reduce-motion') === 'true' ||
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
    if (reduced || showcaseSlides.length < 2) return undefined;
    const id = window.setInterval(() => {
      setVisualIdx((prev) => (prev + 1) % showcaseSlides.length);
    }, 3500);
    return () => window.clearInterval(id);
  }, [showcaseSlides.length]);

  const nextParam = searchParams.get('next');
  const verifiedNotice = location.state?.verifiedMessage || '';

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    shouldFocusError: false,
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const fieldErrorList = Object.entries(errors).map(([field, err]) => ({
    fieldId: `login-${field}`,
    message: err.message,
  }));

  const focusSummary = () => {
    window.setTimeout(() => {
      errorSummaryRef.current?.focus();
    }, 0);
  };

  const onSubmit = async (values) => {
    setAuthError('');
    setSubmitting(true);
    try {
      const signedInUser = await signIn(values);
      if (!isPublicPortalRole(signedInUser)) {
        await signOut();
        setAuthError('This portal is for citizen and volunteer accounts only.');
        focusSummary();
        return;
      }

      const safeNext =
        isSafeInternalPath(nextParam) && canAccessRoute(signedInUser, nextParam)
          ? nextParam
          : null;
      const target = safeNext || getHomeRouteForUser(signedInUser);
      navigate(target, { replace: true });
    } catch (err) {
      setAuthError(
        err?.message ||
          'Check your email address and password and try again.'
      );
      focusSummary();
    } finally {
      setSubmitting(false);
    }
  };

  const onInvalid = () => {
    focusSummary();
  };

  const prefillEmail = (email) => {
    setValue('email', email, { shouldValidate: false });
    setValue('password', 'Resqlink2026', { shouldValidate: false });
    setAuthError('');
  };

  const currentPhoto = showcaseSlides[visualIdx] || showcaseSlides[0];
  const secondaryPhoto = showcaseSlides[(visualIdx + 1) % showcaseSlides.length];

  return (
    <PublicLayout
      breadcrumbs={[
        { label: t('nav.home'), to: '/' },
        { label: t('nav.signIn') },
      ]}
    >
      <section className="dotted-paper-bg py-8 md:py-12">
        <div className="mx-auto grid max-w-site grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Left: Crisp Open Dispatch Form */}
          <div className="hero-enter lg:col-span-6">
            <div className="poster-card bg-white p-6 sm:p-8">
              <EmergencyCallPill />

              <h1 className="mt-4 font-heading text-28 font-extrabold text-ink-900 md:text-40">
                {t('login.title')}
              </h1>
              <p className="mt-1.5 text-16 font-medium text-ink-700">
                {t('login.subtitle')}
              </p>

              {verifiedNotice && (
                <div
                  role="status"
                  className="mt-4 rounded-control border-2 border-leaf bg-leaf-tint p-3.5 text-16 font-semibold text-leaf-text"
                >
                  {verifiedNotice}
                </div>
              )}

              {nextParam && isSafeInternalPath(nextParam) && (
                <div
                  role="status"
                  className="mt-4 rounded-control border-2 border-ink-900 bg-sun-tint p-3.5 text-14 font-semibold text-ink-900"
                >
                  Sign in to continue to your requested page.
                </div>
              )}

              {(authError || fieldErrorList.length > 0) && (
                <div className="mt-5">
                  <ErrorBanner
                    ref={errorSummaryRef}
                    title="There is a problem with your sign in"
                    message={authError}
                    errors={fieldErrorList}
                  />
                </div>
              )}

              <form
                onSubmit={handleSubmit(onSubmit, onInvalid)}
                noValidate
                className="mt-6 space-y-5"
              >
                <Input
                  id="login-email"
                  type="email"
                  label={t('login.emailLabel')}
                  hint={t('login.emailHint')}
                  autoComplete="email"
                  required
                  error={errors.email?.message}
                  {...register('email')}
                />

                <Input
                  id="login-password"
                  type="password"
                  label={t('login.passwordLabel')}
                  autoComplete="current-password"
                  required
                  error={errors.password?.message}
                  {...register('password')}
                />

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <Button
                    type="submit"
                    variant="navy"
                    size="lg"
                    loading={submitting}
                    className="border-2 border-ink-900 shadow-hard poster-press"
                  >
                    {t('nav.signIn')}
                  </Button>
                  <Link
                    to="/forgot-password"
                    className="min-h-[44px] inline-flex items-center text-16 font-semibold text-ink-900 underline hover:text-rescue-red-text"
                  >
                    {t('login.forgotPassword')}
                  </Link>
                </div>
              </form>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t-2 border-ink-200 pt-5 text-16">
                <span className="font-medium text-ink-700">{t('login.needAccount')}</span>
                <Link
                  to="/register"
                  className="inline-flex min-h-[44px] items-center gap-1.5 font-bold text-ink-900 underline hover:text-teal-text"
                >
                  <span>{t('nav.createAccount')}</span>
                  <ArrowRight size={16} strokeWidth={2.2} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          {/* Right: Visual Animated Photo Showcase & Bold Scannable Highlights */}
          <div className="hero-enter-delay space-y-6 lg:col-span-6">
            {currentPhoto && (
              <div className="space-y-4">
                <figure className="poster-photo-frame bg-white">
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-sand">
                    <img
                      key={currentPhoto.id}
                      src={currentPhoto.poster || currentPhoto.src}
                      srcSet={currentPhoto.srcSet}
                      sizes="(max-width: 1024px) 100vw, 540px"
                      alt={currentPhoto.alt}
                      width={currentPhoto.width}
                      height={currentPhoto.height}
                      loading="eager"
                      className="hero-enter h-full w-full object-cover"
                    />
                    <span className="sticker-tag absolute left-3 top-3 bg-white text-ink-900">
                      <ShieldAlert size={14} strokeWidth={2} className="text-rescue-red-text" aria-hidden="true" />
                      <span>Citizen & Volunteer Access</span>
                    </span>
                  </div>
                  <figcaption className="flex items-center justify-between gap-3 border-t-2 border-ink-900 bg-ink-900 px-4 py-3 text-14 font-semibold text-white">
                    <span>
                      {currentPhoto.captionKey ? t(currentPhoto.captionKey, currentPhoto.alt) : currentPhoto.alt}
                    </span>
                    <span className="font-mono text-14 text-paper tabular-nums">
                      0{visualIdx + 1} / 0{showcaseSlides.length}
                    </span>
                  </figcaption>
                </figure>

                {secondaryPhoto && (
                  <div className="grid grid-cols-3 gap-3">
                    {showcaseSlides.map((slide, idx) => (
                      <button
                        key={slide.id}
                        type="button"
                        onClick={() => setVisualIdx(idx)}
                        aria-label={`View photo ${idx + 1}`}
                        className={[
                          'overflow-hidden rounded-control border-2 transition-transform duration-150',
                          idx === visualIdx
                            ? 'scale-[1.03] border-rescue-red shadow-hard'
                            : 'border-ink-900 opacity-75 hover:opacity-100',
                        ].join(' ')}
                      >
                        <img
                          src={slide.poster || slide.src}
                          alt=""
                          width={180}
                          height={110}
                          loading="lazy"
                          className="aspect-[16/10] w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Open bold scannable highlights (no nested boxes) */}
            <ul className="divide-y-2 divide-ink-200 border-y-2 border-ink-200">
              <li className="flex items-start gap-3 py-3.5 text-16 text-ink-700">
                <CheckCircle2 size={20} strokeWidth={2.2} className="mt-0.5 shrink-0 text-rescue-red-text" aria-hidden="true" />
                <span>
                  <strong className="font-bold text-ink-900">{t('login.citizenRole')}:</strong>{' '}
                  Submit emergency requests, attach location pins and track live dispatch stages.
                </span>
              </li>
              <li className="flex items-start gap-3 py-3.5 text-16 text-ink-700">
                <CheckCircle2 size={20} strokeWidth={2.2} className="mt-0.5 shrink-0 text-teal-text" aria-hidden="true" />
                <span>
                  <strong className="font-bold text-ink-900">{t('login.volunteerRole')}:</strong>{' '}
                  Confirm availability, accept nearby tasks and update on-site arrival.
                </span>
              </li>
              <li className="flex items-start gap-3 py-3.5 text-14 text-ink-700">
                <Phone size={18} strokeWidth={2.2} className="mt-0.5 shrink-0 text-ink-900" aria-hidden="true" />
                <span>
                  <strong className="font-bold text-ink-900">Urgent ambulance or fire?</strong>{' '}
                  Call{' '}
                  <button
                    type="button"
                    onClick={() => requestCall('108')}
                    className="font-mono font-bold text-rescue-red-text underline hover:text-ink-900"
                  >
                    108
                  </button>{' '}
                  or{' '}
                  <button
                    type="button"
                    onClick={() => requestCall('101')}
                    className="font-mono font-bold text-rescue-red-text underline hover:text-ink-900"
                  >
                    101
                  </button>{' '}
                  directly without waiting to sign in.
                </span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {DevDrawer && (
        <Suspense fallback={null}>
          <DevDrawer portalKind="public" onPrefill={prefillEmail} />
        </Suspense>
      )}
    </PublicLayout>
  );
}
export default Login;
