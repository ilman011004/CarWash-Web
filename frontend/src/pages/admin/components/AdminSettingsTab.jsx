import React, { useState, useEffect } from 'react';
import api from '../../../services/api';
import { Sliders, Save, AlertTriangle } from 'lucide-react';

const rupiah = (n) => 'Rp ' + parseInt(n || 0, 10).toLocaleString('id-ID');

const inputCls =
  'w-full bg-[#f6f5f1] border border-[#e3dfd6] rounded-xl px-3.5 py-2.5 text-sm text-[#111315] focus:outline-none focus:ring-2 focus:ring-[#0e6b77]/25 focus:border-[#0e6b77] transition';

const SETTING_LABELS = {
  default_commission_rate: {
    label: 'Komisi Platform Default (%)',
    hint: 'Potongan dari harga paket cuci (ongkir 100% milik toko).',
  },
  min_home_service_employees: {
    label: 'Minimal Pegawai Home Service',
    hint: 'Jumlah minimal pegawai yang wajib ditugaskan toko per pesanan home service.',
  },
  store_confirmation_timeout_minutes: {
    label: 'Batas Waktu Konfirmasi Toko (Menit)',
    hint: 'Pesanan otomatis batal & direfund bila toko melewati batas waktu ini.',
  },
  auto_confirm_hours: {
    label: 'Konfirmasi Otomatis Pelanggan (Jam)',
    hint: 'Pesanan selesai otomatis dikonfirmasi & saldo masuk ke toko setelah sekian jam.',
  },
};

export default function AdminSettingsTab({ settings, complaints, onRefresh }) {
  const [values, setValues] = useState({});
  const [savingKey, setSavingKey] = useState('');

  useEffect(() => {
    const map = {};
    (settings || []).forEach((s) => {
      map[s.key] = s.value;
    });
    setValues(map);
  }, [settings]);

  const handleSaveSetting = async (key) => {
    setSavingKey(key);
    try {
      await api.put('/admin/settings', { key, value: String(values[key] ?? '') });
      alert('Pengaturan berhasil disimpan!');
      onRefresh();
    } catch {
      alert('Gagal menyimpan pengaturan');
    } finally {
      setSavingKey('');
    }
  };

  const handleResolveComplaint = async (c, status) => {
    let refundAmount = 0;
    if (status === 'refunded') {
      const input = prompt('Nominal refund (Rp):', String(parseInt(c.total_amount || 0, 10)));
      if (input === null) return;
      refundAmount = parseFloat(input) || 0;
    }
    const notes = prompt('Catatan penyelesaian admin:', '') || '';
    try {
      await api.patch(`/admin/complaints/${c.id}/resolve`, {
        status,
        refund_amount: refundAmount,
        admin_notes: notes,
      });
      alert('Komplain berhasil diproses!');
      onRefresh();
    } catch {
      alert('Gagal memproses komplain');
    }
  };

  return (
    <div className="space-y-8">
      {/* Pengaturan Global */}
      <section className="space-y-4">
        <div>
          <h2 className="font-heading text-lg font-bold text-[#111315] flex items-center gap-2">
            <Sliders className="w-5 h-5 text-[#0e6b77]" aria-hidden="true" />
            <span>Pengaturan Global Platform</span>
          </h2>
          <p className="text-xs text-[#5c656e] mt-0.5">
            Atur komisi default, minimal pegawai home service, serta batas waktu otomatisasi pesanan.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(settings || [])
            .filter(
              (s) =>
                !s.key.startsWith('platform_fee_') && s.key !== 'default_commission_rate'
            )
            .map((s) => {
            const meta = SETTING_LABELS[s.key] || {
              label: s.key,
              hint: s.description || '',
            };
            return (
              <div
                key={s.key}
                className="bg-white rounded-2xl border border-[#e3dfd6] p-5 flex flex-col justify-between gap-3"
              >
                <div>
                  <label className="block font-semibold text-sm text-[#111315]">{meta.label}</label>
                  <p className="text-xs text-[#5c656e] mt-0.5">{meta.hint || s.description}</p>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={values[s.key] ?? ''}
                    onChange={(e) => setValues({ ...values, [s.key]: e.target.value })}
                    className={inputCls + ' font-semibold'}
                  />
                  <button
                    type="button"
                    disabled={savingKey === s.key}
                    onClick={() => handleSaveSetting(s.key)}
                    className="btn-press px-4 min-h-[42px] bg-[#0e6b77] hover:bg-[#0a545e] text-white rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 disabled:opacity-50"
                  >
                    <Save className="w-3.5 h-3.5" aria-hidden="true" />
                    {savingKey === s.key ? '...' : 'Simpan'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Komplain & Refund */}
      <section className="space-y-4">
        <div>
          <h2 className="font-heading text-lg font-bold text-[#111315] flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-[#b45309]" aria-hidden="true" />
            <span>Komplain &amp; Refund ({complaints.length})</span>
          </h2>
          <p className="text-xs text-[#5c656e] mt-0.5">
            Tangani laporan kendala pelanggan dan proses pengembalian dana bila memenuhi syarat.
          </p>
        </div>

        {complaints.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#e3dfd6] p-12 text-center text-sm text-[#5c656e]">
            Tidak ada komplain aktif saat ini.
          </div>
        ) : (
          <div className="space-y-3.5">
            {complaints.map((c) => (
              <div key={c.id} className="bg-white rounded-2xl border border-[#e3dfd6] p-5">
                <div className="flex flex-wrap items-start justify-between gap-2 mb-2.5">
                  <div>
                    <span className="font-mono text-xs font-semibold text-[#5c656e]">
                      #{c.order_code} · Total {rupiah(c.total_amount)}
                    </span>
                    <h3 className="font-heading font-bold text-sm text-[#111315] mt-0.5">
                      {c.customer_name} → {c.store_name}
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold uppercase bg-amber-50 text-amber-800 border border-amber-200">
                    {c.status}
                  </span>
                </div>
                <p className="text-xs text-[#3f464d] bg-[#f6f5f1] border border-[#eceae3] rounded-xl p-3.5 mb-3.5 leading-relaxed">
                  {c.reason}
                </p>

                {['open', 'investigating'].includes(c.status) && (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleResolveComplaint(c, 'refunded')}
                      className="btn-press px-4 min-h-[38px] bg-[#0e6b77] hover:bg-[#0a545e] text-white rounded-xl text-xs font-semibold"
                    >
                      Setujui Refund
                    </button>
                    <button
                      type="button"
                      onClick={() => handleResolveComplaint(c, 'resolved')}
                      className="btn-press px-4 min-h-[38px] bg-[#e6f3f4] hover:bg-[#d5eaec] text-[#08434b] rounded-xl text-xs font-semibold"
                    >
                      Selesaikan Tanpa Refund
                    </button>
                    <button
                      type="button"
                      onClick={() => handleResolveComplaint(c, 'rejected')}
                      className="btn-press px-4 min-h-[38px] bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-xl text-xs font-semibold"
                    >
                      Tolak Komplain
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
