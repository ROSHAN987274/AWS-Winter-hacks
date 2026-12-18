import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { PublicLayout } from '../components/layout/PublicLayout';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { useAuth } from '../hooks/useAuth';
import {
  forgotPasswordConfirmSchema,
  forgotPasswordEmailSchema,
} from '../utils/validators';

export function ForgotPassword() {
  const { forgotPassword, confirmForgotPassword, isMockMode } = useAuth();
  const errorSummaryRef = useRef(null);

  const [step, setStep] = useState('REQUEST');
  const [targetEmail, setTargetEmail] = useState('');
  const [mockHintCode, setMockHintCode] = useState('');
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const {
    register: registerEmail,
    handleSubmit: handleEmailSubmit,
    formState: { errors: emailErrors },
  } = useForm({
    resolver: zodResolver(forgotPasswordEmailSchema),
    shouldFocusError: false,
    defaultValues: { email: '' },
  });

  const {
    register: registerReset,
    handleSubmit: handleResetSubmit,
    formState: { errors: resetErrors },
  } = useForm({
    resolver: zodResolver(forgotPasswordConfirmSchema),
    shouldFocusError: false,
    defaultValues: { code: '', newPassword: '' },
  });

  const activeErrors = step === 'REQUEST' ? emailErrors : resetErrors;
  const fieldErrorList = Object.entries(activeErrors).map(([field, err]) => ({
    fieldId: `fp-${field}`,
    message: err.message,
  }));

  const focusSummary = () => {
    window.setTimeout(() => {
      errorSummaryRef.current?.focus();
    }, 0);
  };

  const onRequestCode = async (values) => {
    setServerError('');
    setSubmitting(true);
    try {
      const res = await forgotPassword(values);
      setTargetEmail(values.email.trim());
      setMockHintCode(res?.mockHintCode || '');
      setStep('CONFIRM');
    } catch (err) {
      setServerError(
        err?.message || 'We could not send a reset code. Check the email address and try again.'
      );
      focusSummary();
    } finally {
      setSubmitting(false);
    }
  };

  const onConfirmReset = async (values) => {
    setServerError('');
    setSubmitting(true);
    try {
      await confirmForgotPassword({
        email: targetEmail,
        code: values.code,
        newPassword: values.newPassword,
      });
      setStep('DONE');
    } catch (err) {
      setServerError(
        err?.message || 'We could not reset your password. Check the code and try again.'
      );
      focusSummary();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicLayout
      breadcrumbs={[
        { label: 'Home', to: '/' },
        { label: 'Sign in', to: '/login' },
        { label: 'Reset password' },
      ]}
    >
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="rounded border border-border bg-surface p-6">
          <h1 className="text-28 font-bold text-ink-900">Reset your password</h1>
          <p className="mt-1.5 text-16 text-text-secondary">
            {step === 'REQUEST' &&
              'Enter your registered email address. If an account exists, a 6-digit reset code will be sent.'}
            {step === 'CONFIRM' &&
              `Enter the 6-digit reset code sent to ${targetEmail} and choose a new password.`}
            {step === 'DONE' &&
              'Your password has been updated. You can now sign in with your new password.'}
          </p>

          {(serverError || fieldErrorList.length > 0) && (
            <div className="mt-5">
              <ErrorBanner
                ref={errorSummaryRef}
                title="There is a problem"
                message={serverError}
                errors={fieldErrorList}
              />
            </div>
          )}

          {step === 'REQUEST' && (
            <form
              onSubmit={handleEmailSubmit(onRequestCode, focusSummary)}
              noValidate
              className="mt-6 space-y-5"
            >
              <Input
                id="fp-email"
                type="email"
                label="Registered email address"
                autoComplete="email"
                required
                error={emailErrors.email?.message}
                {...registerEmail('email')}
              />
              <div className="flex flex-wrap items-center gap-4">
                <Button type="submit" variant="primary" loading={submitting}>
                  Send reset code
                </Button>
                <Link
                  to="/login"
                  className="text-16 text-ink-900 underline hover:text-ink-700"
                >
                  Back to sign in
                </Link>
              </div>
            </form>
          )}

          {step === 'CONFIRM' && (
            <form
              onSubmit={handleResetSubmit(onConfirmReset, focusSummary)}
              noValidate
              className="mt-6 space-y-5"
            >
              {isMockMode && mockHintCode && (
                <div
                  role="status"
                  className="rounded border border-border border-l-4 border-l-ink-900 bg-ink-100 p-3.5 text-14 text-ink-900"
                >
                  Local mock mode: use reset code{' '}
                  <span className="font-mono font-semibold">{mockHintCode}</span>.
                </div>
              )}

              <Input
                id="fp-code"
                type="text"
                inputMode="numeric"
                label="6-digit reset code"
                required
                inputClassName="font-mono tracking-widest max-w-xs"
                error={resetErrors.code?.message}
                {...registerReset('code')}
              />

              <Input
                id="fp-newPassword"
                type="password"
                label="New password"
                hint="At least 8 characters, including one uppercase letter and one number."
                autoComplete="new-password"
                required
                error={resetErrors.newPassword?.message}
                {...registerReset('newPassword')}
              />

              <div className="flex flex-wrap items-center gap-4">
                <Button type="submit" variant="primary" loading={submitting}>
                  Update password
                </Button>
                <button
                  type="button"
                  onClick={() => {
                    setStep('REQUEST');
                    setServerError('');
                  }}
                  className="text-16 text-ink-900 underline hover:text-ink-700"
                >
                  Use a different email
                </button>
              </div>
            </form>
          )}

          {step === 'DONE' && (
            <div className="mt-6 space-y-4">
              <div
                role="status"
                className="rounded border border-border border-l-4 border-l-signal-normal bg-signal-normal-bg p-4 text-16 text-signal-normal-text"
              >
                Password reset complete for {targetEmail}.
              </div>
              <Link
                to="/login"
                className="inline-flex min-h-[44px] items-center rounded bg-ink-900 px-5 py-2.5 text-16 font-medium text-white hover:bg-ink-700"
              >
                Return to sign in
              </Link>
            </div>
          )}
        </div>
      </div>
    </PublicLayout>
  );
}
