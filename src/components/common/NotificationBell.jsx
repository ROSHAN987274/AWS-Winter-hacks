import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { useNotifications } from '../../hooks/useNotifications';
import { formatDateTime } from '../../utils/formatters';

export function NotificationBell() {
  const { notifications, unreadCount, markAsRead, markAllAsRead, refetch } = useNotifications();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    const onClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onClickOutside);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((prev) => {
            const next = !prev;
            if (next) refetch();
            return next;
          });
        }}
        aria-expanded={open}
        aria-label={`Notifications (${unreadCount} unread)`}
        className="relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-control border border-ink-700 px-2.5 text-paper hover:bg-ink-700 hover:text-white"
      >
        <Bell size={18} strokeWidth={1.75} aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="ml-1.5 rounded-pill bg-rescue-red px-2 py-0.5 font-mono text-14 font-semibold leading-none text-white tabular-nums">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="region"
          aria-label="Notifications list"
          className="fixed left-4 right-4 top-28 z-40 overflow-hidden rounded-card border border-ink-200 bg-white text-ink-900 shadow-soft sm:absolute sm:left-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-80"
        >
          <div className="flex items-center justify-between gap-2 border-b border-ink-200 bg-sand px-4 py-3">
            <span className="font-mono text-14 font-semibold uppercase text-ink-900">
              Notifications ({unreadCount})
            </span>
            <div className="flex items-center gap-3">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllAsRead}
                  className="text-14 font-medium text-ink-900 underline"
                >
                  Mark all read
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-14 text-text-secondary underline"
              >
                Close
              </button>
            </div>
          </div>

          {notifications.length === 0 ? (
            <p className="p-4 text-14 text-text-secondary">
              No notifications recorded for your account.
            </p>
          ) : (
            <ul className="max-h-80 divide-y divide-border overflow-y-auto">
              {notifications.map((item) => (
                <li
                  key={item.id}
                  className={[
                    'p-3.5',
                    item.read ? 'bg-surface' : 'border-l-4 border-l-ink-900 bg-surface-muted',
                  ].join(' ')}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-14 font-semibold uppercase text-text-secondary">
                      {(item.category || 'UPDATE').replace(/_/g, ' ')}
                    </span>
                    <span className="font-mono text-14 text-text-muted tabular-nums">
                      {formatDateTime(item.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1 text-14 font-semibold text-ink-900">{item.title}</p>
                  <p className="mt-0.5 text-14 text-text-secondary">{item.message}</p>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    {item.emergencyId ? (
                      <Link
                        to={`/citizen/track/${item.emergencyId}`}
                        onClick={() => setOpen(false)}
                        className="text-14 font-medium text-ink-900 underline"
                      >
                        Track {item.emergencyId}
                      </Link>
                    ) : (
                      <span />
                    )}
                    {!item.read ? (
                      <button
                        type="button"
                        onClick={() => markAsRead(item.id)}
                        className="text-14 font-medium text-ink-900 underline"
                      >
                        Mark read
                      </button>
                    ) : (
                      <span className="font-mono text-14 text-text-muted">Read</span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
