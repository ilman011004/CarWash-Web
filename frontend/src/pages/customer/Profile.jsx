import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Car, MapPin, Plus, Trash2, AlertTriangle, CheckCircle2, Circle } from 'lucide-react';
import LocationPicker from '../owner/store-registration/LocationPicker';

const EMPTY_ADDRESS = {
  label: 'Rumah',
  address_text: '',
  latitude: null,
  longitude: null,
  notes: '',
};

const inputCls =
  'w-full bg-[#f6f5f1] border border-[#e3dfd6] rounded-xl px-3.5 py-2.5 text-xs text-[#111315] placeholder:text-[#7f8892] focus:outline-none focus:ring-2 focus:ring-[#0e6b77]/25 focus:border-[#0e6b77] transition';

const isLegacyDefault = (a) =>
  Math.abs(parseFloat(a.latitude) + 6.2088) < 0.0001 &&
  Math.abs(parseFloat(a.longitude) - 106.8456) < 0.0001;

export default function Profile() {
  const [vehicles, setVehicles] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [newVehicle, setNewVehicle] = useState({
    vehicle_type: 'mobil',
    brand: '',
    model: '',
    plate_number: '',
  });
  const [newAddress, setNewAddress] = useState(EMPTY_ADDRESS);
  const [locationError, setLocationError] = useState('');
  const [pickerKey, setPickerKey] = useState(0);

  const loadData = () => {
    Promise.all([api.get('/customer/vehicles'), api.get('/customer/addresses')])
      .then(([v, a]) => {
        setVehicles(v.data.vehicles || []);
        setAddresses(a.data.addresses || []);
        setLoadError('');
      })
      .catch((err) => {
        console.error(err.response?.data || err.message);
        setLoadError('Gagal memuat data. Coba muat ulang halaman.');
      })
      .finally(() => setLoaded(true));
  };

  useEffect(() => {
    loadData();
  }, []);

  const hasVehicle = vehicles.length > 0;
  const hasAddress = addresses.some((a) => !isLegacyDefault(a));
  const allDone = hasVehicle && hasAddress;

  const handleAddVehicle = async (e) => {
    e.preventDefault();
    try {
      await api.post('/customer/vehicles', newVehicle);
      setNewVehicle({ vehicle_type: 'mobil', brand: '', model: '', plate_number: '' });
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menambah kendaraan');
    }
  };

  const handleDeleteVehicle = async (id) => {
    try {
      await api.delete(`/customer/vehicles/${id}`);
      loadData();
    } catch {
      alert('Gagal menghapus');
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();

    if (newAddress.latitude == null || newAddress.longitude == null) {
      setLocationError('Tentukan titik lokasi alamat: klik peta, cari alamat, atau ketik koordinat.');
      return;
    }
    setLocationError('');

    try {
      await api.post('/customer/addresses', newAddress);
      setNewAddress(EMPTY_ADDRESS);
      setPickerKey((k) => k + 1);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menambah alamat');
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      await api.delete(`/customer/addresses/${id}`);
      loadData();
    } catch {
      alert('Gagal menghapus');
    }
  };

  const Step = ({ done, number, title, hint }) => (
    <div className="flex items-start gap-3">
      {done ? (
        <CheckCircle2 className="w-5 h-5 text-[#0e6b77] shrink-0" aria-hidden="true" />
      ) : (
        <Circle className="w-5 h-5 text-[#9ea6ae] shrink-0" aria-hidden="true" />
      )}
      <div className="text-xs">
        <p className={`font-bold ${done ? 'text-[#08434b]' : 'text-[#111315]'}`}>
          {number}. {title}
        </p>
        {!done && <p className="text-[#5c656e] mt-0.5">{hint}</p>}
      </div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 py-10 space-y-8">
      <div>
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#111315]">
          Kendaraan &amp; Alamat Tersimpan
        </h1>
        <p className="text-xs sm:text-sm text-[#5c656e] mt-1">
          Data kendaraan dan titik alamat digunakan untuk menampilkan toko terdekat dan menghitung
          estimasi ongkir otomatis.
        </p>
      </div>

      {loadError && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
          {loadError}
        </div>
      )}

      {/* Checklist kelengkapan data */}
      {loaded && (
        <div
          className={`rounded-2xl border p-5 sm:p-6 ${
            allDone
              ? 'bg-emerald-50 border-emerald-200'
              : 'bg-[#e6f3f4] border-[#b9dcdf]'
          }`}
        >
          {allDone ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-semibold text-emerald-900">
                Data kendaraan dan alamat Anda sudah lengkap. Anda siap memesan cuci kendaraan.
              </p>
              <Link
                to="/"
                className="btn-press inline-flex items-center px-5 min-h-[42px] bg-[#0e6b77] hover:bg-[#0a545e] text-white text-xs font-semibold rounded-xl transition"
              >
                Cari Toko Terdekat
              </Link>
            </div>
          ) : (
            <>
              <p className="font-heading text-sm font-bold text-[#08434b] mb-3.5">
                Lengkapi 2 langkah ini sebelum memesan:
              </p>
              <div className="space-y-3">
                <Step
                  done={hasVehicle}
                  number={1}
                  title="Tambah kendaraan"
                  hint="Dibutuhkan untuk menentukan harga paket (mobil atau motor)."
                />
                <Step
                  done={hasAddress}
                  number={2}
                  title="Tambah alamat dengan titik di peta"
                  hint="Dibutuhkan untuk menampilkan toko terdekat, menghitung ongkir, dan lokasi pencucian."
                />
              </div>
            </>
          )}
        </div>
      )}

      {/* Kendaraan Tersimpan */}
      <section className="bg-white rounded-2xl border border-[#e3dfd6] p-6">
        <h2 className="font-heading text-base font-bold text-[#111315] mb-4 flex items-center gap-2">
          <Car className="w-5 h-5 text-[#0e6b77]" aria-hidden="true" />
          <span>Daftar Kendaraan Saya</span>
        </h2>

        {loaded && vehicles.length === 0 ? (
          <p className="text-xs text-[#5c656e] mb-6 bg-[#f6f5f1] border border-dashed border-[#cfc9bc] rounded-xl p-4">
            Belum ada kendaraan. Isi formulir di bawah untuk menambahkan mobil atau motor Anda.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
            {vehicles.map((v) => (
              <div
                key={v.id}
                className="p-3.5 rounded-xl border border-[#e3dfd6] bg-[#f6f5f1] flex justify-between items-center text-xs"
              >
                <div>
                  <p className="font-bold text-[#111315] uppercase">
                    {v.brand} {v.model}
                  </p>
                  <p className="text-[#5c656e] font-mono mt-0.5">
                    {v.plate_number} · <span className="capitalize">{v.vehicle_type}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteVehicle(v.id)}
                  className="w-9 h-9 rounded-lg text-red-600 hover:bg-red-50 flex items-center justify-center transition"
                  aria-label={`Hapus kendaraan ${v.brand} ${v.model}`}
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Form Tambah Kendaraan */}
        <form
          onSubmit={handleAddVehicle}
          className="grid grid-cols-1 sm:grid-cols-5 gap-3 text-xs border-t border-[#eceae3] pt-4"
        >
          <select
            value={newVehicle.vehicle_type}
            onChange={(e) => setNewVehicle({ ...newVehicle, vehicle_type: e.target.value })}
            aria-label="Jenis kendaraan"
            className={inputCls}
          >
            <option value="mobil">Mobil</option>
            <option value="motor">Motor</option>
          </select>
          <input
            required
            placeholder="Merek (mis. Honda)"
            value={newVehicle.brand}
            onChange={(e) => setNewVehicle({ ...newVehicle, brand: e.target.value })}
            className={inputCls}
          />
          <input
            required
            placeholder="Model (mis. HR-V)"
            value={newVehicle.model}
            onChange={(e) => setNewVehicle({ ...newVehicle, model: e.target.value })}
            className={inputCls}
          />
          <input
            required
            placeholder="Plat (mis. B 1234 CD)"
            value={newVehicle.plate_number}
            onChange={(e) => setNewVehicle({ ...newVehicle, plate_number: e.target.value })}
            className={inputCls}
          />
          <button
            type="submit"
            className="btn-press min-h-[42px] bg-[#0e6b77] hover:bg-[#0a545e] text-white rounded-xl font-semibold flex items-center justify-center gap-1.5 transition"
          >
            <Plus className="w-4 h-4" aria-hidden="true" /> Tambah
          </button>
        </form>
      </section>

      {/* Alamat Tersimpan */}
      <section className="bg-white rounded-2xl border border-[#e3dfd6] p-6">
        <h2 className="font-heading text-base font-bold text-[#111315] mb-4 flex items-center gap-2">
          <MapPin className="w-5 h-5 text-[#0e6b77]" aria-hidden="true" />
          <span>Alamat Tersimpan</span>
        </h2>

        <div className="space-y-3 mb-6">
          {loaded && addresses.length === 0 && (
            <p className="text-xs text-[#5c656e] bg-[#f6f5f1] border border-dashed border-[#cfc9bc] rounded-xl p-4">
              Belum ada alamat. Tambahkan alamat beserta titik peta di bawah agar toko terdekat
              dapat ditampilkan.
            </p>
          )}
          {addresses.map((a) => (
            <div
              key={a.id}
              className="p-4 rounded-xl border border-[#e3dfd6] bg-[#f6f5f1] flex justify-between items-start gap-3 text-xs"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-[#111315]">{a.label}</span>
                  {a.is_default && (
                    <span className="text-[10px] font-semibold bg-[#e6f3f4] text-[#08434b] px-2.5 py-0.5 rounded-full">
                      Utama
                    </span>
                  )}
                </div>
                <p className="text-[#3f464d] mt-1 leading-relaxed">{a.address_text}</p>
                {a.notes && <p className="text-[#5c656e] italic mt-0.5">Catatan: {a.notes}</p>}
                <p className="text-[11px] font-mono text-[#7f8892] mt-1">
                  {parseFloat(a.latitude).toFixed(6)}, {parseFloat(a.longitude).toFixed(6)}
                </p>
                {isLegacyDefault(a) && (
                  <p className="mt-2 inline-flex items-start gap-1.5 text-[11px] text-[#7c4a03] bg-[#fef8ec] border border-[#f3d9a4] rounded-xl px-2.5 py-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-px" aria-hidden="true" />
                    Titik lokasi alamat ini belum diatur (masih koordinat bawaan Jakarta). Hapus
                    lalu tambahkan ulang dengan titik yang benar.
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => handleDeleteAddress(a.id)}
                className="w-9 h-9 rounded-lg text-red-600 hover:bg-red-50 flex items-center justify-center shrink-0 transition"
                aria-label={`Hapus alamat ${a.label}`}
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>

        {/* Form Tambah Alamat */}
        <form onSubmit={handleAddAddress} className="space-y-3.5 text-xs border-t border-[#eceae3] pt-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              required
              placeholder="Label Alamat (mis. Rumah, Kantor)"
              value={newAddress.label}
              onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
              className={inputCls}
            />
            <input
              placeholder="Catatan Lokasi (mis. Depan gapura)"
              value={newAddress.notes}
              onChange={(e) => setNewAddress({ ...newAddress, notes: e.target.value })}
              className={inputCls}
            />
          </div>
          <textarea
            required
            rows={2}
            placeholder="Alamat Lengkap (Jl. Mawar No 10, RT 01/RW 02...)"
            value={newAddress.address_text}
            onChange={(e) => setNewAddress({ ...newAddress, address_text: e.target.value })}
            className={inputCls}
          />

          <div>
            <p className="text-xs font-semibold text-[#3f464d] mb-2">Titik Lokasi di Peta</p>
            <LocationPicker
              key={pickerKey}
              latitude={newAddress.latitude}
              longitude={newAddress.longitude}
              error={locationError}
              onChange={(latitude, longitude) => {
                setNewAddress((prev) => ({ ...prev, latitude, longitude }));
                if (latitude != null) setLocationError('');
              }}
            />
          </div>

          <button
            type="submit"
            className="btn-press px-5 min-h-[44px] bg-[#0e6b77] hover:bg-[#0a545e] text-white rounded-xl font-semibold inline-flex items-center gap-1.5 transition"
          >
            <Plus className="w-4 h-4" aria-hidden="true" /> Simpan Alamat Baru
          </button>
        </form>
      </section>
    </div>
  );
}
