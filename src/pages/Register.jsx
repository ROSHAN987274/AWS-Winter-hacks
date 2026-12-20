import { useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { PublicLayout } from '../components/layout/PublicLayout';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { useAuth } from '../hooks/useAuth';
import { useTranslation } from '../hooks/useTranslation';
import { LANGUAGES } from '../utils/constants';
import { registerSchema, verifyCodeSchema } from '../utils/validators';

export function Register() {
  const { signUp, confirmSignUp, isMockMode } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const errorSummaryRef = useRef(null);

  const initialRole =
    searchParams.get('role') === 'VOLUNTEER' ? 'VOLUNTEER' : 'CITIZEN';

  const [step, setStep] = useState('FORM');
  const [registeredEmail, setRegisteredEmail] = useState('');
  const [registeredRole, setRegisteredRole] = useState(initialRole);
  const [mockCodeHint, setMockCodeHint] = useState('');
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const {
    register: registerField,
    handleSubmit: handleFormSubmit,
    watch,
    formState: { errors: formErrors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    shouldFocusError: false,
    defaultValues: {
      role: initialRole,
      fullName: '',
      email: '',
      phone: '',
      preferredLanguage: 'en',
      password: '',
    },
  });

  const selectedRole = watch('role');

  const {
    register: registerVerify,
    handleSubmit: handleVerifySubmit,
    formState: { errors: verifyErrors },
  } = useForm({
    resolver: zodResolver(verifyCodeSchema),
    shouldFocusError: false,
    defaultValues: {
      code: '',
    },
  });

  const activeErrors = step === 'FORM' ? formErrors : verifyErrors;
  const fieldErrorList = Object.entries(activeErrors).map(([field, err]) => ({
    fieldId: `reg-${field}`,
    message: err.message,
  }));

  const focusSummary = () => {
    window.setTimeout(() => {
      errorSummaryRef.current?.focus();
    }, 0);
  };

  const onSubmitRegistration = async (values) => {
    setServerError('');
    setSubmitting(true);
    try {
      const result = await signUp(values);
      setRegisteredEmail(values.email.trim());
      setRegisteredRole(values.role);
      setMockCodeHint(result?.mockHintCode || '');
      setStep('VERIFY');
    } catch (err) {
      setServerError(
        err?.message || 'We could not create your account. Check your details and try again.'
      );
      focusSummary();
    } finally {
      setSubmitting(false);
    }
  };

  const onSubmitVerification = async (values) => {
    setServerError('');
    setSubmitting(true);
    try {
      await confirmSignUp({
        email: registeredEmail,
        code: values.code,
      });
      const verifiedMessage =
        registeredRole === 'VOLUNTEER'
          ? 'Email verified. Sign in to complete volunteer onboarding. Volunteer accounts require administrator approval before accepting assignments.'
          : 'Your email address is verified. Sign in with your email and password.';

      navigate('/login', {
        state: { verifiedMessage },
      });
    } catch (err) {
      setServerError(
        err?.message || 'Verification failed. Check the 6-digit code and try again.'
      );
      focusSummary();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicLayout
      breadcrumbs={[
        { label: t('nav.home'), to: '/' },
        { label: t('nav.createAccount') },
      ]}
    >
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="rounded border border-border bg-surface p-6">
              <h1 className="text-28 font-bold text-ink-900">
                {step === 'FORM'
                  ? t('register.title')
                  : t('register.verifyTitle')}
              </h1>
              <p className="mt-1.5 text-16 text-text-secondary">
                {step === 'FORM'
                  ? t('register.subtitle')
                  : `Enter the 6-digit verification code sent to ${registeredEmail}.`}
              </p>

              {(serverError || fieldErrorList.length > 0) && (
                <div className="mt-5">
                  <ErrorBanner
                    ref={errorSummaryRef}
                    title="There is a problem with your registration"
                    message={serverError}
                    errors={fieldErrorList}
                  />
                </div>
              )}

              {step === 'FORM' ? (
                <form
                  onSubmit={handleFormSubmit(onSubmitRegistration, focusSummary)}
                  noValidate
                  className="mt-6 space-y-6"
                >
                  <div className="max-w-xl border-t border-border pt-4">
                    <fieldset className="m-0 min-w-0 border-0 p-0">
                      <legend className="font-mono text-14 font-semibold uppercase tracking-wide text-ink-900">
                        01  Account type
                      </legend>
                      <div className="mt-3 space-y-3">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <label
                        htmlFor="reg-role-citizen"
                        className={[
                          'flex min-h-[48px] cursor-pointer items-start gap-3 rounded border p-3.5',
                          selectedRole === 'CITIZEN'
                            ? 'border-ink-900 bg-ink-100'
                            : 'border-border-input bg-surface hover:bg-paper',
                        ].join(' ')}
                      >
                        <input
                          id="reg-role-citizen"
                          type="radio"
                          value="CITIZEN"
                          className="mt-1 h-4 w-4 shrink-0"
                          {...registerField('role')}
                        />
                        <span>
                          <span className="block text-16 font-semibold text-ink-900">
                            Citizen
                          </span>
                          <span className="block text-14 text-text-secondary">
                            Report emergencies and track requests.
                          </span>
                        </span>
                      </label>

                      <label
                        htmlFor="reg-role-volunteer"
                        className={[
                          'flex min-h-[48px] cursor-pointer items-start gap-3 rounded border p-3.5',
                          selectedRole === 'VOLUNTEER'
                            ? 'border-ink-900 bg-ink-100'
                            : 'border-border-input bg-surface hover:bg-paper',
                        ].join(' ')}
                      >
                        <input
                          id="reg-role-volunteer"
                          type="radio"
                          value="VOLUNTEER"
                          className="mt-1 h-4 w-4 shrink-0"
                          {...registerField('role')}
                        />
                        <span>
                          <span className="block text-16 font-semibold text-ink-900">
                            Volunteer
                          </span>
                          <span className="block text-14 text-text-secondary">
                            Respond to assignments after approval.
                          </span>
                        </span>
                      </label>
                    </div>
                    {formErrors.role?.message && (
                      <p role="alert" className="text-14 font-medium text-signal-critical-text">
                        Error: {formErrors.role.message}
                      </p>
                    )}
                      </div>
                    </fieldset>
                  </div>

                  <div className="max-w-xl border-t border-border pt-4">
                    <fieldset className="m-0 min-w-0 border-0 p-0">
                      <legend className="font-mono text-14 font-semibold uppercase tracking-wide text-ink-900">
                        02  Personal and contact details
                      </legend>
                      <div className="mt-3 space-y-4">
                    <Input
                      id="reg-fullName"
                      label={t('register.fullName')}
                      hint="Use the name responders or coordinators should refer to."
                      autoComplete="name"
                      required
                      error={formErrors.fullName?.message}
                      {...registerField('fullName')}
                    />
                    <Input
                      id="reg-email"
                      type="email"
                      label={t('login.emailLabel')}
                      autoComplete="email"
                      required
                      error={formErrors.email?.message}
                      {...registerField('email')}
                    />
                    <Input
                      id="reg-phone"
                      type="tel"
                      label={t('register.mobile')}
                      hint="10-digit Indian mobile number, e.g. +91 98401 12233"
                      autoComplete="tel"
                      required
                      error={formErrors.phone?.message}
                      {...registerField('phone')}
                    />
                    <Select
                      id="reg-preferredLanguage"
                      label={t('register.preferredLanguage')}
                      required
                      error={formErrors.preferredLanguage?.message}
                      options={LANGUAGES}
                      {...registerField('preferredLanguage')}
                    />
                      </div>
                    </fieldset>
                  </div>

                  <div className="max-w-xl border-t border-border pt-4">
                    <fieldset className="m-0 min-w-0 border-0 p-0">
                      <legend className="font-mono text-14 font-semibold uppercase tracking-wide text-ink-900">
                        03  Password
                      </legend>
                      <div className="mt-3 space-y-4">
                    <Input
                      id="reg-password"
                      type="password"
                      label="Password"
                      hint="At least 8 characters, including one uppercase letter and one number."
                      autoComplete="new-password"
                      required
                      error={formErrors.password?.message}
                      {...registerField('password')}
                    />
                      </div>
                    </fieldset>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 border-t border-border pt-5">
                    <Button type="submit" variant="navy" loading={submitting}>
                      {t('nav.createAccount')}
                    </Button>
                    <Link
                      to="/login"
                      className="text-16 text-ink-900 underline hover:text-ink-700"
                    >
                      {t('register.alreadyAccount')}
                    </Link>
                  </div>
                </form>
              ) : (
                <form
                  onSubmit={handleVerifySubmit(onSubmitVerification, focusSummary)}
                  noValidate
                  className="mt-6 space-y-5 border-t border-border pt-5"
                >
                  {isMockMode && mockCodeHint && (
                    <div
                      role="status"
                      className="rounded border border-border border-l-4 border-l-ink-900 bg-ink-100 p-3.5 text-14 text-ink-900"
                    >
                      Local mock mode: use verification code{' '}
                      <span className="font-mono font-semibold">{mockCodeHint}</span>.
                    </div>
                  )}

                  <Input
                    id="reg-code"
                    type="text"
                    inputMode="numeric"
                    label="6-digit verification code"
                    hint="Enter the 6 digits without spaces."
                    required
                    inputClassName="font-mono tracking-widest max-w-xs"
                    error={verifyErrors.code?.message}
                    {...registerVerify('code')}
                  />

                  <div className="flex flex-wrap items-center gap-4">
                    <Button type="submit" variant="navy" loading={submitting}>
                      Verify email and continue
                    </Button>
                    <button
                      type="button"
                      onClick={() => {
                        setStep('FORM');
                        setServerError('');
                      }}
                      className="text-16 text-ink-900 underline hover:text-ink-700"
                    >
                      Change registration details
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          <aside className="space-y-4 lg:col-span-4">
            <div className="rounded border border-border bg-surface p-5">
              <h2 className="font-mono text-14 font-semibold uppercase tracking-wide text-ink-900">
                Privacy and data handling
              </h2>
              <p className="mt-2 text-14 text-text-secondary">
                Your phone number and location are shared only with duty coordinators and the responder assigned to your active request. Passwords are handled through AWS Cognito when deployed.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </PublicLayout>
  );
}
