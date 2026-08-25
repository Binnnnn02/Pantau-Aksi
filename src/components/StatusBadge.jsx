import React from 'react';

const statusConfig = {
  'Hijau': { label: 'Normal', bg: 'bg-emerald-500', text: 'Kondisi normal' },
  'Kuning': { label: 'Ada Aksi / Potensi Gangguan', bg: 'bg-amber-400', text: 'Potensi gangguan' },
  'Oranye': { label: 'Mobilitas Terganggu', bg: 'bg-orange-500', text: 'Kepadatan tinggi' },
  'Merah': { label: 'Hindari Area (Berbahaya)', bg: 'bg-red-600', text: 'Kondisi berbahaya' },
  'Hitam': { label: 'Akses Ditutup', bg: 'bg-zinc-900', text: 'Jalan ditutup' }
};

export default function StatusBadge({ status }) {
  const cfg = statusConfig[status] || statusConfig['Hijau'];
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium text-white shadow-sm">
      <span className={`w-2.5 h-2.5 rounded-full ${cfg.bg}`}></span>
      {status} - {cfg.label}
    </span>
  );
}
