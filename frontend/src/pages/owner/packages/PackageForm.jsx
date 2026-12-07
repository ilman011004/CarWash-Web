import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../../../services/api';
import { ArrowLeft, Save, Home, Truck, Store, AlertCircle } from 'lucide-react';

const rupiah = (n) => 'Rp ' + parseInt(n || 0, 10).toLocaleString('id-ID');

const inputCls =
  'w-full bg-[#f6f5f1] border border-[#e3dfd6] rounded-xl px-3.5 py-2.5 text-sm text-[#111315] placeholder:text-[#7f8892] focus:outline-none focus:ring-2 focus:ring-[#0e6b77]/25 focus:border-[#0e6b77] transition';

const SERVICE_METHODS = [
  {
    key: 'home_service',
    label: 'Home Service',
    desc: 'Tim pegawai datang ke rumah pelanggan',
    icon: Home,
  },
  {
    key: 'pickup_delivery',
    label: 'Jemput-Antar',
    desc: 'Kendaraan dijemput lalu diantar kembali',
    icon: Truck,
  },
  {
    key: 'self_service',
    label: 'Antar Sendiri ke Toko',
    desc: 'Pelanggan datang langsung ke toko',
    icon: Store,
  },
];

const EMPTY_FORM = {
  name: '',
  description: '',
  price_car_home_service: 65000,
  price_motorcycle_home_service: 30000,
  price_car_pickup_delivery: 60000,
  price_motorcycle_pickup_delivery: 25000,
  price_car_self_service: 50000,
  price_motorcycle_self_service: 20000,
  estimated_duration_minutes: 60,
  is_waterless: false,
  is_active: true,
};

function calcCustomerPrice(base, feeRule) {
  const b = Math.max(0, Math.round(Number(base) || 0));
  const pct = Math.max(0, Number(feeRule?.percent) || 0);
  const flat = Math.max(0, Math.round(Number(feeRule?.flat) || 0));
  return b + Math.round(b * (pct / 100)) + flat;
}

function formatRuleBadge(rule) {
  if (!rule) return '0%';
  const parts = [];
  if (Number(rule.percent) > 0) parts.push(`${rule.percent}%`);
  if (Number(rule.flat) > 0) parts.push(rupiah(rule.flat));
  return parts.length > 0 ? `+${parts.join(' + ')}` : '0%';
}

