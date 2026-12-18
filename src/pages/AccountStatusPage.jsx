import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { isSuspendedAccount } from '../utils/permissions';
import { PublicLayout } from '../components/layout/PublicLayout';
import { Button } from '../components/common/Button';

export function AccountStatusPage() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const suspended = isSuspendedAccount(user);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <PublicLayout
      breadcrumbs={[
        { label: 'Home', to: '/' },
        { label: suspended ? 'Account suspended' : 'Account pending approval' },
      ]}
    >
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded border border-border border-l-4 border-l-signal-high bg-surface p-6">
          <p className="font-mono text-14 font-semibold uppercase tracking-wide text-text-secondary">
            {suspended ? 'Account status: Suspended' : 'Account status: Pending approval'}
          </p>
          <h1 className="mt-1 text-28 font-bold text-ink-900">
            {suspended ? 'Account suspended' : 'Account pending approval'}
          </h1>
          <p className="mt-2 text-16 text-text-primary">
            {suspended
              ? 'Your ResQLink account has been suspended by an administrator. Portal access and operational actions are disabled.'
              : 'Your volunteer registration is awaiting administrator review and approval. You will gain assignment access once approved.'}
          </p>
          <p className="mt-3 text-14 text-text-secondary">
            For life-threatening emergencies, call 112 first. Support contact: desk@resqlink.in
          </p>
          <div className="mt-6">
            <Button variant="secondary" onClick={handleSignOut}>
              Sign out
            </Button>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
