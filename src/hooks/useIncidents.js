import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export function useIncidents() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [lastSynced, setLastSynced] = useState(null);

  const fetchIncidents = useCallback(
    async (showLoading = false) => {
      try {
        if (showLoading) {
          setLoading(true);
        } else {
          setRefreshing(true);
        }

        setError(null);

        const { data, error: fetchError } = await supabase
          .from("incidents")
          .select("*")
          .in("lifecycle", ["AKTIF", "TERKENDALI"])
          .order("last_updated", {
            ascending: false,
          });

        if (fetchError) {
          throw fetchError;
        }

        setIncidents(data || []);
        setLastSynced(new Date());
      } catch (err) {
        console.error(
          "Gagal mengambil data incidents:",
          err
        );

        setError(
          err.message || "Gagal memuat data kejadian"
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    // Load pertama
    fetchIncidents(true);

    // Refresh otomatis setiap 30 detik
    const interval = setInterval(() => {
      fetchIncidents(false);
    }, 30000);

    return () => {
      clearInterval(interval);
    };
  }, [fetchIncidents]);

  return {
    incidents,
    loading,
    refreshing,
    error,
    lastSynced,
    refetch: () => fetchIncidents(false),
  };
}