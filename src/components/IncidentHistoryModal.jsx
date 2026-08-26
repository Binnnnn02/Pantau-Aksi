import React, { useEffect, useState } from 'react';
import { X, History, ArrowRight, Clock } from 'lucide-react';
import { supabase } from '../lib/supabase';
import StatusBadge from './StatusBadge';
import LifecycleBadge from './LifecycleBadge';
import { formatWIB } from '../utils/timeUtils';

export default function IncidentHistoryModal({ incident, onClose, isAdmin = false }) {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!incident) return;

    let cancelled = false;

    async function loadHistory() {
      setLoading(true);
      setError(null);

      // Admin baca langsung dari tabel (dapat email admin yang mengubah).
      // Publik baca dari view yang sudah menyembunyikan data admin.
      const table = isAdmin ? 'incident_updates' : 'incident_updates_public';

      const { data, error: fetchError } = await supabase
        .from(table)
        .select('*')
        .eq('incident_id', incident.id)
        .order('created_at', { ascending: false });

      if (cancelled) return;

      if (fetchError) {
        setError(fetchError.message);
      } else {
        setEntries(data || []);
      }
      setLoading(false);
    }

    loadHistory();
    return () => {
      cancelled = true;
    };
  }, [incident, isAdmin]);

  if (!incident) return null;

  return (
    <div className="fixed inset-0 z-[1300] flex items-end sm:items-center justify-center bg-slate-900/40 backdrop-blur-sm p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-lg sm:rounded-xl rounded-t-2xl shadow-2xl max-h-[85vh] flex flex-col">
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-blue-600">
              <History className="w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-wide">Riwayat Perubahan</span>
            </div>
            <h3 className="mt-1 font-bold text-slate-900 truncate">{incident.title}</h3>
          </div>
          <button
            onClick={onClose}
            className="shrink-0 p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
            aria-label="Tutup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 px-5 py-4">
          {loading && (
            <p className="text-sm text-slate-500 text-center py-8">Memuat riwayat...</p>
          )}

          {!loading && error && (
            <p className="text-sm text-red-600 text-center py-8">Gagal memuat riwayat: {error}</p>
          )}

          {!loading && !error && entries.length === 0 && (
            <p className="text-sm text-slate-500 text-center py-8">Belum ada riwayat perubahan untuk kejadian ini.</p>
          )}

          {!loading && !error && entries.length > 0 && (
            <ol className="relative border-l-2 border-slate-100 ml-2 space-y-6">
              {entries.map((entry) => (
                <li key={entry.id} className="ml-4">
                  <span className="absolute -left-[7px] mt-1.5 w-3 h-3 rounded-full bg-blue-500 border-2 border-white shadow" />

                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Clock className="w-3 h-3" />
                    {formatWIB(entry.created_at)}
                  </div>

                  <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                    {entry.previous_status ? (
                      <>
                        <StatusBadge status={entry.previous_status} />
                        <ArrowRight className="w-3 h-3 text-slate-400" />
                      </>
                    ) : (
                      <span className="text-[11px] font-semibold text-slate-500 uppercase">Dibuat</span>
                    )}
                    <StatusBadge status={entry.new_status} />
                  </div>

                  {entry.new_lifecycle && entry.previous_lifecycle !== entry.new_lifecycle && (
                    <div className="mt-1.5">
                      <LifecycleBadge lifecycle={entry.new_lifecycle} />
                    </div>
                  )}

                  {entry.notes && (
                    <p className="mt-1.5 text-sm text-slate-600">{entry.notes}</p>
                  )}

                  {isAdmin && entry.changed_by_email && (
                    <p className="mt-1 text-[11px] text-slate-400">oleh {entry.changed_by_email}</p>
                  )}
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </div>
  );
}
