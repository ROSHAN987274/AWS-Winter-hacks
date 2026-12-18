import { lazy, Suspense, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { PublicLayout } from '../components/layout/PublicLayout';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { useAuth } from '../hooks/useAuth';
import { useTranslation } from '../hooks/useTranslation';
import {
  canAccessRoute,
  getHomeRouteForUser,
  isSafeInternalPath,
  isStaffRole,
} from '../utils/permissions';
import { loginSchema } from '../utils/validators';

const DevDrawer =
  import.meta.env.DEV && import.meta.env.VITE_USE_MOCKS !== 'false'
    ? lazy(() => import('../components/dev/DevMockAccountDrawer'))
    : null;

export function StaffLogin() {
  const { signIn, signOut } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const errorSummaryRef = useRef(null);
  const [authError, setAuthError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const nextParam = searchParams.get('next');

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
    fieldId: `staff-${field}`,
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
      if (!isStaffRole(signedInUser)) {
        await signOut();
        setAuthError('This account does not have staff access.');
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

  return (
    <PublicLayout
      breadcrumbs={[
        { label: t('nav.home'), to: '/' },
        { label: t('staffLogin.title') },
      ]}
    >
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="rounded border border-border bg-surface p-6">
              <p className="font-mono text-14 font-semibold uppercase tracking-wide text-text-secondary">
                {t('staffLogin.eyebrow')}
              </p>
              <h1 className="mt-1 text-28 font-bold text-ink-900">
                {t('staffLogin.title')}
              </h1>
              <p className="mt-1.5 text-16 text-text-secondary">
                {t('staffLogin.subtitle')}
              </p>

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
                  id="staff-email"
                  type="email"
                  label={t('staffLogin.emailLabel')}
                  autoComplete="email"
                  required
                  error={errors.email?.message}
                  {...register('email')}
                />

                <Input
                  id="staff-password"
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
                    loading={submitting}
                  >
                    {t('nav.signIn')}
                  </Button>
                  <Link
                    to="/forgot-password"
                    className="text-16 text-ink-900 underline hover:text-ink-700"
                  >
                    {t('staffLogin.resetPassword')}
                  </Link>
                </div>
              </form>
            </div>
          </div>

          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-r border border-border border-l-4 border-l-ink-900 bg-surface p-5">
              <h2 className="font-mono text-14 font-semibold uppercase tracking-wide text-ink-900">
                {t('staffLogin.accessNoticeTitle')}
              </h2>
              <p className="mt-2 text-14 text-text-primary">
                {t('staffLogin.accessNotice1')}
              </p>
              <p className="mt-2 text-14 text-text-secondary">
                {t('staffLogin.accessNotice2')}
              </p>
            </div>
          </div>
        </div>
      </div>

      {DevDrawer && (
        <Suspense fallback={null}>
          <DevDrawer portalKind="staff" onPrefill={prefillEmail} />
        </Suspense>
      )}
    </PublicLayout>
  );
}
