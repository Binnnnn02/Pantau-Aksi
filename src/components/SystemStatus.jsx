import React, { useEffect, useState } from 'react';
import {
  Wifi,
  WifiOff,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
} from 'lucide-react';

export default function SystemStatus({
  loading = false,
  refreshing = false,
  error = null,
  lastSynced = null,
  onRefresh,
}) {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  let status = {
    label: 'Online',
    description: 'Terhubung dan data siap digunakan',
    dot: 'bg-emerald-500',
    text: 'text-emerald-700',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    icon: <Wifi className="w-4 h-4" />,
  };

  // Prioritas: error > offline > sinkronisasi > online
  if (error) {
    status = {
      label: 'Gangguan',
      description: 'Terjadi masalah saat mengambil data',
      dot: 'bg-red-500',
      text: 'text-red-700',
      bg: 'bg-red-50',
      border: 'border-red-200',
      icon: <AlertTriangle className="w-4 h-4" />,
    };
  } else if (!isOnline) {
    status = {
      label: 'Offline',
      description: 'Tidak ada koneksi internet',
      dot: 'bg-red-500',
      text: 'text-red-700',
      bg: 'bg-red-50',
      border: 'border-red-200',
      icon: <WifiOff className="w-4 h-4" />,
    };
  } else if (loading || refreshing) {
    status = {
      label: 'Sinkronisasi',
      description: 'Memperbarui data terbaru',
      dot: 'bg-amber-400',
      text: 'text-amber-700',
      bg: 'bg-amber-50',
      border: 'border-amber-200',
      icon: <RefreshCw className="w-4 h-4 animate-spin" />,
    };
  }

  const isSyncing = loading || refreshing;

  return (
    <div className="absolute top-3 right-3 z-[900]">
      <div
        className={`min-w-[210px] rounded-xl border shadow-lg backdrop-blur ${status.bg}/95 ${status.border}`}
      >
        <button
          onClick={() => setIsOpen((prev) => !prev)}
          className="w-full flex items-center justify-between gap-3 px-3 py-2.5"
          aria-expanded={isOpen}
        >
          <div className="flex items-center gap-2">
            <span
              className={`w-2.5 h-2.5 rounded-full ${status.dot} ${
                isOnline && !isSyncing && !error
                  ? 'animate-pulse'
                  : ''
              }`}
            />

            <span className={`text-sm font-semibold ${status.text}`}>
              {status.label}
            </span>
          </div>

          {isOpen ? (
            <ChevronUp className="w-4 h-4 text-slate-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-500" />
          )}
        </button>

        {isOpen && (
          <div className="border-t border-inherit px-3 py-3">
            <div className={`flex items-center gap-2 ${status.text}`}>
              {status.icon}

              <div>
                <p className="text-xs font-medium">
                  Status Sistem
                </p>

                <p className="text-[11px] text-slate-500 mt-0.5">
                  {status.description}
                </p>
              </div>
            </div>

            <div className="mt-3 pt-3 border-t border-slate-200/70 space-y-2">
              {/* Status internet */}
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-500">
                  Internet
                </span>

                <span
                  className={
                    isOnline
                      ? 'font-medium text-emerald-600'
                      : 'font-medium text-red-600'
                  }
                >
                  {isOnline ? 'Terhubung' : 'Terputus'}
                </span>
              </div>

              {/* Status data */}
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-500">
                  Data
                </span>

                <span
                  className={
                    error
                      ? 'font-medium text-red-600'
                      : isSyncing
                      ? 'font-medium text-amber-600'
                      : 'font-medium text-emerald-600'
                  }
                >
                  {error
                    ? 'Gagal dimuat'
                    : isSyncing
                    ? 'Memperbarui...'
                    : 'Siap'}
                </span>
              </div>

              {/* Waktu sinkronisasi terakhir */}
              {lastSynced && (
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-500">
                    Sinkron terakhir
                  </span>

                  <span className="font-medium text-slate-700">
                    {lastSynced.toLocaleTimeString('id-ID', {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })}
                  </span>
                </div>
              )}
            </div>

            {/* Tombol refresh manual */}
            {onRefresh && (
              <button
                onClick={onRefresh}
                disabled={isSyncing}
                className="mt-3 w-full flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${
                    isSyncing ? 'animate-spin' : ''
                  }`}
                />

                {isSyncing
                  ? 'Memperbarui...'
                  : 'Perbarui sekarang'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}