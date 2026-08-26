import React from 'react';

const statusConfig = {
  Hijau: {
    label: 'Normal',
    dot: 'bg-emerald-500',
    badge: 'bg-emerald-50 border-emerald-200 text-emerald-700',
  },

  Kuning: {
    label: 'Ada Aksi / Potensi Gangguan',
    dot: 'bg-amber-400',
    badge: 'bg-amber-50 border-amber-200 text-amber-700',
  },

  Oranye: {
    label: 'Mobilitas Terganggu',
    dot: 'bg-orange-500',
    badge: 'bg-orange-50 border-orange-200 text-orange-700',
  },

  Merah: {
    label: 'Hindari Area (Berbahaya)',
    dot: 'bg-red-600',
    badge: 'bg-red-50 border-red-200 text-red-700',
  },

  Hitam: {
    label: 'Akses Ditutup',
    dot: 'bg-zinc-900',
    badge: 'bg-zinc-100 border-zinc-300 text-zinc-800',
  },
};

export default function StatusBadge({ status }) {
  const cfg = statusConfig[status] || statusConfig.Hijau;

  return (
    <span
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-semibold ${cfg.badge}`}
    >
      <span
        className={`w-2.5 h-2.5 rounded-full shrink-0 ${cfg.dot}`}
      />

      <span>
        {status} - {cfg.label}
      </span>
    </span>
  );
}