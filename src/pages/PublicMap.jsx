import React, { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import MapComponent from '../components/MapComponent';
import IncidentSidebar from '../components/IncidentSidebar';
import { useIncidents } from '../hooks/useIncidents';
import LatestUpdateBanner from '../components/LatestUpdateBanner';

export default function PublicMap() {
  const { incidents, loading, refetch } = useIncidents();

  const [selectedIncident, setSelectedIncident] = useState(null);

  return (
    <div className="flex flex-1 min-h-0 flex-col">
      {/* Toolbar */}
      <div className="bg-white border-b shadow-sm px-4 py-2 flex flex-wrap items-center justify-between gap-2 z-10 shrink-0">
        <div className="flex items-center gap-4 overflow-x-auto text-xs">
          <span className="font-semibold text-slate-700">
            Kondisi Area
          </span>

          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            Normal
          </span>

          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
            Ada Aksi
          </span>

          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500"></span>
            Mobilitas Terganggu
          </span>

          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-red-600"></span>
            Hindari
          </span>

          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-zinc-900"></span>
            Ditutup
          </span>
        </div>

        <button
          onClick={refetch}
          className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 transition px-3 py-1.5 rounded-lg text-sm"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* Body */}
      <div className="flex flex-1 min-h-0">
        <IncidentSidebar
          incidents={incidents}
          selectedId={selectedIncident?.id}
          onSelect={setSelectedIncident}
        />

        <div className="flex-1 relative min-h-0">
  <LatestUpdateBanner incidents={incidents} />

  {loading && (
    <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-20">
      <p className="text-sm font-medium text-slate-600 animate-pulse">
        Memuat peta kondisi area...
      </p>
    </div>
  )}

  <MapComponent
    incidents={incidents}
    selectedIncident={selectedIncident}
  />
</div>
      </div>
    </div>
  );
}