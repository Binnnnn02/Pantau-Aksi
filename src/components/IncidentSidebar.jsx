import React from "react";
import StatusBadge from "./StatusBadge";
import UpdateAge from "./UpdateAge";
import { formatWIB } from "../utils/timeUtils";
import LifecycleBadge from "./LifecycleBadge";

export default function IncidentSidebar({
  incidents = [],
  selectedId,
  onSelect,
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
            <button
              key={item.id}
              onClick={() => onSelect(item)}
              className={`w-full text-left p-4 border-b transition-all hover:bg-slate-50 ${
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
            </button>
          ))
        )}
      </div>
    </aside>
  );
}