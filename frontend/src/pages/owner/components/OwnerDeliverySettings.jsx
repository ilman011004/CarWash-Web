import React, { useState, useEffect } from 'react';
import api from '../../../services/api';
import { Truck, Save, CheckCircle2, Store, Camera, Upload, Trash2 } from 'lucide-react';

const rupiah = (n) => 'Rp ' + parseInt(n || 0, 10).toLocaleString('id-ID');

const inputCls =
  'w-full bg-[#f6f5f1] border border-[#e3dfd6] rounded-xl px-3.5 py-2.5 text-sm text-[#111315] placeholder:text-[#7f8892] focus:outline-none focus:ring-2 focus:ring-[#0e6b77]/25 focus:border-[#0e6b77] transition';

const SERVICE_METHODS = [
  {
    key: 'home_service',
    label: 'Home Service',
    desc: 'Tim pegawai datang mencuci di rumah pelanggan',
  },
  {
    key: 'pickup_delivery',
    label: 'Jemput-Antar',
    desc: 'Kendaraan dijemput ke toko lalu diantar kembali',
  },
  {
    key: 'self_service',
    label: 'Antar Sendiri ke Toko',
    desc: 'Pelanggan datang langsung ke toko (bebas ongkir)',
  },
];

export default function OwnerDeliverySettings({ store, methods = [], onRefresh }) {
  const [notice, setNotice] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const [form, setForm] = useState({
    name: '',
    phone: '',
    address_text: '',
    image_url: '',
    max_service_distance_km: 15,
    delivery_fee_per_km: 3000,
  });

  const [methodState, setMethodState] = useState({
    home_service: true,
    pickup_delivery: true,
    self_service: true,
  });

  useEffect(() => {
    if (!store) return;
    setForm({
      name: store.name || '',
      phone: store.phone || '',
      address_text: store.address_text || '',
      image_url: store.image_url || '',
      max_service_distance_km: parseFloat(store.max_service_distance_km ?? 15),
      delivery_fee_per_km: parseInt(store.delivery_fee_per_km ?? 3000, 10),
    });

    const mMap = { home_service: true, pickup_delivery: true, self_service: true };
    (methods || []).forEach((m) => {
      mMap[m.method] = Boolean(m.is_enabled);
    });
    setMethodState(mMap);
  }, [store, methods]);

  const handleUploadPhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    setNotice(null);

    const fd = new FormData();
    fd.append('photo', file);
    fd.append('store_id', String(store.id));

    try {
      const res = await api.post('/owner/upload-store-photo', fd);
      setForm((prev) => ({ ...prev, image_url: res.data.image_url }));
      setNotice({
        type: 'success',
        text: 'Foto toko berhasil diunggah dan langsung tampil di halaman pelanggan!',
      });
      onRefresh?.();
    } catch (err) {
      setNotice({
        type: 'error',
        text: err.response?.data?.message || 'Gagal mengunggah foto toko (gunakan JPG/PNG/WEBP maks. 10MB).',
      });
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const handleRemovePhoto = async () => {
    if (!window.confirm('Hapus foto toko saat ini?')) return;
    setNotice(null);
    try {
      await api.put('/owner/settings', {
        store_id: store.id,
        image_url: '',
      });
      setForm((prev) => ({ ...prev, image_url: '' }));
      setNotice({ type: 'success', text: 'Foto toko berhasil dihapus.' });
      onRefresh?.();
    } catch (err) {
      setNotice({
        type: 'error',
        text: err.response?.data?.message || 'Gagal menghapus foto toko',
      });
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const res = await api.put('/owner/settings', {
        store_id: store.id,
        name: form.name.trim(),
        phone: form.phone.trim(),
        address_text: form.address_text.trim(),
        image_url: form.image_url.trim(),
        max_service_distance_km: Number(form.max_service_distance_km),
        delivery_fee_per_km: Number(form.delivery_fee_per_km),
        service_methods: methodState,
      });
      setNotice({
        type: 'success',
        text: res.data.message || 'Profil, foto, jarak, dan ongkir toko berhasil disimpan!',
      });
      onRefresh?.();
    } catch (err) {
      setNotice({
        type: 'error',
        text: err.response?.data?.message || 'Gagal menyimpan pengaturan toko',
      });
    } finally {
      setSaving(false);
    }
  };

  const sampleKm = Math.min(5, Math.max(1, Number(form.max_service_distance_km) || 5));
  const sampleFee = Math.round(sampleKm * (Number(form.delivery_fee_per_km) || 0));

  return (
    <div className="space-y-5">
      {notice && (
        <div
          role="status"
          className={`p-4 rounded-2xl border text-xs font-medium flex items-center gap-2 ${
            notice.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-700'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{notice.text}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-5">
        {/* ================= BAGIAN 1: FOTO & PROFIL TOKO ================= */}
        <section className="bg-white rounded-2xl border border-[#e3dfd6] p-6 space-y-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#e6f3f4] text-[#0e6b77] flex items-center justify-center shrink-0">
              <Store className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-heading text-lg font-bold text-[#111315]">
                Foto &amp; Profil Toko
              </h2>
              <p className="text-xs text-[#5c656e] mt-0.5">
                Foto toko tampil di halaman pencarian pelanggan dan header toko Anda.
              </p>
            </div>
          </div>

          {/* Upload Foto Toko */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-5 items-center p-4 rounded-2xl bg-[#f6f5f1] border border-[#e3dfd6]">
            <div className="md:col-span-2 aspect-[16/10] rounded-xl overflow-hidden bg-[#eceae3] border border-[#e3dfd6] flex items-center justify-center">
              {form.image_url ? (
                <img
                  src={form.image_url}
                  alt={form.name || 'Foto Toko'}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-center px-4 py-6 text-[#5c656e]">
                  <Camera className="w-8 h-8 mx-auto text-[#9ea6ae] mb-2" aria-hidden="true" />
                  <p className="text-xs font-semibold text-[#3f464d]">Belum ada foto toko</p>
                  <p className="text-[11px] text-[#7f8892] mt-0.5">JPG, PNG, atau WEBP</p>
                </div>
              )}
            </div>

            <div className="md:col-span-3 space-y-3">
              <div>
                <p className="text-xs font-semibold text-[#111315]">Unggah Foto Depan Toko / Armada</p>
                <p className="text-[11px] text-[#5c656e] mt-0.5 leading-relaxed">
                  Gunakan foto asli tempat usaha atau tim cuci Anda (disarankan orientasi lanskap,
                  maks. 10 MB). Foto langsung tersimpan begitu selesai diunggah.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <label className="btn-press px-4 min-h-[42px] bg-[#0e6b77] hover:bg-[#0a545e] text-white rounded-xl text-xs font-semibold inline-flex items-center gap-2 cursor-pointer transition">
                  <Upload className="w-4 h-4" aria-hidden="true" />
                  <span>{uploadingPhoto ? 'Mengunggah...' : form.image_url ? 'Ganti Foto Toko' : 'Pilih & Unggah Foto'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={uploadingPhoto}
                    onChange={handleUploadPhoto}
                    className="hidden"
                  />
                </label>

                {form.image_url && (
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    className="btn-press px-3.5 min-h-[42px] border border-red-200 bg-white hover:bg-red-50 text-red-700 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Hapus Foto
                  </button>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#5c656e] mb-1">
                  Atau tempel tautan URL foto (opsional)
                </label>
                <input
                  type="text"
                  value={form.image_url}
                  onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                  placeholder="https://... atau /uploads/..."
                  className={inputCls + ' bg-white text-xs py-2'}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#3f464d] mb-1.5">
                Nama Toko
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3f464d] mb-1.5">
                Nomor Telepon / WhatsApp Toko
              </label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3f464d] mb-1.5">
              Alamat Lengkap Toko
            </label>
            <input
              type="text"
              required
              value={form.address_text}
              onChange={(e) => setForm({ ...form, address_text: e.target.value })}
              className={inputCls}
            />
          </div>
        </section>

        {/* ================= BAGIAN 2: JARAK, ONGKIR & METODE ================= */}
        <section className="bg-white rounded-2xl border border-[#e3dfd6] p-6 space-y-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#eceae3] text-[#111315] flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-heading text-lg font-bold text-[#111315]">
                Batas Jarak Layanan, Tarif Ongkir &amp; Metode
              </h2>
              <p className="text-xs text-[#5c656e] mt-0.5">
                Atur radius jangkauan, ongkir per km, dan metode layanan yang tersedia di toko Anda.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#3f464d] mb-1.5">
                Batas Jarak Layanan Maksimal (km) *
              </label>
              <input
                type="number"
                required
                min={1}
                max={200}
                step="0.5"
                value={form.max_service_distance_km}
                onChange={(e) => setForm({ ...form, max_service_distance_km: e.target.value })}
                className={inputCls + ' font-semibold'}
              />
              <p className="text-[11px] text-[#7f8892] mt-1">
                Pesanan Home Service / Jemput-Antar di luar jarak ini otomatis ditolak sistem.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3f464d] mb-1.5">
                Tarif Ongkir per km (Rp) *
              </label>
              <input
                type="number"
                required
                min={0}
                step={500}
                value={form.delivery_fee_per_km}
                onChange={(e) => setForm({ ...form, delivery_fee_per_km: e.target.value })}
                className={inputCls + ' font-semibold'}
              />
              <p className="text-[11px] text-[#7f8892] mt-1">
                100% ongkir menjadi pendapatan bersih toko Anda.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#e6f3f4] border border-[#b9dcdf] text-xs text-[#08434b] flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>Simulasi Jarak {sampleKm} km:</strong> Ongkir otomatis ke pelanggan sebesar{' '}
              <strong>{rupiah(sampleFee)}</strong>.
            </span>
            <span className="font-semibold">
              Radius maksimal: {form.max_service_distance_km || 0} km
            </span>
          </div>

          <div>
            <p className="text-xs font-semibold text-[#3f464d] mb-2.5">
              Metode Layanan yang Disediakan Toko
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {SERVICE_METHODS.map((m) => {
                const checked = Boolean(methodState[m.key]);
                return (
                  <label
                    key={m.key}
                    className={`p-3.5 rounded-xl border cursor-pointer transition ${
                      checked
                        ? 'border-[#0e6b77] bg-[#e6f3f4]/60'
                        : 'border-[#e3dfd6] bg-[#f6f5f1] hover:bg-[#eceae3]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) =>
                          setMethodState({ ...methodState, [m.key]: e.target.checked })
                        }
                        className="accent-[#0e6b77]"
                      />
                      <span className="text-xs font-bold text-[#111315]">{m.label}</span>
                    </div>
                    <p className="text-[11px] text-[#5c656e] mt-1.5 leading-snug">{m.desc}</p>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="btn-press px-5 min-h-[44px] bg-[#0e6b77] hover:bg-[#0a545e] text-white rounded-xl text-xs font-semibold inline-flex items-center gap-2 disabled:opacity-50 transition"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              {saving ? 'Menyimpan...' : 'Simpan Semua Perubahan'}
            </button>
          </div>
        </section>
      </form>
    </div>
  );
}
