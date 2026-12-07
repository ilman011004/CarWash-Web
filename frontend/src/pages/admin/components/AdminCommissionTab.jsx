import React, { useState, useEffect } from 'react';
import api from '../../../services/api';
import { Percent, Save, CheckCircle2, Calculator, Home, Truck, Store } from 'lucide-react';

const rupiah = (n) => 'Rp ' + parseInt(n || 0, 10).toLocaleString('id-ID');

const inputCls =
  'w-full bg-[#f6f5f1] border border-[#e3dfd6] rounded-xl px-3.5 py-2.5 text-sm text-[#111315] font-semibold focus:outline-none focus:ring-2 focus:ring-[#0e6b77]/25 focus:border-[#0e6b77] transition';

const METHODS = [
  {
    key: 'home_service',
    label: 'Home Service',
    desc: 'Tim pegawai mencuci di lokasi pelanggan',
    icon: Home,
  },
  {
    key: 'pickup_delivery',
    label: 'Jemput-Antar',
    desc: 'Kendaraan dijemput ke toko lalu diantar kembali',
    icon: Truck,
  },
  {
    key: 'self_service',
    label: 'Antar Sendiri ke Toko',
    desc: 'Pelanggan datang langsung ke toko',
    icon: Store,
  },
];

export default function AdminCommissionTab({ globalFees, onRefresh }) {
  const [fees, setFees] = useState({
    home_service: { percent: 10, flat: 0 },
    pickup_delivery: { percent: 10, flat: 0 },
    self_service: { percent: 5, flat: 0 },
  });
  const [simPrice, setSimPrice] = useState(50000);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    if (!globalFees) return;
    setFees({
      home_service: {
        percent: globalFees.home_service?.percent ?? 10,
        flat: globalFees.home_service?.flat ?? 0,
      },
      pickup_delivery: {
        percent: globalFees.pickup_delivery?.percent ?? 10,
        flat: globalFees.pickup_delivery?.flat ?? 0,
      },
      self_service: {
        percent: globalFees.self_service?.percent ?? 5,
        flat: globalFees.self_service?.flat ?? 0,
      },
    });
  }, [globalFees]);

  const updateField = (methodKey, field, val) => {
    setFees((prev) => ({
      ...prev,
      [methodKey]: {
        ...prev[methodKey],
        [field]: val,
      },
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const payload = {};
      METHODS.forEach(({ key }) => {
        payload[key] = {
          percent: Number(fees[key]?.percent || 0),
          flat: Number(fees[key]?.flat || 0),
        };
      });
      const res = await api.put('/admin/platform-fees', payload);
      setNotice({
        type: 'success',
        text: res.data.message || 'Komisi markup platform global berhasil disimpan!',
      });
      onRefresh?.();
    } catch (err) {
      setNotice({
        type: 'error',
        text: err.response?.data?.message || 'Gagal menyimpan komisi platform',
      });
    } finally {
      setSaving(false);
    }
  };

  const baseSim = Math.max(0, Number(simPrice) || 0);

  return (
    <div className="space-y-6">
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

      {/* Penjelasan Cara Kerja */}
      <div className="rounded-2xl bg-[#111315] text-white p-6 border border-[#23272b]">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5fc3ce]">
          Model Markup Otomatis
        </p>
        <h2 className="font-heading text-xl font-bold mt-1">
          Atur Keuntungan Platform per Metode Layanan
        </h2>
        <p className="text-xs text-[#b5bcc4] mt-2 max-w-2xl leading-relaxed">
          Pihak toko bebas mengisi harga bersih mereka sendiri. Komisi yang Anda atur di bawah ini
          akan <strong>otomatis ditambahkan ke harga tayang pelanggan</strong> saat mereka memilih
          metode layanan. Toko tetap menerima 100% harga bersih + 100% ongkir, sedangkan selisih
          markup masuk sebagai pendapatan platform Anda.
        </p>
      </div>

      {/* Form Pengaturan Global per Metode */}
      <form onSubmit={handleSave} className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {METHODS.map(({ key, label, desc, icon: Icon }) => {
            const pct = Number(fees[key]?.percent || 0);
            const flat = Number(fees[key]?.flat || 0);
            const profit = Math.round(baseSim * (pct / 100)) + Math.round(flat);
            const finalPrice = baseSim + profit;

            return (
              <div
                key={key}
                className="bg-white rounded-2xl border border-[#e3dfd6] p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2.5 mb-1">
                    <span className="w-9 h-9 rounded-xl bg-[#e6f3f4] text-[#0e6b77] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="font-heading font-bold text-base text-[#111315]">{label}</h3>
                      <p className="text-[11px] text-[#5c656e]">{desc}</p>
                    </div>
                  </div>

                  <div className="space-y-3 mt-4 pt-4 border-t border-[#eceae3]">
                    <div>
                      <label className="block text-xs font-semibold text-[#3f464d] mb-1">
                        Markup Persentase (%)
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          step="0.5"
                          value={fees[key]?.percent ?? 0}
                          onChange={(e) => updateField(key, 'percent', e.target.value)}
                          className={inputCls + ' pr-9'}
                        />
                        <Percent
                          className="w-4 h-4 text-[#7f8892] absolute right-3 top-1/2 -translate-y-1/2"
                          aria-hidden="true"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#3f464d] mb-1">
                        Markup Nominal Tetap (Rp)
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={500}
                        value={fees[key]?.flat ?? 0}
                        onChange={(e) => updateField(key, 'flat', e.target.value)}
                        className={inputCls}
                      />
                    </div>
                  </div>
                </div>

                {/* Live Mini Preview */}
                <div className="p-3.5 rounded-xl bg-[#f6f5f1] border border-[#e3dfd6] text-xs space-y-1">
                  <div className="flex justify-between text-[#5c656e]">
                    <span>Jika harga toko</span>
                    <span className="font-semibold text-[#111315]">{rupiah(baseSim)}</span>
                  </div>
                  <div className="flex justify-between text-[#08434b]">
                    <span>Anda dapat</span>
                    <span className="font-bold">+{rupiah(profit)}</span>
                  </div>
                  <div className="flex justify-between pt-1.5 border-t border-[#e3dfd6] font-bold text-[#111315]">
                    <span>Pelanggan bayar</span>
                    <span className="font-heading text-[#0e6b77]">{rupiah(finalPrice)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bar Simulasi & Simpan */}
        <div className="bg-white rounded-2xl border border-[#e3dfd6] p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3f464d]">
              <Calculator className="w-4 h-4 text-[#0e6b77]" aria-hidden="true" />
              Uji Simulasi Harga Toko (Rp):
            </span>
            <input
              type="number"
              min={0}
              step={5000}
              value={simPrice}
              onChange={(e) => setSimPrice(e.target.value)}
              aria-label="Contoh harga bersih toko untuk simulasi"
              className="w-40 bg-[#f6f5f1] border border-[#e3dfd6] rounded-xl px-3 py-2 text-sm font-bold text-[#111315] focus:outline-none focus:border-[#0e6b77]"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="btn-press px-6 min-h-[44px] bg-[#0e6b77] hover:bg-[#0a545e] text-white rounded-xl text-xs font-semibold inline-flex items-center gap-2 disabled:opacity-50 transition"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            {saving ? 'Menyimpan...' : 'Simpan Komisi Global Platform'}
          </button>
        </div>
      </form>
    </div>
  );
}
