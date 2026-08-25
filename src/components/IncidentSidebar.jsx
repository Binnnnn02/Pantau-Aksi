import React from "react";
import StatusBadge from "./StatusBadge";
import { formatWIB } from "../utils/timeUtils";

export default function IncidentSidebar({
  incidents = [],
  selectedId,
  onSelect,
}) {
  return (
    <aside className="hidden lg:flex w-80 border-r bg-white flex-col">
      <div className="px-4 py-3 border-b">
        <h2 className="font-bold text-slate-800">
          Daftar Kejadian
        </h2>

        <p className="text-xs text-slate-500 mt-1">
          {incidents.length} lokasi aktif
        </p>
      </div>

      <div className="overflow-y-auto flex-1">
        {incidents.map((item) => (
          <button
            key={item.id}
            onClick={() => onSelect(item)}
            className={`w-full text-left p-4 border-b transition hover:bg-slate-50 ${
              selectedId === item.id
                ? "bg-blue-50 border-l-4 border-l-blue-600"
                : ""
            }`}
          >
            <div className="font-semibold text-slate-800">
              {item.location_name}
            </div>

            <div className="mt-2">
              <StatusBadge status={item.status} />
            </div>

            <p className="mt-2 text-sm text-slate-600 line-clamp-2">
              {item.description}
            </p>

            <p className="mt-2 text-xs text-slate-400">
              {formatWIB(item.last_updated)}
            </p>
          </button>
        ))}
      </div>
    </aside>
  );
}