import React, { useState } from "react";
import MapComponent from "../components/MapComponent";
import IncidentSidebar from "../components/IncidentSidebar";
import LatestUpdateBanner from "../components/LatestUpdateBanner";
import SystemStatus from "../components/SystemStatus";
import { useIncidents } from "../hooks/useIncidents";

export default function PublicMap() {
  const {
    incidents,
    loading,
    refreshing,
    error,
    lastSynced,
    refetch,
  } = useIncidents();

  const [selectedIncident, setSelectedIncident] = useState(null);

  return (
    <div className="flex flex-1 min-h-0">
      <IncidentSidebar
        incidents={incidents}
        selectedId={selectedIncident?.id}
        onSelect={setSelectedIncident}
      />

      <div className="flex-1 relative min-h-0">
        <LatestUpdateBanner incidents={incidents} />

        <SystemStatus
          loading={loading}
          refreshing={refreshing}
          error={error}
          lastSynced={lastSynced}
          onRefresh={refetch}
        />

        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-[1001]">
            <p className="text-sm font-medium text-slate-600 animate-pulse">
              Memuat kondisi area...
            </p>
          </div>
        )}

        {error && !loading && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-[1001] max-w-md w-[calc(100%-2rem)]">
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 shadow-lg">
              <p className="text-sm font-semibold text-red-700">
                Gagal memperbarui data
              </p>

              <p className="mt-1 text-xs text-red-600">
                {error}
              </p>

              <button
                onClick={refetch}
                className="mt-2 text-xs font-semibold text-red-700 hover:text-red-900"
              >
                Coba lagi
              </button>
            </div>
          </div>
        )}

        <MapComponent
          incidents={incidents}
          selectedIncident={selectedIncident}
        />
      </div>
    </div>
  );
}