import React, { useEffect } from 'react';
import { Bell, X, MapPin, ArrowRight } from 'lucide-react';
import StatusBadge from './StatusBadge';

const AUTO_DISMISS_MS = 8000;

function NotificationCard({ notif, onDismiss, onClick }) {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(notif.id), AUTO_DISMISS_MS);
    return () => clearTimeout(timer);
  }, [notif.id, onDismiss]);

  let headline = 'Ada pembaruan kejadian';
  if (notif.type === 'new') headline = 'Titik kejadian baru ditambahkan';
  else if (notif.type === 'status') headline = 'Status kejadian berubah';
  else if (notif.type === 'lifecycle') headline = 'Kejadian diperbarui';

  return (
    <div
      onClick={onClick}
      className="pointer-events-auto w-80 max-w-[calc(100vw-2rem)] bg-white rounded-xl border border-slate-200 shadow-xl p-3 cursor-pointer hover:border-blue-300 transition animate-[fadeIn_0.2s_ease-out]"
    >
      <div className="flex items-start gap-2.5">
        <div className="mt-0.5 shrink-0 w-7 h-7 rounded-full bg-blue-50 flex items-center justify-center">
          <Bell className="w-3.5 h-3.5 text-blue-600" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold uppercase tracking-wide text-blue-600">{headline}</p>
          <p className="mt-0.5 text-sm font-semibold text-slate-800 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-400" />
            <span className="truncate">{notif.title}</span>
          </p>

          <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
            {notif.type === 'status' && (
              <>
                <StatusBadge status={notif.previousStatus} />
                <ArrowRight className="w-3 h-3 text-slate-400" />
                <StatusBadge status={notif.newStatus} />
              </>
            )}
            {notif.type === 'new' && <StatusBadge status={notif.newStatus} />}
            {notif.type === 'lifecycle' && (
              <span className="text-xs text-slate-500">
                {notif.previousLifecycle} → <strong>{notif.newLifecycle}</strong>
              </span>
            )}
          </div>
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onDismiss(notif.id);
          }}
          className="shrink-0 p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
          aria-label="Tutup notifikasi"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

export default function NotificationToastStack({ notifications = [], onDismiss, onNotifClick }) {
  if (notifications.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[1200] flex flex-col-reverse gap-2 pointer-events-none">
      {notifications.map((notif) => (
        <NotificationCard
          key={notif.id}
          notif={notif}
          onDismiss={onDismiss}
          onClick={() => onNotifClick && onNotifClick(notif)}
        />
      ))}
    </div>
  );
}
