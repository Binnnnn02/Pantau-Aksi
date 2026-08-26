import React, { useEffect, useRef } from 'react';
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
  useMapEvents,
  ZoomControl,
} from 'react-leaflet';
import L from 'leaflet';
import { Navigation, History } from 'lucide-react';
import StatusBadge from './StatusBadge';
import {
  calculateExpiration,
  formatWIB,
} from '../utils/timeUtils';

const getMarkerIcon = (status) => {
  const colors = {
    Hijau: '#10B981',
    Kuning: '#FBBF24',
    Oranye: '#F97316',
    Merah: '#DC2626',
    Hitam: '#18181B',
  };

  const color = colors[status] || '#3B82F6';

  return L.divIcon({
    className: 'custom-div-icon',
    html: `
      <div
        style="
          background-color: ${color};
          width: 20px;
          height: 20px;
          border-radius: 50%;
          border: 2px solid white;
          box-shadow: 0 2px 4px rgba(0,0,0,.3);
        "
      ></div>
    `,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
};

const pickedIcon = L.divIcon({
  className: 'custom-div-icon',
  html: `
    <div
      style="
        width: 26px;
        height: 26px;
        margin-left: -3px;
        margin-top: -3px;
      "
    >
      <svg
        viewBox="0 0 24 24"
        width="26"
        height="26"
        fill="#2563EB"
        stroke="white"
        stroke-width="1.5"
      >
        <path d="M12 2C7.6 2 4 5.6 4 10c0 5.4 7 11.5 7.3 11.8.2.2.4.2.6 0C12.3 21.5 20 15.4 20 10c0-4.4-3.6-8-8-8z" />
        <circle
          cx="12"
          cy="10"
          r="3"
          fill="white"
        />
      </svg>
    </div>
  `,
  iconSize: [26, 26],
  iconAnchor: [13, 26],
});

/*
 * Menangkap klik pada peta.
 * Dipakai ketika MapComponent berada dalam mode editable.
 */
function LocationPicker({ onLocationSelect }) {
  useMapEvents({
    click(e) {
      if (onLocationSelect) {
        onLocationSelect(
          e.latlng.lat,
          e.latlng.lng
        );
      }
    },
  });

  return null;
}

/*
 * Controller untuk memindahkan map ketika
 * user memilih incident dari sidebar.
 *
 * React-Leaflet v5:
 * Tidak menggunakan ref Marker untuk mengontrol map.
 */
function MapController({
  selectedIncident,
  markerRefs,
}) {
  const map = useMap();

  useEffect(() => {
    if (!selectedIncident) {
      return;
    }

    const {
      latitude,
      longitude,
      id,
    } = selectedIncident;

    if (
      typeof latitude !== 'number' ||
      typeof longitude !== 'number'
    ) {
      return;
    }

    /*
     * Pindahkan map ke lokasi incident.
     */
    map.flyTo(
      [latitude, longitude],
      16,
      {
        animate: true,
        duration: 0.8,
      }
    );

    /*
     * Tunggu animasi flyTo selesai,
     * kemudian buka popup marker yang dipilih.
     */
    const handleMoveEnd = () => {
      const marker = markerRefs.current[id];

      if (marker) {
        marker.openPopup();
      }

      map.off('moveend', handleMoveEnd);
    };

    map.on('moveend', handleMoveEnd);

    return () => {
      map.off('moveend', handleMoveEnd);
    };
  }, [selectedIncident, map, markerRefs]);

  return null;
}

export default function MapComponent({
  incidents = [],
  editable = false,
  pickedLocation = null,
  onLocationSelect,
  selectedIncident = null,
  onShowHistory,
}) {
  const jakartaCenter =
    pickedLocation || [-6.2088, 106.8456];

  /*
   * Menyimpan instance Leaflet Marker.
   *
   * Contoh:
   * markerRefs.current[123] = markerInstance
   */
  const markerRefs = useRef({});

  return (
    <div className="w-full h-full relative z-0">
      {editable && (
        <div className="absolute top-2 left-1/2 -translate-x-1/2 z-[1000] bg-white/95 border shadow px-3 py-1.5 rounded-full text-[11px] font-medium text-slate-700 pointer-events-none">
          Klik pada peta untuk menandai lokasi
        </div>
      )}

      <MapContainer
        center={jakartaCenter}
        zoom={12}
        zoomControl={false}
        style={{
          width: '100%',
          height: '100%',
        }}
      >
        <ZoomControl position="bottomleft" />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapController
          selectedIncident={selectedIncident}
          markerRefs={markerRefs}
        />

        {editable && (
          <LocationPicker
            onLocationSelect={onLocationSelect}
          />
        )}

        {editable && pickedLocation && (
          <Marker
            position={pickedLocation}
            icon={pickedIcon}
          />
        )}

        {incidents.map((incident) => {
          const expiration =
            calculateExpiration(
              incident.last_updated
            );

          return (
            <Marker
              key={incident.id}
              position={[
                incident.latitude,
                incident.longitude,
              ]}
              icon={getMarkerIcon(
                incident.status
              )}
              ref={(marker) => {
                if (marker) {
                  markerRefs.current[
                    incident.id
                  ] = marker;
                }
              }}
            >
              <Popup>
                <div className="p-1 space-y-2 min-w-[220px]">
                  <h3 className="font-bold text-slate-900 text-sm">
                    {incident.title}
                  </h3>

                  <StatusBadge
                    status={incident.status}
                  />

                  <p className="text-xs text-slate-600">
                    {incident.description}
                  </p>

                  <div className="border-t pt-2 space-y-1 text-[11px] text-slate-500">
                    <div>
                      <strong>
                        Update Terakhir:
                      </strong>{' '}
                      {formatWIB(
                        incident.last_updated
                      )}
                    </div>

                    <div>
                      <strong>
                        Tingkat Kepercayaan:
                      </strong>{' '}
                      {incident.confidence_level}
                    </div>

                    <div>
                      <strong>
                        Status Informasi:
                      </strong>{' '}
                      <span
                        className={`px-1.5 py-0.5 rounded border text-[10px] ${expiration.color}`}
                      >
                        {expiration.text}
                      </span>
                    </div>
                  </div>

                  {incident.alternative_route && (
                    <div className="rounded-lg bg-blue-50 border border-blue-100 p-2">
                      <p className="text-[11px] font-semibold text-blue-700 flex items-center gap-1">
                        <Navigation className="w-3 h-3" /> Rute Alternatif Disarankan
                      </p>
                      <p className="mt-0.5 text-xs text-blue-800">{incident.alternative_route}</p>
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(incident.alternative_route)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:text-blue-900 underline"
                      >
                        Buka rute di Google Maps
                      </a>
                    </div>
                  )}

                  {onShowHistory && (
                    <button
                      onClick={() => onShowHistory(incident)}
                      className="w-full flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-700 border border-slate-200 hover:border-blue-200 hover:bg-blue-50 rounded-lg py-1.5 transition"
                    >
                      <History className="w-3.5 h-3.5" /> Lihat Riwayat Perubahan
                    </button>
                  )}
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}