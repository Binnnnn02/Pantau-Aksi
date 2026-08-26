import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabase";

const ACTIVE_LIFECYCLES = ["AKTIF", "TERKENDALI"];

export function useIncidents() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [lastSynced, setLastSynced] = useState(null);
  const [notifications, setNotifications] = useState([]);

  // Menyimpan snapshot data sebelumnya untuk dibandingkan (deteksi perubahan)
  const previousMapRef = useRef(new Map());
  const isFirstLoadRef = useRef(true);

  const pushNotification = useCallback((notif) => {
    const entry = { id: `${notif.incidentId}-${Date.now()}`, ...notif };
    setNotifications((prev) => [entry, ...prev].slice(0, 8));
  }, []);

  const dismissNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const detectChanges = useCallback(
    (freshData) => {
      const prevMap = previousMapRef.current;

      // Lewati notifikasi pada load pertama kali (tidak ada "sebelumnya" untuk dibandingkan)
      if (!isFirstLoadRef.current) {
        freshData.forEach((incident) => {
          const prev = prevMap.get(incident.id);

          if (!prev) {
            pushNotification({
              incidentId: incident.id,
              type: "new",
              title: incident.title,
              newStatus: incident.status,
            });
            return;
          }

          if (prev.status !== incident.status) {
            pushNotification({
              incidentId: incident.id,
              type: "status",
              title: incident.title,
              previousStatus: prev.status,
              newStatus: incident.status,
            });
          } else if (prev.lifecycle !== incident.lifecycle) {
            pushNotification({
              incidentId: incident.id,
              type: "lifecycle",
              title: incident.title,
              previousLifecycle: prev.lifecycle,
              newLifecycle: incident.lifecycle,
            });
          }
        });
      }

      const nextMap = new Map();
      freshData.forEach((incident) => nextMap.set(incident.id, incident));
      previousMapRef.current = nextMap;
      isFirstLoadRef.current = false;
    },
    [pushNotification]
  );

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
          .in("lifecycle", ACTIVE_LIFECYCLES)
          .order("last_updated", { ascending: false });

        if (fetchError) {
          throw fetchError;
        }

        const freshData = data || [];
        detectChanges(freshData);
        setIncidents(freshData);
        setLastSynced(new Date());
      } catch (err) {
        console.error("Gagal mengambil data incidents:", err);
        setError(err.message || "Gagal memuat data kejadian");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [detectChanges]
  );

  useEffect(() => {
    // Muat pertama kali
    fetchIncidents(true);

    // Realtime: langsung refresh begitu ada perubahan di tabel incidents
    const channel = supabase
      .channel("public:incidents")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "incidents" },
        () => {
          fetchIncidents(false);
        }
      )
      .subscribe();

    // Polling cadangan tiap 30 detik (kalau realtime putus / tertunda)
    const interval = setInterval(() => {
      fetchIncidents(false);
    }, 30000);

    return () => {
      clearInterval(interval);
      supabase.removeChannel(channel);
    };
  }, [fetchIncidents]);

  return {
    incidents,
    loading,
    refreshing,
    error,
    lastSynced,
    notifications,
    dismissNotification,
    refetch: () => fetchIncidents(false),
  };
}
