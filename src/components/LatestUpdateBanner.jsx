import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  X,
  Bell,
} from 'lucide-react';
import { formatWIB } from '../utils/timeUtils';

export default function LatestUpdateBanner({ incidents = [] }) {
  const [isClosed, setIsClosed] = useState(false);

  const latestIncident = [...incidents]
    .filter((incident) => incident.last_updated)
    .sort(
      (a, b) =>
        new Date(b.last_updated).getTime() -
        new Date(a.last_updated).getTime()
    )[0];

  // Banner ditutup, tampilkan tombol kecil untuk membukanya lagi
  if (isClosed) {
    return (
      <button
        onClick={() => setIsClosed(false)}
        className="absolute top-3 left-1/2 -translate-x-1/2 z-[900] flex items-center gap-2 bg-white/95 backdrop-blur border border-slate-200 shadow-lg rounded-full px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-all"
        title="Tampilkan update terbaru"
      >
        <Bell className="w-4 h-4" />
        Tampilkan update
      </button>
    );
  }

  if (!latestIncident) {
    return (
      <div className="absolute top-3 left-1/2 -translate-x-1/2 z-[900] w-[calc(100%-2rem)] max-w-xl">
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white/95 px-4 py-3 shadow-lg backdrop-blur">
          <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />

          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-slate-800">
              Belum ada pembaruan kejadian
            </p>

            <p className="text-xs text-slate-500">
              Data akan muncul saat informasi tersedia.
            </p>
          </div>

          <button
            onClick={() => setIsClosed(true)}
            className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
            title="Tutup banner"
            aria-label="Tutup banner"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  const isDanger =
    latestIncident.status === 'Merah' ||
    latestIncident.status === 'Hitam';

  return (
    <div className="absolute top-3 left-1/2 -translate-x-1/2 z-[900] w-[calc(100%-2rem)] max-w-xl">
      <div
        className={`rounded-xl border px-4 py-3 shadow-lg backdrop-blur ${
          isDanger
            ? 'border-red-200 bg-red-50/95'
            : 'border-amber-200 bg-amber-50/95'
        }`}
      >
        <div className="flex items-start gap-3">
          <AlertTriangle
            className={`w-5 h-5 mt-0.5 shrink-0 ${
              isDanger ? 'text-red-600' : 'text-amber-600'
            }`}
          />

          <div className="min-w-0 flex-1">
            <p
              className={`text-xs font-bold tracking-wide ${
                isDanger ? 'text-red-700' : 'text-amber-700'
              }`}
            >
              UPDATE TERBARU
            </p>

            <p className="mt-1 text-sm font-semibold text-slate-900">
              {latestIncident.title}
            </p>

            <p className="mt-1 text-xs text-slate-600">
              Status saat ini: {latestIncident.status}
            </p>

            <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
              <Clock className="w-3.5 h-3.5" />
              {formatWIB(latestIncident.last_updated)}
            </div>
          </div>

          <button
            onClick={() => setIsClosed(true)}
            className={`shrink-0 p-1 rounded-md transition ${
              isDanger
                ? 'text-red-400 hover:text-red-700 hover:bg-red-100'
                : 'text-amber-500 hover:text-amber-700 hover:bg-amber-100'
            }`}
            title="Tutup banner"
            aria-label="Tutup banner"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}