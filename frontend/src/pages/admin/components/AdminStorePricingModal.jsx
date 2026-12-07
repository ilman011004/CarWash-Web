import React, { useState, useEffect } from 'react';
import api from '../../../services/api';
import {
  X,
  MapPin,
  Percent,
  Tag,
  Save,
  CheckCircle2,
  RotateCcw,
  Truck,
  Droplets,
} from 'lucide-react';

const rupiah = (n) => 'Rp ' + parseInt(n || 0, 10).toLocaleString('id-ID');

const inputCls =
  'w-full bg-[#f6f5f1] border border-[#e3dfd6] rounded-xl px-3.5 py-2.5 text-sm text-[#111315] placeholder:text-[#7f8892] focus:outline-none focus:ring-2 focus:ring-[#0e6b77]/25 focus:border-[#0e6b77] transition';

const METHODS = [
  { key: 'home_service', label: 'Home Service' },
  { key: 'pickup_delivery', label: 'Jemput-Antar' },
  { key: 'self_service', label: 'Antar Sendiri' },
];

const EMPTY_CUSTOM = {
  home_service: { percent: '', flat: '' },
  pickup_delivery: { percent: '', flat: '' },
  self_service: { percent: '', flat: '' },
};

function calcLive(base, customRule, globalRule) {
  const b = Math.max(0, Math.round(Number(base) || 0));
  const pct =
    customRule?.percent !== '' && customRule?.percent !== null && customRule?.percent !== undefined
      ? Math.max(0, Number(customRule.percent) || 0)
      : Math.max(0, Number(globalRule?.percent) || 0);
  const flat =
    customRule?.flat !== '' && customRule?.flat !== null && customRule?.flat !== undefined
      ? Math.max(0, Math.round(Number(customRule.flat) || 0))
      : Math.max(0, Math.round(Number(globalRule?.flat) || 0));
  const profit = Math.round(b * (pct / 100)) + flat;
  return { base: b, profit, customer: b + profit, pct, flat };
}

