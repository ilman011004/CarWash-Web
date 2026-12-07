import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import socket from '../services/socket';
import api from '../services/api';
import { Navigation, Clock, ShieldCheck, MapPin } from 'lucide-react';

const dotIcon = (color) =>
  L.divIcon({
    className: '',
    html: `<div style="background:${color};width:22px;height:22px;border-radius:50%;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.35)"></div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    popupAnchor: [0, -12],
  });

const employeeIcon = dotIcon('#0e6b77'); // petrol-teal = pegawai
const customerIcon = dotIcon('#b45309'); // amber = lokasi layanan

function FitBounds({ points }) {
  const map = useMap();
  const valid = points.filter((p) => Number.isFinite(p[0]) && Number.isFinite(p[1]));
  const key = valid.map((p) => p.join(',')).join('|');

  useEffect(() => {
    if (valid.length > 1) map.fitBounds(valid, { padding: [40, 40], maxZoom: 16 });
    else if (valid.length === 1) map.setView(valid[0], 15);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, map]);

  return null;
}

export default function LiveTrackingMap({ orderId, orderStatus, destination }) {
  const [locations, setLocations] = useState([]);
  const [trackingActive, setTrackingActive] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderId) return;

    api
      .get(`/tracking/orders/${orderId}/location`)
      .then((res) => {
        setTrackingActive(res.data.tracking_active);
        setLocations(res.data.locations || []);
      })
      .catch((err) => console.error('Gagal memuat lokasi pegawai:', err.response?.data || err.message))
      .finally(() => setLoading(false));

    socket.emit('join_order_room', orderId);

    const handleLocationUpdate = (data) => {
      setTrackingActive(true);
      setLocations((prev) => {
        const filtered = prev.filter((l) => l.employee_id !== data.employee_id);
        return [...filtered, data];
      });
    };

    socket.on('employee_location_update', handleLocationUpdate);

    return () => {
      socket.off('employee_location_update', handleLocationUpdate);
      socket.emit('leave_order_room', orderId);
    };
  }, [orderId]);

  if (loading) {
    return (
      <div className="bg-white border border-[#e3dfd6] rounded-2xl text-center py-8 text-xs text-[#5c656e] mb-6">
        Memeriksa status pelacakan GPS...
      </div>
    );
  }

  if (!trackingActive) {
    return (
      <div className="bg-white border border-[#e3dfd6] rounded-2xl p-6 text-center text-xs text-[#5c656e] mb-6">
        <div className="w-11 h-11 rounded-2xl bg-[#eceae3] text-[#3f464d] flex items-center justify-center mx-auto mb-3">
          <ShieldCheck className="w-5 h-5" aria-hidden="true" />
        </div>
        <p className="font-heading font-bold text-sm text-[#111315]">
          Pelacakan Posisi GPS Non-Aktif
        </p>
        <p className="text-xs text-[#5c656e] mt-1.5 max-w-md mx-auto leading-relaxed">
          Demi privasi pegawai, GPS hanya aktif saat pegawai menekan &ldquo;Menuju Lokasi&rdquo; dan
          berhenti otomatis setelah pekerjaan selesai.
        </p>
      </div>
    );
  }

  const primaryLoc = locations[0];
  const isWashing = orderStatus === 'in_progress';
  const destCoords = [parseFloat(destination.latitude), parseFloat(destination.longitude)];
  const centerCoords = primaryLoc ? [primaryLoc.latitude, primaryLoc.longitude] : destCoords;

  const lastUpdate = primaryLoc?.updated_at
    ? new Date(primaryLoc.updated_at).toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  return (
    <div className="bg-white rounded-2xl border border-[#e3dfd6] overflow-hidden mb-6">
      {/* Banner Estimasi Jarak & Waktu */}
      <div className="bg-[#111315] text-white p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#0e6b77] flex items-center justify-center shrink-0">
            <Navigation className="w-5 h-5 text-white" aria-hidden="true" />
          </div>
          <div>
            <span className="text-[11px] uppercase tracking-wider font-semibold text-[#5fc3ce]">
              Pelacakan Real-time Pegawai
            </span>
            <h4 className="font-heading text-sm font-bold text-white mt-0.5">
              {primaryLoc
                ? isWashing
                  ? `${primaryLoc.employee_name} sedang mencuci di lokasi`
                  : `${primaryLoc.employee_name} sedang menuju lokasi`
                : 'Menunggu sinyal GPS pegawai...'}
            </h4>
            {lastUpdate && (
              <p className="text-[11px] text-[#9ea6ae] mt-0.5">
                Diperbarui pukul {lastUpdate}
              </p>
            )}
          </div>
        </div>

        {primaryLoc && !isWashing && (
          <div className="flex flex-wrap items-center gap-3 text-xs bg-white/10 border border-white/10 px-3.5 py-2 rounded-xl">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#f59e0b]" aria-hidden="true" />
              <span>
                Sisa: <strong>{primaryLoc.distance_remaining_km} km</strong>
              </span>
            </div>
            <span className="text-white/25">|</span>
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#5fc3ce]" aria-hidden="true" />
              <span>
                Tiba: <strong>~{primaryLoc.estimated_arrival_minutes} menit</strong>
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Peta */}
      <div className="h-72 w-full relative z-0">
        <MapContainer
          center={centerCoords}
          zoom={14}
          scrollWheelZoom={false}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <FitBounds
            points={
              primaryLoc ? [[primaryLoc.latitude, primaryLoc.longitude], destCoords] : [destCoords]
            }
          />

          <Marker position={destCoords} icon={customerIcon}>
            <Popup>
              <div className="text-xs">
                <strong>Lokasi layanan (alamat tujuan)</strong>
              </div>
            </Popup>
          </Marker>

          {locations.map((loc) => (
            <Marker
              key={loc.employee_id}
              position={[loc.latitude, loc.longitude]}
              icon={employeeIcon}
            >
              <Popup>
                <div className="text-xs">
                  <strong>Pegawai: {loc.employee_name}</strong>
                  {!isWashing && (
                    <p>
                      Sisa: {loc.distance_remaining_km} km (~{loc.estimated_arrival_minutes} menit)
                    </p>
                  )}
                </div>
              </Popup>
            </Marker>
          ))}

          {primaryLoc && (
            <Polyline
              positions={[[primaryLoc.latitude, primaryLoc.longitude], destCoords]}
              color="#0e6b77"
              dashArray="6, 8"
            />
          )}
        </MapContainer>
      </div>
    </div>
  );
}
