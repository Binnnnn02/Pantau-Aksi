import React from "react";

const lifecycleConfig = {
  AKTIF: {
    label: "Sedang Berlangsung",
    className:
      "bg-red-50 text-red-700 border-red-200",
    dot: "bg-red-500",
  },

  TERKENDALI: {
    label: "Masih Dipantau",
    className:
      "bg-blue-50 text-blue-700 border-blue-200",
    dot: "bg-blue-500",
  },

  SELESAI: {
    label: "Kejadian Selesai",
    className:
      "bg-emerald-50 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-500",
  },

  DIARSIPKAN: {
    label: "Diarsipkan",
    className:
      "bg-slate-100 text-slate-600 border-slate-200",
    dot: "bg-slate-500",
  },
};

export default function LifecycleBadge({
  lifecycle = "AKTIF",
}) {
  const config =
    lifecycleConfig[lifecycle] ||
    lifecycleConfig.AKTIF;

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${config.className}`}
    >
      <span
        className={`h-2 w-2 rounded-full ${config.dot}`}
      />

      {config.label}
    </span>
  );
}