import React from "react";
import StatusBadge from "./StatusBadge";
import UpdateAge from "./UpdateAge";
import { formatWIB } from "../utils/timeUtils";
import LifecycleBadge from "./LifecycleBadge";
import { Navigation, History } from "lucide-react";

export default function IncidentSidebar({
  incidents = [],
  selectedId,
  onSelect,
  onShowHistory,
}) {
  const sortedIncidents = [...incidents].sort((a, b) => {
    const timeA = new Date(a.last_updated || 0).getTime();
    const timeB = new Date(b.last_updated || 0).getTime();

    return timeB - timeA;
  });

  return (
    <aside className="hidden lg:flex w-80 border-r bg-white flex-col shrink-0">
      {/* Header */}
      <div className="px-4 py-3 border-b shrink-0">
        <h2 className="font-bold text-slate-800">
          Daftar Kejadian
        </h2>

        <p className="text-xs text-slate-500 mt-1">
          {sortedIncidents.length} lokasi aktif
        </p>
      </div>

      {/* Daftar kejadian */}
      <div className="overflow-y-auto flex-1">
        {sortedIncidents.length === 0 ? (
          <div className="p-6 text-center text-sm text-slate-500">
            Belum ada kejadian aktif.
          </div>
        ) : (
          sortedIncidents.map((item) => (
            <div
              key={item.id}
              role="button"
              tabIndex={0}
              onClick={() => onSelect(item)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') onSelect(item);
              }}
              className={`w-full text-left p-4 border-b transition-all hover:bg-slate-50 cursor-pointer ${
                selectedId === item.id
                  ? "bg-blue-50 border-l-4 border-l-blue-600"
                  : "border-l-4 border-l-transparent"
              }`}
            >
              {/* Nama lokasi */}
              <div className="font-semibold text-slate-800">
                {item.location_name || item.title || "Lokasi tidak diketahui"}
              </div>

              {/* Status */}
              <div className="mt-2">
                <StatusBadge status={item.status} />
              </div>

              <div className="mt-2">
  <LifecycleBadge
    lifecycle={item.lifecycle}
  />
</div>

              {/* Deskripsi */}
              {item.description && (
                <p className="mt-2 text-sm text-slate-600 line-clamp-2">
                  {item.description}
                </p>
              )}

              {/* Waktu */}
              <div className="mt-3 pt-2 border-t border-slate-100">
                <p className="text-xs text-slate-400">
                  {formatWIB(item.last_updated)}
                </p>

                <div className="mt-1">
                  <UpdateAge
                    lastUpdated={item.last_updated}
                    compact
                  />
                </div>
              </div>

              {/* Detail tambahan saat item dipilih */}
              {selectedId === item.id && (
                <div className="mt-3 pt-3 border-t border-slate-100 space-y-2" onClick={(e) => e.stopPropagation()}>
                  {item.alternative_route && (
                    <div className="rounded-lg bg-blue-50 border border-blue-100 p-2.5">
                      <p className="text-[11px] font-semibold text-blue-700 flex items-center gap-1">
                        <Navigation className="w-3 h-3" /> Rute Alternatif Disarankan
                      </p>
                      <p className="mt-1 text-xs text-blue-800">{item.alternative_route}</p>
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(item.alternative_route)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 inline-block text-[11px] font-semibold text-blue-700 hover:text-blue-900 underline"
                      >
                        Buka rute di Google Maps
                      </a>
                    </div>
                  )}

                  {onShowHistory && (
                    <button
                      onClick={() => onShowHistory(item)}
                      className="w-full flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-700 border border-slate-200 hover:border-blue-200 hover:bg-blue-50 rounded-lg py-1.5 transition"
                    >
                      <History className="w-3.5 h-3.5" /> Lihat Riwayat Perubahan
                    </button>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </aside>
  );
}