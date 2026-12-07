import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  MapPin,
  Star,
  ArrowLeft,
  BadgeCheck,
  Droplets,
  CheckCircle2,
  Clock,
  Truck,
  Store,
  AlertTriangle,
} from 'lucide-react';

const rupiah = (n) => 'Rp ' + parseInt(n || 0, 10).toLocaleString('id-ID');

const inputCls =
  'w-full bg-[#f6f5f1] border border-[#e3dfd6] rounded-xl px-3.5 py-2.5 text-sm text-[#111315] placeholder:text-[#7f8892] focus:outline-none focus:ring-2 focus:ring-[#0e6b77]/25 focus:border-[#0e6b77] transition';

function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (v) => (v * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.round(6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 100) / 100;
}

const isLegacyDefault = (a) =>
  Math.abs(parseFloat(a.latitude) + 6.2088) < 0.0001 &&
  Math.abs(parseFloat(a.longitude) - 106.8456) < 0.0001;

const METHOD_OPTIONS = [
  { key: 'home_service', label: 'Home Service', hint: 'Tim datang ke lokasi Anda' },
  { key: 'pickup_delivery', label: 'Jemput-Antar', hint: 'Kendaraan dijemput & diantar kembali' },
  { key: 'self_service', label: 'Antar Sendiri', hint: 'Datang ke toko (bebas ongkir)' },
];

const getMethodPrice = (pkg, method, vehicleType) => {
  if (!pkg) return 0;
  const fromMatrix = pkg.pricing?.[method]?.[vehicleType];
  if (fromMatrix !== undefined && fromMatrix !== null) return Number(fromMatrix);
  return vehicleType === 'motor'
    ? parseInt(pkg.price_motorcycle || 0, 10)
    : parseInt(pkg.price_car || 0, 10);
};

