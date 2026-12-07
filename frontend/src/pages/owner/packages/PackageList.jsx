import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api from '../../../services/api';
import {
  Tag,
  Plus,
  Pencil,
  Trash2,
  Droplets,
  Clock,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
} from 'lucide-react';

const rupiah = (n) => 'Rp ' + parseInt(n || 0, 10).toLocaleString('id-ID');

const SERVICE_METHODS = [
  { key: 'home_service', short: 'Home Service' },
  { key: 'pickup_delivery', short: 'Jemput-Antar' },
  { key: 'self_service', short: 'Antar Sendiri' },
];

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

export default function PackageList({ store, packages = [], platformFees = {}, onRefresh }) {
  const location = useLocation();
  const [notice, setNotice] = useState(location.state?.notice || null);
  const [busyId, setBusyId] = useState(null);

  const handleToggleActive = async (pkg) => {
    setBusyId(pkg.id);
    setNotice(null);
    try {
      await api.put(`/owner/packages/${pkg.id}`, {
        store_id: store.id,
        is_active: !pkg.is_active,
      });
      setNotice({
        type: 'success',
        text: `Paket "${pkg.name}" berhasil ${!pkg.is_active ? 'diaktifkan' : 'dinonaktifkan'}.`,
      });
      onRefresh?.();
    } catch (err) {
      setNotice({
        type: 'error',
        text: err.response?.data?.message || 'Gagal mengubah status paket',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (pkg) => {
    if (!window.confirm(`Hapus paket "${pkg.name}" dari toko Anda?`)) return;
    setBusyId(pkg.id);
    setNotice(null);
    try {
      const res = await api.delete(`/owner/packages/${pkg.id}`, {
        params: { store_id: store.id },
      });
      setNotice({
        type: 'success',
        text: res.data.message || 'Paket berhasil dihapus.',
      });
      onRefresh?.();
    } catch (err) {
      setNotice({
        type: 'error',
        text: err.response?.data?.message || 'Gagal menghapus paket',
      });
    } finally {
      setBusyId(null);
    }
  };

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

      {/* Bar Aksi Atas */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#eceae3] text-[#111315] flex items-center justify-center shrink-0">
            <Tag className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-heading text-lg font-bold text-[#111315]">
              Daftar Paket Cuci ({packages.length})
            </h2>
            <p className="text-xs text-[#5c656e]">
              Harga bersih terima toko untuk Home Service, Jemput-Antar, dan Antar Sendiri.
            </p>
          </div>
        </div>

        <Link
          to="/owner/packages/create"
          className="btn-press px-4 min-h-[42px] bg-[#0e6b77] hover:bg-[#0a545e] text-white rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Tambah Paket Baru
        </Link>
      </div>

      {/* Info Ringkas Markup */}
      <div className="p-4 rounded-2xl bg-[#fef8ec] border border-[#f3d9a4] text-xs text-[#7c4a03] flex items-start gap-2.5 leading-relaxed">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#b45309]" aria-hidden="true" />
        <div>
          <strong>Toko terima 100% harga bersih.</strong> Harga tayang ke pelanggan otomatis
          ditambah markup platform: Home Service{' '}
          <strong>{formatRuleBadge(platformFees?.home_service)}</strong>, Jemput-Antar{' '}
          <strong>{formatRuleBadge(platformFees?.pickup_delivery)}</strong>, Antar Sendiri{' '}
          <strong>{formatRuleBadge(platformFees?.self_service)}</strong>.
        </div>
      </div>

      {/* Daftar Paket */}
      {packages.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#e3dfd6] p-14 text-center">
          <p className="font-heading font-bold text-base text-[#111315]">
            Belum ada paket cuci di toko ini
          </p>
          <p className="text-xs text-[#5c656e] mt-1 mb-5">
            Tambahkan paket cuci pertama Anda agar pelanggan mulai bisa memesan.
          </p>
          <Link
            to="/owner/packages/create"
            className="btn-press inline-flex items-center gap-1.5 px-5 min-h-[44px] bg-[#0e6b77] hover:bg-[#0a545e] text-white rounded-xl text-xs font-semibold transition"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Tambah Paket Pertama
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {packages.map((pkg) => (
            <div
              key={pkg.id}
              className={`bg-white rounded-2xl border p-5 flex flex-col justify-between gap-4 transition ${
                pkg.is_active ? 'border-[#e3dfd6]' : 'border-[#e3dfd6] opacity-75'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <h3 className="font-heading font-bold text-[#111315] text-base">{pkg.name}</h3>
                    {pkg.is_waterless && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold bg-[#e6f3f4] text-[#08434b] px-2 py-0.5 rounded-full">
                        <Droplets className="w-3 h-3" aria-hidden="true" /> Waterless
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#5c656e]">
                      <Clock className="w-3.5 h-3.5 text-[#0e6b77]" aria-hidden="true" />
                      {pkg.estimated_duration_minutes || 60} mnt
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                        pkg.is_active
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-[#eceae3] text-[#5c656e]'
                      }`}
                    >
                      {pkg.is_active ? 'Aktif' : 'Non-aktif'}
                    </span>
                  </div>
                </div>

                {pkg.description && (
                  <p className="text-xs text-[#5c656e] leading-relaxed mb-3">{pkg.description}</p>
                )}

                <div className="rounded-xl border border-[#eceae3] overflow-hidden text-xs">
                  <div className="grid grid-cols-3 bg-[#f6f5f1] px-3 py-2 text-[11px] font-semibold text-[#5c656e] border-b border-[#eceae3]">
                    <span>Metode</span>
                    <span>Mobil (Bersih → Tayang)</span>
                    <span>Motor (Bersih → Tayang)</span>
                  </div>
                  <div className="divide-y divide-[#eceae3]">
                    {SERVICE_METHODS.map((m) => {
                      const mp = pkg.pricing?.[m.key];
                      const baseCar =
                        mp?.mobil?.base_price ?? pkg[`price_car_${m.key}`] ?? pkg.price_car ?? 0;
                      const custCar =
                        mp?.mobil?.customer_price ??
                        calcCustomerPrice(baseCar, platformFees?.[m.key]);
                      const baseMoto =
                        mp?.motor?.base_price ??
                        pkg[`price_motorcycle_${m.key}`] ??
                        pkg.price_motorcycle ??
                        0;
                      const custMoto =
                        mp?.motor?.customer_price ??
                        calcCustomerPrice(baseMoto, platformFees?.[m.key]);

                      return (
                        <div key={m.key} className="grid grid-cols-3 px-3 py-2 items-center gap-2">
                          <span className="font-semibold text-[#111315]">{m.short}</span>
                          <div>
                            <span className="font-semibold text-[#111315] block">
                              {rupiah(baseCar)}
                            </span>
                            <span className="text-[11px] text-[#0e6b77]">
                              Tayang {rupiah(custCar)}
                            </span>
                          </div>
                          <div>
                            <span className="font-semibold text-[#111315] block">
                              {rupiah(baseMoto)}
                            </span>
                            <span className="text-[11px] text-[#0e6b77]">
                              Tayang {rupiah(custMoto)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#eceae3]">
                <Link
                  to={`/owner/packages/${pkg.id}/edit`}
                  className="btn-press px-3.5 min-h-[38px] rounded-xl bg-[#e6f3f4] text-[#08434b] hover:bg-[#d5eaec] text-xs font-semibold inline-flex items-center gap-1.5 transition"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" /> Edit Paket
                </Link>
                <button
                  type="button"
                  disabled={busyId === pkg.id}
                  onClick={() => handleToggleActive(pkg)}
                  className="btn-press px-3.5 min-h-[38px] rounded-xl bg-[#eceae3] text-[#3f464d] hover:bg-[#e3dfd6] text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50 transition"
                >
                  {pkg.is_active ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" aria-hidden="true" /> Nonaktifkan
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" /> Aktifkan
                    </>
                  )}
                </button>
                <button
                  type="button"
                  disabled={busyId === pkg.id}
                  onClick={() => handleDelete(pkg)}
                  className="btn-press ml-auto px-3.5 min-h-[38px] rounded-xl border border-red-200 text-red-700 hover:bg-red-600 hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" /> Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
