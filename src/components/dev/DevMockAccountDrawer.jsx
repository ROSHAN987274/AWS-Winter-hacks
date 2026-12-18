import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { authService } from '../../services/authService';
import { ROLE_LABELS } from '../../utils/constants';
import { getHomeRouteForUser } from '../../utils/permissions';

export default function DevMockAccountDrawer({ portalKind = 'public', onPrefill }) {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  if (!import.meta.env.DEV || import.meta.env.VITE_USE_MOCKS === 'false') {
    return null;
  }

  const accounts = authService.getDevPortalUsers(portalKind);

  const handleQuickSignIn = async (email) => {
    const signedIn = await signIn({ email, password: 'Resqlink2026' });
    setOpen(false);
    navigate(getHomeRouteForUser(signedIn), { replace: true });
  };

  return (
    <div className="fixed bottom-3 right-3 z-40">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="min-h-[36px] rounded border border-ink-900 bg-ink-900 px-3 py-1.5 font-mono text-14 text-white shadow-popover hover:bg-ink-700"
        >
          Dev: mock accounts
        </button>
      ) : (
        <div
          role="region"
          aria-label="Developer mock account switcher"
          className="w-80 rounded border border-border bg-surface p-3 shadow-popover"
        >
          <div className="flex items-center justify-between border-b border-border pb-2">
            <span className="font-mono text-14 font-semibold uppercase text-ink-900">
              Dev role switcher ({portalKind})
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-14 text-ink-900 underline"
            >
              Close
            </button>
          </div>
          <ul className="mt-2 divide-y divide-border text-14">
            {accounts.map((acc) => (
              <li key={acc.id} className="flex items-center justify-between gap-2 py-2">
                <div className="min-w-0">
                  <p className="font-mono text-14 font-semibold text-ink-900">
                    {ROLE_LABELS[acc.role] || acc.role}
                  </p>
                  <p className="truncate text-14 text-text-secondary">{acc.fullName}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  {onPrefill && (
                    <button
                      type="button"
                      onClick={() => {
                        onPrefill(acc.email);
                        setOpen(false);
                      }}
                      className="rounded border border-border-input px-2 py-1 text-14 text-ink-900 hover:bg-paper-200"
                    >
                      Fill
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleQuickSignIn(acc.email)}
                    className="rounded bg-ink-900 px-2 py-1 text-14 text-white hover:bg-ink-700"
                  >
                    Sign in
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