export default function StoreDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [storeData, setStoreData] = useState(null);
  const [vehicles, setVehicles] = useState([]);
  const [selectedVehicle, setSelectedVehicle] = useState('');
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [selectedMethod, setSelectedMethod] = useState('home_service');
  const [hasWater, setHasWater] = useState(true);
  const [bookingDate, setBookingDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('08:00 - 10:00');
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const today = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    api
      .get(`/stores/${id}`)
      .then((res) => {
        if (!cancelled) {
          setStoreData(res.data);
          const methods = res.data.service_methods || [];
          const enabled = methods.filter((m) => m.is_enabled).map((m) => m.method);
          if (enabled.length > 0 && !enabled.includes('home_service')) {
            setSelectedMethod(enabled[0]);
          }
        }
      })
      .catch((err) => {
        if (cancelled) return;
        const status = err.response?.status;
        setStoreData(null);
        setError(
          status === 404 || status === 400
            ? 'Toko tidak ditemukan.'
            : err.response?.data?.message || 'Gagal memuat detail toko. Coba lagi nanti.'
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    if (!user || user.role !== 'customer') return;

    api
      .get('/customer/vehicles')
      .then((res) => {
        const list = res.data.vehicles || [];
        setVehicles(list);
        if (list.length > 0) setSelectedVehicle(list[0].id);
      })
      .catch((err) => console.error('Gagal memuat kendaraan:', err.response?.data || err.message));

    api
      .get('/customer/addresses')
      .then((res) => {
        const list = res.data.addresses || [];
        setSavedAddresses(list);
        const def = list.find((a) => a.is_default) || list[0];
        if (def) {
          setSelectedAddressId(String(def.id));
          setAddress(def.address_text);
        }
      })
      .catch((err) => console.error('Gagal memuat alamat:', err.response?.data || err.message));
  }, [user]);

  const needsLocation = selectedMethod !== 'self_service';
  const chosenAddress =
    savedAddresses.find((a) => String(a.id) === String(selectedAddressId)) || null;
  const chosenIsLegacy = chosenAddress ? isLegacyDefault(chosenAddress) : false;
  const chosenVehicleObj =
    vehicles.find((v) => String(v.id) === String(selectedVehicle)) || null;

  const handlePickAddress = (e) => {
    const picked = savedAddresses.find((a) => String(a.id) === e.target.value);
    setSelectedAddressId(e.target.value);
    if (picked) setAddress(picked.address_text);
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!user) {
      alert('Silakan login terlebih dahulu untuk memesan.');
      return navigate('/login');
    }
    if (!selectedPackage) {
      return alert('Pilih salah satu paket cuci terlebih dahulu.');
    }
    if (!selectedVehicle) {
      return alert('Pilih atau daftarkan kendaraan terlebih dahulu di Profil.');
    }
    if (!bookingDate) {
      return alert('Pilih tanggal cuci.');
    }
    if (needsLocation && !chosenAddress) {
      return alert(
        'Pilih alamat tersimpan yang sudah punya titik lokasi, atau tambahkan dulu di Profil.'
      );
    }
    if (needsLocation && chosenIsLegacy) {
      return alert(
        'Alamat ini belum punya titik lokasi yang benar. Hapus lalu tambahkan ulang di Profil dengan titik di peta.'
      );
    }

    setSubmitting(true);
    try {
      const payload = {
        store_id: parseInt(id, 10),
        vehicle_id: parseInt(selectedVehicle, 10),
        package_id: selectedPackage.id,
        service_method: selectedMethod,
        service_address: needsLocation
          ? address || chosenAddress.address_text
          : storeData.store.address_text,
        service_latitude: needsLocation
          ? parseFloat(chosenAddress.latitude)
          : parseFloat(storeData.store.latitude),
        service_longitude: needsLocation
          ? parseFloat(chosenAddress.longitude)
          : parseFloat(storeData.store.longitude),
        has_water_source: hasWater,
        customer_notes: notes,
        booking_date: bookingDate,
        time_slot: timeSlot,
      };

      const res = await api.post('/orders', payload);
      alert('Pesanan berhasil dibuat! Lanjutkan ke pembayaran.');
      navigate(`/orders/${res.data.order.id}`);
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal membuat pesanan');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20 text-center text-sm text-[#5c656e]">
        Memuat detail toko...
      </div>
    );
  }

  if (error || !storeData) {
    return (
      <div className="max-w-md mx-auto px-5 py-24 text-center">
        <p className="font-heading text-lg font-bold text-[#111315] mb-2">
          {error || 'Toko tidak ditemukan.'}
        </p>
        <p className="text-xs text-[#5c656e] mb-6">
          Pastikan tautan toko benar atau cari toko lain yang aktif di sekitar Anda.
        </p>
        <Link
          to="/"
          className="btn-press inline-flex items-center gap-2 px-5 min-h-[44px] bg-[#0e6b77] hover:bg-[#0a545e] text-white rounded-xl text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Kembali ke Daftar Toko
        </Link>
      </div>
    );
  }

  const { store, packages = [], reviews = [], service_methods: storeMethods = [] } = storeData;

  const enabledMethodKeys =
    storeMethods.length > 0
      ? storeMethods.filter((m) => m.is_enabled).map((m) => m.method)
      : METHOD_OPTIONS.map((m) => m.key);
  const availableMethods = METHOD_OPTIONS.filter((m) => enabledMethodKeys.includes(m.key));
  const activeMethodObj =
    METHOD_OPTIONS.find((m) => m.key === selectedMethod) || METHOD_OPTIONS[0];

  const estimate =
    needsLocation && chosenAddress && !chosenIsLegacy
      ? (() => {
        const km = haversineKm(
          parseFloat(chosenAddress.latitude),
          parseFloat(chosenAddress.longitude),
          parseFloat(store.latitude),
          parseFloat(store.longitude)
        );
        return {
          km,
          fee: Math.round(km * parseFloat(store.delivery_fee_per_km)),
          max: parseFloat(store.max_service_distance_km),
          tooFar: km > parseFloat(store.max_service_distance_km),
        };
      })()
      : null;

  const vehicleKind = chosenVehicleObj?.vehicle_type === 'motor' ? 'motor' : 'mobil';
  const pkgPrice = selectedPackage ? getMethodPrice(selectedPackage, selectedMethod, vehicleKind) : 0;
  const estTotal = pkgPrice + (needsLocation && estimate && !estimate.tooFar ? estimate.fee : 0);

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8 space-y-8">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5c656e] hover:text-[#111315] transition"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        Kembali ke Daftar Toko
      </Link>

      {/* Header Toko */}
      <div className="hero-enter bg-white rounded-2xl border border-[#e3dfd6] p-5 sm:p-6 flex flex-col md:flex-row gap-6 items-start">
        <div className="w-full md:w-72 h-48 bg-[#eceae3] rounded-xl overflow-hidden shrink-0">
          {store.image_url ? (
            <img src={store.image_url} alt={store.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-[#7f8892] gap-2">
              <Store className="w-8 h-8" aria-hidden="true" />
              <span className="text-xs font-medium">Foto Toko Mitra</span>
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2.5 mb-2">
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#111315]">
              {store.name}
            </h1>
            {store.is_verified && (
              <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs px-2.5 py-0.5 rounded-full font-semibold">
                <BadgeCheck className="w-3.5 h-3.5" aria-hidden="true" />
                Terverifikasi
              </span>
            )}
          </div>

          <p className="text-sm text-[#5c656e] flex items-start gap-1.5 mb-4">
            <MapPin className="w-4 h-4 text-[#0e6b77] shrink-0 mt-0.5" aria-hidden="true" />
            <span>{store.address_text}</span>
          </p>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#b45309] bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl">
              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
              {parseFloat(store.avg_rating || 0).toFixed(1)} ({store.review_count || 0} ulasan)
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#3f464d] bg-[#f6f5f1] border border-[#e3dfd6] px-3 py-1.5 rounded-xl font-medium">
              <Truck className="w-3.5 h-3.5 text-[#0e6b77]" aria-hidden="true" />
              Jangkauan maks. {store.max_service_distance_km} km
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#3f464d] bg-[#f6f5f1] border border-[#e3dfd6] px-3 py-1.5 rounded-xl font-medium">
              Ongkir {rupiah(store.delivery_fee_per_km)} / km
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Kolom Kiri: Paket & Ulasan */}
        <div className="lg:col-span-2 space-y-8">
          <section>
            <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
              <div>
                <h2 className="font-heading text-xl font-bold text-[#111315]">
                  1. Pilih Metode &amp; Paket Cuci
                </h2>
                <p className="text-xs text-[#5c656e] mt-0.5">
                  Harga menyesuaikan metode layanan yang Anda pilih di bawah ini.
                </p>
              </div>
            </div>

            {/* Pemilih Metode Layanan (Sinkron dengan Formulir) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-5">
              {availableMethods.map((m) => {
                const active = selectedMethod === m.key;
                return (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => setSelectedMethod(m.key)}
                    className={`btn-press text-left px-4 py-3 rounded-xl border-2 transition ${
                      active
                        ? 'border-[#0e6b77] bg-[#e6f3f4] text-[#08434b]'
                        : 'border-[#e3dfd6] bg-white text-[#3f464d] hover:border-[#cfc9bc]'
                    }`}
                  >
                    <span className="block font-heading font-bold text-sm">{m.label}</span>
                    <span className="block text-[11px] opacity-80 mt-0.5">{m.hint}</span>
                  </button>
                );
              })}
            </div>

            {packages.length === 0 ? (
              <div className="text-sm text-[#5c656e] bg-white border border-[#e3dfd6] rounded-2xl p-8 text-center">
                Toko ini belum memiliki paket cuci aktif.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {packages.map((pkg) => {
                  const isSelected = selectedPackage?.id === pkg.id;
                  const displayCar = getMethodPrice(pkg, selectedMethod, 'mobil');
                  const displayMoto = getMethodPrice(pkg, selectedMethod, 'motor');
                  return (
                    <button
                      type="button"
                      key={pkg.id}
                      onClick={() => setSelectedPackage(pkg)}
                      className={`card-lift text-left p-5 rounded-2xl border-2 transition flex flex-col justify-between ${isSelected
                        ? 'border-[#0e6b77] bg-[#e6f3f4]/50'
                        : 'border-[#e3dfd6] bg-white hover:border-[#cfc9bc]'
                        }`}
                    >
                      <div>
                        <div className="flex justify-between items-start gap-2 mb-2">
                          <h3 className="font-heading font-bold text-[#111315] text-base">
                            {pkg.name}
                          </h3>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {pkg.is_waterless && (
                              <span className="inline-flex items-center gap-1 text-[10px] bg-[#e6f3f4] text-[#08434b] font-semibold px-2 py-0.5 rounded-full">
                                <Droplets className="w-3 h-3" aria-hidden="true" />
                                Waterless
                              </span>
                            )}
                            {isSelected && (
                              <CheckCircle2
                                className="w-5 h-5 text-[#0e6b77]"
                                aria-label="Paket dipilih"
                              />
                            )}
                          </div>
                        </div>
                        <p className="text-xs text-[#5c656e] leading-relaxed mb-4">
                          {pkg.description || 'Pencucian menyeluruh oleh tim profesional toko.'}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[#eceae3] text-xs">
                        <div>
                          <span className="text-[11px] text-[#5c656e] block">
                            Mobil ({activeMethodObj.label})
                          </span>
                          <strong className="font-heading text-sm text-[#111315]">
                            {rupiah(displayCar)}
                          </strong>
                        </div>
                        <div>
                          <span className="text-[11px] text-[#5c656e] block">
                            Motor ({activeMethodObj.label})
                          </span>
                          <strong className="font-heading text-sm text-[#111315]">
                            {rupiah(displayMoto)}
                          </strong>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* Ulasan Pelanggan */}
          <section className="bg-white rounded-2xl border border-[#e3dfd6] p-6">
            <h2 className="font-heading text-lg font-bold text-[#111315] mb-4">
              Ulasan Pelanggan ({reviews.length})
            </h2>
            {reviews.length === 0 ? (
              <p className="text-[#5c656e] text-sm py-4">Belum ada ulasan untuk toko ini.</p>
            ) : (
              <div className="divide-y divide-[#eceae3]">
                {reviews.map((r) => (
                  <div key={r.id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="font-semibold text-sm text-[#111315]">
                        {r.customer_name}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#b45309] bg-amber-50 px-2.5 py-0.5 rounded-full">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
                        {r.rating}.0
                      </span>
                    </div>
                    <p className="text-xs text-[#3f464d] leading-relaxed">{r.comment}</p>
                    {r.store_reply && (
                      <div className="mt-2.5 bg-[#f6f5f1] p-3 rounded-xl border-l-2 border-[#0e6b77] text-xs">
                        <span className="font-semibold text-[#111315] block mb-0.5">
                          Balasan Pemilik Toko
                        </span>
                        <span className="text-[#5c656e]">{r.store_reply}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Kolom Kanan: Formulir Pemesanan */}
        <aside className="bg-white rounded-2xl border border-[#e3dfd6] p-6 lg:sticky lg:top-24">
          <h2 className="font-heading text-lg font-bold text-[#111315] mb-1">
            2. Formulir Pemesanan
          </h2>
          <p className="text-xs text-[#5c656e] mb-5">
            {selectedPackage ? (
              <>
                Paket dipilih:{' '}
                <strong className="text-[#08434b]">{selectedPackage.name}</strong>
              </>
            ) : (
              'Pilih paket di sebelah kiri terlebih dahulu.'
            )}
          </p>

          <form onSubmit={handleCheckout} className="space-y-4 text-sm">
            <div>
              <label className="block text-xs font-semibold text-[#3f464d] mb-1.5">
                Kendaraan Anda
              </label>
              {!user ? (
                <p className="text-xs text-[#5c656e] bg-[#f6f5f1] border border-[#e3dfd6] rounded-xl p-3">
                  <Link to="/login" className="text-[#0e6b77] font-semibold hover:underline">
                    Masuk
                  </Link>{' '}
                  untuk memilih kendaraan &amp; alamat tersimpan Anda.
                </p>
              ) : vehicles.length === 0 ? (
                <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
                  Belum ada kendaraan tersimpan.{' '}
                  <button
                    type="button"
                    onClick={() => navigate('/profile')}
                    className="underline font-semibold"
                  >
                    Tambah di Profil
                  </button>
                </div>
              ) : (
                <select
                  value={selectedVehicle}
                  onChange={(e) => setSelectedVehicle(e.target.value)}
                  className={inputCls}
                >
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.brand} {v.model} ({v.plate_number}) — {v.vehicle_type}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3f464d] mb-1.5">
                Metode Layanan
              </label>
              <select
                value={selectedMethod}
                onChange={(e) => setSelectedMethod(e.target.value)}
                className={inputCls}
              >
                {availableMethods.map((m) => (
                  <option key={m.key} value={m.key}>
                    {m.label} ({m.hint})
                  </option>
                ))}
              </select>
            </div>

            {selectedMethod === 'home_service' && (
              <div className="p-3.5 bg-[#e6f3f4] border border-[#b9dcdf] rounded-xl">
                <span className="block text-xs font-semibold text-[#08434b] mb-2">
                  Apakah di lokasi tersedia sumber air?
                </span>
                <div className="flex flex-wrap gap-4">
                  <label className="flex items-center gap-1.5 text-xs text-[#08434b] font-medium cursor-pointer">
                    <input
                      type="radio"
                      name="water"
                      checked={hasWater === true}
                      onChange={() => setHasWater(true)}
                      className="accent-[#0e6b77]"
                    />
                    <span>Ya, Ada</span>
                  </label>
                  <label className="flex items-center gap-1.5 text-xs text-[#08434b] font-medium cursor-pointer">
                    <input
                      type="radio"
                      name="water"
                      checked={hasWater === false}
                      onChange={() => setHasWater(false)}
                      className="accent-[#0e6b77]"
                    />
                    <span>Tidak Ada (Tangki / Waterless)</span>
                  </label>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#3f464d] mb-1.5">
                  Tanggal Layanan
                </label>
                <input
                  type="date"
                  required
                  min={today}
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  className={inputCls}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3f464d] mb-1.5">
                  Slot Waktu (Per 2 Jam)
                </label>
                <div className="relative">
                  <select
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    className={inputCls}
                  >
                    <option value="08:00 - 10:00">08:00 - 10:00</option>
                    <option value="10:00 - 12:00">10:00 - 12:00</option>
                    <option value="13:00 - 15:00">13:00 - 15:00</option>
                    <option value="15:00 - 17:00">15:00 - 17:00</option>
                  </select>
                </div>
              </div>
            </div>

            {needsLocation ? (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#3f464d] mb-1.5">
                    Lokasi Layanan
                  </label>
                  {savedAddresses.length === 0 ? (
                    <p className="text-xs text-[#7c4a03] bg-[#fef8ec] border border-[#f3d9a4] rounded-xl p-3">
                      Belum ada alamat tersimpan.{' '}
                      <Link to="/profile" className="font-semibold underline">
                        Tambah alamat di Profil
                      </Link>{' '}
                      terlebih dahulu.
                    </p>
                  ) : (
                    <select
                      value={selectedAddressId}
                      onChange={handlePickAddress}
                      className={inputCls + ' text-xs'}
                    >
                      {savedAddresses.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.label}: {a.address_text}
                        </option>
                      ))}
                    </select>
                  )}

                  {chosenIsLegacy && (
                    <p className="mt-2 flex items-start gap-1.5 text-xs text-[#7c4a03] bg-[#fef8ec] border border-[#f3d9a4] rounded-xl p-3">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>
                        Alamat ini belum punya titik peta yang akurat.{' '}
                        <Link to="/profile" className="font-semibold underline">
                          Perbarui di Profil
                        </Link>
                        .
                      </span>
                    </p>
                  )}

                  {estimate && (
                    <p
                      className={`mt-2 text-xs rounded-xl p-3 border font-medium ${estimate.tooFar
                        ? 'bg-red-50 text-red-700 border-red-200'
                        : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        }`}
                    >
                      {estimate.tooFar
                        ? `Jarak ${estimate.km} km melebihi jangkauan toko (${estimate.max} km).`
                        : `Jarak ke toko ±${estimate.km} km · Estimasi ongkir ${rupiah(estimate.fee)}.`}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3f464d] mb-1.5">
                    Detail Alamat Lengkap
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Jl. Mawar No. 12..."
                    className={inputCls + ' text-xs'}
                  />
                </div>
              </>
            ) : (
              <p className="text-xs text-[#3f464d] bg-[#f6f5f1] border border-[#e3dfd6] rounded-xl p-3.5 leading-relaxed">
                Antar sendiri ke toko bebas biaya ongkir. Lokasi toko:{' '}
                <strong className="text-[#111315]">{store.address_text}</strong>
              </p>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#3f464d] mb-1.5">
                Catatan Tambahan (Opsional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Contoh: Pagar warna hitam, hubungi saat tiba"
                className={inputCls + ' text-xs'}
              />
            </div>

            {/* Ringkasan Estimasi Harga */}
            {selectedPackage && (
              <div className="p-4 rounded-xl bg-[#f6f5f1] border border-[#e3dfd6] space-y-1.5 text-xs">
                <div className="flex justify-between text-[#5c656e]">
                  <span>
                    Harga Paket ({activeMethodObj.label} ·{' '}
                    {vehicleKind === 'motor' ? 'Motor' : 'Mobil'})
                  </span>
                  <span className="font-semibold text-[#111315]">{rupiah(pkgPrice)}</span>
                </div>
                {needsLocation && estimate && !estimate.tooFar && (
                  <div className="flex justify-between text-[#5c656e]">
                    <span>Estimasi Ongkir (±{estimate.km} km)</span>
                    <span className="font-semibold text-[#111315]">{rupiah(estimate.fee)}</span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t border-[#e3dfd6] text-sm font-bold text-[#111315]">
                  <span>Estimasi Total</span>
                  <span className="font-heading text-[#0e6b77]">{rupiah(estTotal)}</span>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || (estimate?.tooFar ?? false)}
              className="btn-press w-full min-h-[46px] bg-[#0e6b77] hover:bg-[#0a545e] text-white font-semibold rounded-xl transition disabled:opacity-40"
            >
              {submitting ? 'Memproses Pesanan...' : 'Buat Pesanan & Bayar'}
            </button>

            <p className="text-[11px] text-[#7f8892] flex items-center justify-center gap-1.5">
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              Gratis jadwal ulang apabila cuaca hujan deras
            </p>
          </form>
        </aside>
      </div>
    </div>
  );
}