export default function AdminStorePricingModal({ store, onClose, onSaved }) {
  const [subTab, setSubTab] = useState('commission'); // 'commission' | 'preview'
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);

  const [storeDetail, setStoreDetail] = useState(store);
  const [globalFees, setGlobalFees] = useState({
    home_service: { percent: 10, flat: 0 },
    pickup_delivery: { percent: 10, flat: 0 },
    self_service: { percent: 5, flat: 0 },
  });
  const [customForm, setCustomForm] = useState(EMPTY_CUSTOM);
  const [packages, setPackages] = useState([]);
  const [saving, setSaving] = useState(false);

  const fetchConfig = () => {
    setLoading(true);
    api
      .get(`/admin/stores/${store.id}/config`)
      .then((res) => {
        const st = res.data.store;
        setStoreDetail(st);
        setGlobalFees(res.data.global_fees || globalFees);
        setPackages(res.data.packages || []);

        const c = st.custom_platform_fees || {};
        const legacyPct =
          st.custom_commission_rate !== null && st.custom_commission_rate !== undefined
            ? String(st.custom_commission_rate)
            : '';

        const init = {};
        METHODS.forEach(({ key }) => {
          const entry = c[key];
          init[key] = {
            percent:
              entry?.percent !== null && entry?.percent !== undefined
                ? String(entry.percent)
                : !st.custom_platform_fees && legacyPct
                ? legacyPct
                : '',
            flat:
              entry?.flat !== null && entry?.flat !== undefined ? String(entry.flat) : '',
          };
        });
        setCustomForm(init);
      })
      .catch((err) => {
        setNotice({
          type: 'error',
          text: err.response?.data?.message || 'Gagal memuat data toko',
        });
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (store?.id) fetchConfig();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store?.id]);

  const handleSaveCommission = async (e) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const res = await api.put(`/admin/stores/${store.id}/platform-fees`, {
        custom_platform_fees: customForm,
      });
      setNotice({
        type: 'success',
        text: res.data.message || 'Komisi khusus toko berhasil disimpan!',
      });
      fetchConfig();
      onSaved?.();
    } catch (err) {
      setNotice({
        type: 'error',
        text: err.response?.data?.message || 'Gagal menyimpan komisi toko',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleResetToGlobal = async () => {
    setSaving(true);
    setNotice(null);
    try {
      const res = await api.put(`/admin/stores/${store.id}/platform-fees`, {
        custom_platform_fees: null,
      });
      setCustomForm(EMPTY_CUSTOM);
      setNotice({
        type: 'success',
        text: res.data.message || 'Komisi toko dikembalikan ke pengaturan global.',
      });
      fetchConfig();
      onSaved?.();
    } catch (err) {
      setNotice({
        type: 'error',
        text: err.response?.data?.message || 'Gagal mereset komisi',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-[#111315]/55 backdrop-blur-[2px] flex items-center justify-center p-4 z-50 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={`Komisi & Pratinjau Harga ${store.name}`}
    >
      <div className="bg-white rounded-2xl border border-[#e3dfd6] max-w-3xl w-full shadow-2xl relative my-6 flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#eceae3] flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0e6b77]">
              Komisi Platform &amp; Pratinjau Margin Toko
            </p>
            <h3 className="font-heading text-xl font-bold text-[#111315] truncate mt-0.5">
              {store.name}
            </h3>
            <p className="text-xs text-[#5c656e] flex items-center gap-1 mt-0.5 truncate">
              <MapPin className="w-3.5 h-3.5 shrink-0 text-[#0e6b77]" aria-hidden="true" />
              <span className="truncate">{store.address_text}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal komisi toko"
            className="w-9 h-9 rounded-xl bg-[#f6f5f1] hover:bg-[#eceae3] text-[#3f464d] flex items-center justify-center shrink-0 transition"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Sub-tab Switcher */}
        <div className="px-6 pt-4 pb-3 border-b border-[#eceae3] bg-[#f6f5f1]/60 shrink-0">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSubTab('commission')}
              className={`px-4 min-h-[40px] rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition ${
                subTab === 'commission'
                  ? 'bg-[#111315] text-white'
                  : 'bg-white border border-[#e3dfd6] text-[#3f464d] hover:bg-[#eceae3]'
              }`}
            >
              <Percent className="w-4 h-4" aria-hidden="true" />
              Atur Komisi Khusus Toko
            </button>
            <button
              type="button"
              onClick={() => setSubTab('preview')}
              className={`px-4 min-h-[40px] rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition ${
                subTab === 'preview'
                  ? 'bg-[#111315] text-white'
                  : 'bg-white border border-[#e3dfd6] text-[#3f464d] hover:bg-[#eceae3]'
              }`}
            >
              <Tag className="w-4 h-4" aria-hidden="true" />
              Pratinjau Harga &amp; Profit ({packages.length} Paket)
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {notice && (
            <div
              role="status"
              className={`p-3.5 rounded-xl border text-xs font-medium flex items-center gap-2 ${
                notice.type === 'error'
                  ? 'bg-red-50 border-red-200 text-red-700'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-800'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{notice.text}</span>
            </div>
          )}

          {loading ? (
            <div className="py-16 text-center text-sm text-[#5c656e]">
              Memuat aturan komisi dan daftar paket toko...
            </div>
          ) : subTab === 'commission' ? (
            <form onSubmit={handleSaveCommission} className="space-y-5">
              <div className="p-4 rounded-xl bg-[#e6f3f4] border border-[#b9dcdf] text-xs text-[#08434b] leading-relaxed">
                Harga dasar paket, batas jarak, dan ongkir diatur langsung oleh pemilik toko. Di
                sini Anda dapat memberi <strong>komisi markup khusus</strong> untuk toko ini per
                metode layanan. <strong>Kosongkan kolom</strong> bila ingin mengikuti aturan komisi
                global platform.
              </div>

              <div className="space-y-3">
                {METHODS.map(({ key, label }) => {
                  const g = globalFees[key] || { percent: 0, flat: 0 };
                  return (
                    <div
                      key={key}
                      className="p-4 rounded-2xl border border-[#e3dfd6] bg-[#f6f5f1]/60 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-heading font-bold text-sm text-[#111315]">
                          {label}
                        </span>
                        <span className="text-[11px] text-[#5c656e]">
                          Default Global: <strong>{g.percent}%</strong>
                          {Number(g.flat) > 0 ? ` + ${rupiah(g.flat)}` : ''}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-[#3f464d] mb-1">
                            Komisi Khusus (%)
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={100}
                            step="0.5"
                            placeholder={`Global (${g.percent}%)`}
                            value={customForm[key]?.percent ?? ''}
                            onChange={(e) =>
                              setCustomForm((prev) => ({
                                ...prev,
                                [key]: { ...prev[key], percent: e.target.value },
                              }))
                            }
                            className={inputCls + ' bg-white font-semibold'}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#3f464d] mb-1">
                            Komisi Tetap Khusus (Rp)
                          </label>
                          <input
                            type="number"
                            min={0}
                            step={500}
                            placeholder={`Global (${rupiah(g.flat)})`}
                            value={customForm[key]?.flat ?? ''}
                            onChange={(e) =>
                              setCustomForm((prev) => ({
                                ...prev,
                                [key]: { ...prev[key], flat: e.target.value },
                              }))
                            }
                            className={inputCls + ' bg-white font-semibold'}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#eceae3]">
                <button
                  type="button"
                  onClick={handleResetToGlobal}
                  disabled={saving}
                  className="px-4 min-h-[42px] border border-[#cfc9bc] rounded-xl text-[#3f464d] text-xs font-semibold hover:bg-[#f6f5f1] inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  Ikuti Komisi Global
                </button>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 min-h-[42px] border border-[#cfc9bc] rounded-xl text-[#3f464d] text-xs font-semibold hover:bg-[#f6f5f1]"
                  >
                    Tutup
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="btn-press px-5 min-h-[42px] bg-[#0e6b77] hover:bg-[#0a545e] text-white rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <Save className="w-4 h-4" aria-hidden="true" />
                    {saving ? 'Menyimpan...' : 'Simpan Komisi Toko'}
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              {/* Info Aturan Toko (Read-only) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-[#f6f5f1] border border-[#e3dfd6] flex items-center gap-2.5">
                  <Truck className="w-4 h-4 text-[#0e6b77] shrink-0" aria-hidden="true" />
                  <span>
                    Batas Jarak Toko:{' '}
                    <strong className="text-[#111315]">
                      {parseFloat(storeDetail?.max_service_distance_km || 0)} km
                    </strong>
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-[#f6f5f1] border border-[#e3dfd6] flex items-center gap-2.5">
                  <Tag className="w-4 h-4 text-[#0e6b77] shrink-0" aria-hidden="true" />
                  <span>
                    Tarif Ongkir Toko:{' '}
                    <strong className="text-[#111315]">
                      {rupiah(storeDetail?.delivery_fee_per_km)} / km
                    </strong>{' '}
                    (100% milik toko)
                  </span>
                </div>
              </div>

              {packages.length === 0 ? (
                <div className="p-10 rounded-2xl border border-dashed border-[#cfc9bc] text-center text-xs text-[#5c656e]">
                  Pemilik toko belum menambahkan paket cuci.
                </div>
              ) : (
                <div className="space-y-3.5">
                  {packages.map((pkg) => (
                    <div
                      key={pkg.id}
                      className="p-4 rounded-2xl border border-[#e3dfd6] bg-white space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <h4 className="font-heading font-bold text-sm text-[#111315]">
                            {pkg.name}
                          </h4>
                          {pkg.is_waterless && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold bg-[#e6f3f4] text-[#08434b] px-2 py-0.5 rounded-full">
                              <Droplets className="w-3 h-3" aria-hidden="true" /> Waterless
                            </span>
                          )}
                        </div>
                        <span
                          className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full ${
                            pkg.is_active
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : 'bg-[#eceae3] text-[#5c656e]'
                          }`}
                        >
                          {pkg.is_active ? 'Aktif' : 'Non-aktif'}
                        </span>
                      </div>

                      <div className="rounded-xl border border-[#eceae3] overflow-hidden text-xs">
                        <div className="grid grid-cols-4 bg-[#f6f5f1] px-3 py-2 text-[11px] font-semibold text-[#5c656e] border-b border-[#eceae3]">
                          <span>Metode</span>
                          <span>Harga Toko</span>
                          <span>Profit Anda</span>
                          <span>Bayar Pelanggan</span>
                        </div>
                        <div className="divide-y divide-[#eceae3]">
                          {METHODS.map(({ key, label }) => {
                            const carBase =
                              pkg[`price_car_${key}`] ?? pkg.price_car ?? 0;
                            const motoBase =
                              pkg[`price_motorcycle_${key}`] ?? pkg.price_motorcycle ?? 0;
                            const car = calcLive(carBase, customForm[key], globalFees[key]);
                            const moto = calcLive(motoBase, customForm[key], globalFees[key]);

                            return (
                              <div
                                key={key}
                                className="grid grid-cols-4 px-3 py-2.5 items-center gap-2"
                              >
                                <span className="font-semibold text-[#111315]">{label}</span>
                                <div>
                                  <span className="block text-[#111315]">
                                    Mbl: {rupiah(car.base)}
                                  </span>
                                  <span className="block text-[#5c656e]">
                                    Mtr: {rupiah(moto.base)}
                                  </span>
                                </div>
                                <div className="font-semibold text-[#08434b]">
                                  <span className="block">+{rupiah(car.profit)}</span>
                                  <span className="block text-[#0e6b77]">
                                    +{rupiah(moto.profit)}
                                  </span>
                                </div>
                                <div className="font-bold text-[#111315]">
                                  <span className="block">{rupiah(car.customer)}</span>
                                  <span className="block text-[#3f464d]">
                                    {rupiah(moto.customer)}
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
