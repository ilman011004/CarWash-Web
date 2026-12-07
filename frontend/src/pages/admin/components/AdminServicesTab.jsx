import React, { useState } from 'react';
import api from '../../../services/api';
import { Plus, Pencil, Trash2, X, Droplets, CheckCircle2 } from 'lucide-react';

const rupiah = (n) => 'Rp ' + parseInt(n || 0, 10).toLocaleString('id-ID');

const inputCls =
  'w-full bg-[#f6f5f1] border border-[#e3dfd6] rounded-xl px-3.5 py-2.5 text-sm text-[#111315] placeholder:text-[#7f8892] focus:outline-none focus:ring-2 focus:ring-[#0e6b77]/25 focus:border-[#0e6b77] transition';

const EMPTY_FORM = {
  name: '',
  tag: 'Favorit',
  is_waterless: false,
  car_price: 65000,
  moto_price: 30000,
  duration: '45 – 60 menit',
  summary: '',
  includesText: '',
  sort_order: 0,
  is_active: true,
};

export default function AdminServicesTab({ services, onRefresh }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, sort_order: services.length + 1 });
    setModalOpen(true);
  };

  const openEdit = (svc) => {
    setEditing(svc);
    const inc = Array.isArray(svc.includes) ? svc.includes : [];
    setForm({
      name: svc.name || '',
      tag: svc.tag || '',
      is_waterless: Boolean(svc.is_waterless),
      car_price: parseInt(svc.car_price || 0, 10),
      moto_price: parseInt(svc.moto_price || 0, 10),
      duration: svc.duration || '45 – 60 menit',
      summary: svc.summary || '',
      includesText: inc.join('\n'),
      sort_order: svc.sort_order || 0,
      is_active: Boolean(svc.is_active),
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      name: form.name,
      tag: form.tag,
      is_waterless: form.is_waterless,
      car_price: Number(form.car_price) || 0,
      moto_price: Number(form.moto_price) || 0,
      duration: form.duration,
      summary: form.summary,
      includes: form.includesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      sort_order: Number(form.sort_order) || 0,
      is_active: form.is_active,
    };

    try {
      if (editing) {
        await api.put(`/admin/services/${editing.id}`, payload);
      } else {
        await api.post('/admin/services', payload);
      }
      setModalOpen(false);
      onRefresh();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyimpan kategori layanan');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (svc) => {
    if (!window.confirm(`Hapus kategori layanan "${svc.name}"?`)) return;
    try {
      await api.delete(`/admin/services/${svc.id}`);
      onRefresh();
    } catch {
      alert('Gagal menghapus layanan');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[#5c656e]">
          Total <strong className="text-[#111315]">{services.length}</strong> kategori layanan tampil
          di halaman Layanan &amp; Kalkulator Estimasi.
        </p>
        <button
          type="button"
          onClick={openCreate}
          className="btn-press px-4 min-h-[40px] bg-[#0e6b77] hover:bg-[#0a545e] text-white rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition"
        >
          <Plus className="w-4 h-4" aria-hidden="true" /> Tambah Layanan
        </button>
      </div>

      {services.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#e3dfd6] p-14 text-center text-sm text-[#5c656e]">
          Belum ada kategori layanan.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {services.map((svc) => {
            const inc = Array.isArray(svc.includes) ? svc.includes : [];
            return (
              <div
                key={svc.id}
                className="bg-white rounded-2xl border border-[#e3dfd6] p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h3 className="font-heading font-bold text-[#111315] text-base">{svc.name}</h3>
                      {svc.is_waterless && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-[#e6f3f4] text-[#08434b] px-2.5 py-0.5 rounded-full">
                          <Droplets className="w-3 h-3" aria-hidden="true" /> Waterless
                        </span>
                      )}
                    </div>
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full shrink-0 ${
                        svc.is_active
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-[#eceae3] text-[#5c656e]'
                      }`}
                    >
                      {svc.is_active ? 'Aktif' : 'Non-aktif'}
                    </span>
                  </div>

                  {svc.tag && (
                    <span className="inline-block text-[11px] font-semibold text-[#5c656e] bg-[#f6f5f1] border border-[#e3dfd6] px-2.5 py-0.5 rounded-lg mb-2.5">
                      {svc.tag} · Urutan #{svc.sort_order}
                    </span>
                  )}
                  <p className="text-xs text-[#5c656e] leading-relaxed mb-3">{svc.summary}</p>

                  {inc.length > 0 && (
                    <ul className="space-y-1.5 mb-3">
                      {inc.map((item, i) => (
                        <li key={i} className="text-xs text-[#3f464d] flex items-start gap-1.5">
                          <CheckCircle2
                            className="w-3.5 h-3.5 text-[#0e6b77] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#eceae3] text-xs">
                    <div>
                      <span className="text-[11px] text-[#5c656e] block">Mobil</span>
                      <strong className="text-[#111315]">{rupiah(svc.car_price)}</strong>
                    </div>
                    <div>
                      <span className="text-[11px] text-[#5c656e] block">Motor</span>
                      <strong className="text-[#111315]">{rupiah(svc.moto_price)}</strong>
                    </div>
                    <div>
                      <span className="text-[11px] text-[#5c656e] block">Durasi</span>
                      <strong className="text-[#3f464d]">{svc.duration}</strong>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-[#eceae3]">
                  <button
                    type="button"
                    onClick={() => openEdit(svc)}
                    className="btn-press px-3 min-h-[36px] rounded-lg bg-[#e6f3f4] text-[#08434b] hover:bg-[#d5eaec] text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(svc)}
                    className="btn-press ml-auto px-3 min-h-[36px] rounded-lg border border-red-200 text-red-700 hover:bg-red-600 hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" /> Hapus
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Tambah / Edit Layanan */}
      {modalOpen && (
        <div
          className="fixed inset-0 bg-[#111315]/55 backdrop-blur-[2px] flex items-center justify-center p-4 z-50 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={editing ? 'Edit Kategori Layanan' : 'Tambah Kategori Layanan'}
        >
          <div className="bg-white rounded-2xl border border-[#e3dfd6] max-w-lg w-full p-6 shadow-2xl relative my-8 max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label="Tutup modal layanan"
              className="absolute top-4 right-4 w-9 h-9 rounded-xl bg-[#f6f5f1] hover:bg-[#eceae3] text-[#3f464d] flex items-center justify-center"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>

            <h3 className="font-heading text-lg font-bold text-[#111315] mb-4 pr-10">
              {editing ? 'Edit Kategori Layanan' : 'Tambah Kategori Layanan'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#3f464d] mb-1">Nama Layanan *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Contoh: Cuci Salju & Vakum"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#3f464d] mb-1">Label / Badge</label>
                  <input
                    type="text"
                    value={form.tag}
                    onChange={(e) => setForm({ ...form, tag: e.target.value })}
                    placeholder="Favorit Harian"
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-[#3f464d] mb-1">Harga Mobil (Rp)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={form.car_price}
                    onChange={(e) => setForm({ ...form, car_price: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#3f464d] mb-1">Harga Motor (Rp)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={form.moto_price}
                    onChange={(e) => setForm({ ...form, moto_price: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#3f464d] mb-1">Urutan</label>
                  <input
                    type="number"
                    value={form.sort_order}
                    onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#3f464d] mb-1">Estimasi Durasi</label>
                <input
                  type="text"
                  value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: e.target.value })}
                  placeholder="45 – 60 menit"
                  className={inputCls}
                />
              </div>

              <div>
                <label className="block font-semibold text-[#3f464d] mb-1">Deskripsi Singkat</label>
                <textarea
                  rows={2}
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                  className={inputCls}
                />
              </div>

              <div>
                <label className="block font-semibold text-[#3f464d] mb-1">
                  Rincian yang Didapat (1 poin per baris)
                </label>
                <textarea
                  rows={4}
                  value={form.includesText}
                  onChange={(e) => setForm({ ...form, includesText: e.target.value })}
                  placeholder={`Cuci bodi snow foam pH netral\nVakum karpet & jok\nSemir ban & kaca bening`}
                  className={inputCls}
                />
              </div>

              <div className="flex flex-wrap gap-5">
                <label className="flex items-center gap-2 font-medium text-[#111315] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_waterless}
                    onChange={(e) => setForm({ ...form, is_waterless: e.target.checked })}
                    className="accent-[#0e6b77]"
                  />
                  <span>Tandai sebagai Paket Waterless</span>
                </label>
                <label className="flex items-center gap-2 font-medium text-[#111315] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                    className="accent-[#0e6b77]"
                  />
                  <span>Aktif (Tampil di Website)</span>
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#eceae3]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 min-h-[42px] border border-[#cfc9bc] rounded-xl text-[#3f464d] font-semibold hover:bg-[#f6f5f1]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-press px-5 min-h-[42px] bg-[#0e6b77] hover:bg-[#0a545e] text-white rounded-xl font-semibold disabled:opacity-50"
                >
                  {saving ? 'Menyimpan...' : 'Simpan Layanan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