export default function PackageForm({
  mode = 'create',
  store,
  packages = [],
  platformFees = {},
  onSaved,
}) {
  const navigate = useNavigate();
  const { packageId } = useParams();

  const editingPkg =
    mode === 'edit' ? packages.find((p) => String(p.id) === String(packageId)) : null;

  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [mode, packageId]);

  useEffect(() => {
    if (mode === 'edit' && editingPkg) {
      setForm({
        name: editingPkg.name || '',
        description: editingPkg.description || '',
        price_car_home_service: parseInt(
          editingPkg.price_car_home_service ?? editingPkg.price_car ?? 0,
          10
        ),
        price_motorcycle_home_service: parseInt(
          editingPkg.price_motorcycle_home_service ?? editingPkg.price_motorcycle ?? 0,
          10
        ),
        price_car_pickup_delivery: parseInt(
          editingPkg.price_car_pickup_delivery ?? editingPkg.price_car ?? 0,
          10
        ),
        price_motorcycle_pickup_delivery: parseInt(
          editingPkg.price_motorcycle_pickup_delivery ?? editingPkg.price_motorcycle ?? 0,
          10
        ),
        price_car_self_service: parseInt(
          editingPkg.price_car_self_service ?? editingPkg.price_car ?? 0,
          10
        ),
        price_motorcycle_self_service: parseInt(
          editingPkg.price_motorcycle_self_service ?? editingPkg.price_motorcycle ?? 0,
          10
        ),
        estimated_duration_minutes: parseInt(editingPkg.estimated_duration_minutes || 60, 10),
        is_waterless: Boolean(editingPkg.is_waterless),
        is_active: Boolean(editingPkg.is_active),
      });
    } else if (mode === 'create') {
      setForm(EMPTY_FORM);
    }
  }, [mode, editingPkg]);

  if (mode === 'edit' && !editingPkg) {
    return (
      <div className="bg-white rounded-2xl border border-[#e3dfd6] p-12 text-center space-y-4">
        <p className="font-heading text-lg font-bold text-[#111315]">Paket tidak ditemukan.</p>
        <p className="text-xs text-[#5c656e]">
          Paket mungkin sudah dihapus atau bukan milik cabang toko yang sedang aktif.
        </p>
        <Link
          to="/owner/packages"
          className="btn-press inline-flex items-center gap-1.5 px-5 min-h-[42px] bg-[#0e6b77] hover:bg-[#0a545e] text-white rounded-xl text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Kembali ke Daftar Paket
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    const payload = {
      store_id: store.id,
      name: form.name.trim(),
      description: form.description.trim(),
      price_car_home_service: Number(form.price_car_home_service),
      price_motorcycle_home_service: Number(form.price_motorcycle_home_service),
      price_car_pickup_delivery: Number(form.price_car_pickup_delivery),
      price_motorcycle_pickup_delivery: Number(form.price_motorcycle_pickup_delivery),
      price_car_self_service: Number(form.price_car_self_service),
      price_motorcycle_self_service: Number(form.price_motorcycle_self_service),
      estimated_duration_minutes: Number(form.estimated_duration_minutes) || 60,
      is_waterless: Boolean(form.is_waterless),
      is_active: Boolean(form.is_active),
    };

    try {
      let message = 'Paket berhasil disimpan!';
      if (mode === 'edit') {
        const res = await api.put(`/owner/packages/${editingPkg.id}`, payload);
        message = res.data.message || 'Perubahan paket berhasil disimpan!';
      } else {
        const res = await api.post('/owner/packages', payload);
        message = res.data.message || 'Paket cuci baru berhasil ditambahkan!';
      }
      await onSaved?.();
      navigate('/owner/packages', {
        replace: true,
        state: { notice: { type: 'success', text: message } },
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menyimpan paket cuci');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Breadcrumb & Kembali */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/owner/packages"
          className="inline-flex items-center gap-1.5 px-3.5 min-h-[38px] rounded-xl bg-white border border-[#e3dfd6] hover:bg-[#eceae3] text-xs font-semibold text-[#111315] transition"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Kembali ke Daftar Paket
        </Link>
        <p className="text-xs text-[#5c656e]">
          Paket &amp; Harga /{' '}
          <strong className="text-[#111315]">
            {mode === 'edit' ? `Edit: ${editingPkg.name}` : 'Tambah Paket Baru'}
          </strong>
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Kolom Kiri (2/3): Input Form */}
        <div className="lg:col-span-2 space-y-5">
          {/* Card 1: Informasi Dasar Paket */}
          <div className="bg-white rounded-2xl border border-[#e3dfd6] p-6 space-y-4">
            <h2 className="font-heading text-base font-bold text-[#111315]">
              1. Informasi Dasar Paket
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#3f464d] mb-1.5">
                  Nama Paket *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Contoh: Cuci Salju + Vakum Interior"
                  className={inputCls}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3f464d] mb-1.5">
                  Durasi (Menit)
                </label>
                <input
                  type="number"
                  min={10}
                  max={600}
                  value={form.estimated_duration_minutes}
                  onChange={(e) => setForm({ ...form, estimated_duration_minutes: e.target.value })}
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3f464d] mb-1.5">
                Deskripsi Layanan
              </label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Jelaskan rincian pencucian, shampo snow foam, vakum, semir ban, dll..."
                className={inputCls}
              />
            </div>

            <div className="flex flex-wrap gap-6 pt-1 text-xs">
              <label className="flex items-center gap-2 font-medium text-[#111315] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_waterless}
                  onChange={(e) => setForm({ ...form, is_waterless: e.target.checked })}
                  className="accent-[#0e6b77]"
                />
                <span>Paket Waterless (tanpa sumber air)</span>
              </label>
              <label className="flex items-center gap-2 font-medium text-[#111315] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                  className="accent-[#0e6b77]"
                />
                <span>Aktif (langsung tampil ke pelanggan)</span>
              </label>
            </div>
          </div>

          {/* Card 2: Harga Bersih per Metode */}
          <div className="bg-white rounded-2xl border border-[#e3dfd6] p-6 space-y-4">
            <div>
              <h2 className="font-heading text-base font-bold text-[#111315]">
                2. Harga Bersih Terima Toko per Metode
              </h2>
              <p className="text-xs text-[#5c656e] mt-0.5">
                Nominal di bawah adalah pendapatan bersih yang Anda terima penuh (100%).
              </p>
            </div>

            <div className="space-y-3.5">
              {SERVICE_METHODS.map(({ key, label, desc, icon: Icon }) => {
                const carField = `price_car_${key}`;
                const motoField = `price_motorcycle_${key}`;
                const rule = platformFees?.[key];

                return (
                  <div
                    key={key}
                    className="p-4 rounded-xl bg-[#f6f5f1] border border-[#e3dfd6] space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="w-8 h-8 rounded-lg bg-white border border-[#e3dfd6] text-[#0e6b77] flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <div>
                          <p className="font-heading font-bold text-sm text-[#111315] leading-tight">
                            {label}
                          </p>
                          <p className="text-[11px] text-[#5c656e]">{desc}</p>
                        </div>
                      </div>
                      <span className="text-[11px] font-semibold text-[#08434b] bg-[#e6f3f4] px-2.5 py-0.5 rounded-full">
                        Markup Platform {formatRuleBadge(rule)}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div>
                        <label className="block font-semibold text-[#3f464d] mb-1">
                          Harga Bersih Mobil (Rp) *
                        </label>
                        <input
                          type="number"
                          required
                          min={0}
                          step={1000}
                          value={form[carField]}
                          onChange={(e) => setForm({ ...form, [carField]: e.target.value })}
                          className={inputCls + ' bg-white font-semibold'}
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-[#3f464d] mb-1">
                          Harga Bersih Motor (Rp) *
                        </label>
                        <input
                          type="number"
                          required
                          min={0}
                          step={1000}
                          value={form[motoField]}
                          onChange={(e) => setForm({ ...form, [motoField]: e.target.value })}
                          className={inputCls + ' bg-white font-semibold'}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Kolom Kanan (1/3): Pratinjau Harga Tayang Pelanggan (Sticky) */}
        <aside className="bg-white rounded-2xl border border-[#e3dfd6] p-6 space-y-4 lg:sticky lg:top-24">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0e6b77]">
              Pratinjau Live
            </p>
            <h3 className="font-heading text-base font-bold text-[#111315] mt-0.5">
              Harga Tayang di Pelanggan
            </h3>
            <p className="text-xs text-[#5c656e] mt-1">
              Otomatis dihitung dari harga bersih Anda + markup komisi platform.
            </p>
          </div>

          <div className="space-y-2.5 text-xs">
            {SERVICE_METHODS.map(({ key, label }) => {
              const rule = platformFees?.[key];
              const carNet = Number(form[`price_car_${key}`] || 0);
              const motoNet = Number(form[`price_motorcycle_${key}`] || 0);
              const carCust = calcCustomerPrice(carNet, rule);
              const motoCust = calcCustomerPrice(motoNet, rule);

              return (
                <div
                  key={key}
                  className="p-3.5 rounded-xl bg-[#f6f5f1] border border-[#e3dfd6] space-y-1.5"
                >
                  <p className="font-heading font-bold text-[#111315]">{label}</p>
                  <div className="flex justify-between text-[#5c656e]">
                    <span>Mobil (Anda {rupiah(carNet)})</span>
                    <strong className="text-[#0e6b77]">{rupiah(carCust)}</strong>
                  </div>
                  <div className="flex justify-between text-[#5c656e]">
                    <span>Motor (Anda {rupiah(motoNet)})</span>
                    <strong className="text-[#0e6b77]">{rupiah(motoCust)}</strong>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-[#eceae3] space-y-2">
            <button
              type="submit"
              disabled={saving}
              className="btn-press w-full min-h-[44px] bg-[#0e6b77] hover:bg-[#0a545e] text-white rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-50 transition"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              {saving
                ? 'Menyimpan...'
                : mode === 'edit'
                ? 'Simpan Perubahan Paket'
                : 'Simpan Paket Baru'}
            </button>

            <Link
              to="/owner/packages"
              className="w-full min-h-[42px] border border-[#cfc9bc] hover:bg-[#f6f5f1] text-[#3f464d] rounded-xl text-xs font-semibold inline-flex items-center justify-center transition"
            >
              Batal
            </Link>
          </div>
        </aside>
      </form>
    </div>
  );
}
