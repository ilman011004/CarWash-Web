import React, { useState } from 'react';
import api from '../../../services/api';
import { Plus, Pencil, Trash2, X, Mail, CheckCircle2, MessageSquare } from 'lucide-react';

const FAQ_CATEGORIES = [
  'Pemesanan & Pembayaran',
  'Home Service & Air',
  'Hujan, Batal & Refund',
  'Privasi GPS & Chat',
  'Mitra Toko',
];

const inputCls =
  'w-full bg-[#f6f5f1] border border-[#e3dfd6] rounded-xl px-3.5 py-2.5 text-sm text-[#111315] placeholder:text-[#7f8892] focus:outline-none focus:ring-2 focus:ring-[#0e6b77]/25 focus:border-[#0e6b77] transition';

const EMPTY_FAQ = {
  category: 'Pemesanan & Pembayaran',
  question: '',
  answer: '',
  sort_order: 0,
  is_active: true,
};

export default function AdminFaqTab({ faqs, contacts, onRefresh }) {
  const [subTab, setSubTab] = useState('faq'); // 'faq' | 'contacts'
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FAQ);
  const [saving, setSaving] = useState(false);

  const unreadCount = contacts.filter((c) => c.status === 'unread').length;

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_FAQ, sort_order: faqs.length + 1 });
    setModalOpen(true);
  };

  const openEdit = (faq) => {
    setEditing(faq);
    setForm({
      category: faq.category || 'Pemesanan & Pembayaran',
      question: faq.question || '',
      answer: faq.answer || '',
      sort_order: faq.sort_order || 0,
      is_active: Boolean(faq.is_active),
    });
    setModalOpen(true);
  };

  const handleSaveFaq = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/admin/faqs/${editing.id}`, form);
      } else {
        await api.post('/admin/faqs', form);
      }
      setModalOpen(false);
      onRefresh();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyimpan FAQ');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteFaq = async (faq) => {
    if (!window.confirm('Hapus pertanyaan FAQ ini?')) return;
    try {
      await api.delete(`/admin/faqs/${faq.id}`);
      onRefresh();
    } catch {
      alert('Gagal menghapus FAQ');
    }
  };

  const handleUpdateContact = async (c, status) => {
    try {
      await api.patch(`/admin/contacts/${c.id}`, { status });
      onRefresh();
    } catch {
      alert('Gagal mengubah status pesan');
    }
  };

  const handleDeleteContact = async (c) => {
    if (!window.confirm(`Hapus pesan dari ${c.name}?`)) return;
    try {
      await api.delete(`/admin/contacts/${c.id}`);
      onRefresh();
    } catch {
      alert('Gagal menghapus pesan');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex p-1 bg-white border border-[#e3dfd6] rounded-xl text-xs font-semibold">
          <button
            type="button"
            onClick={() => setSubTab('faq')}
            className={`px-4 min-h-[36px] rounded-lg transition ${
              subTab === 'faq' ? 'bg-[#111315] text-white' : 'text-[#5c656e] hover:bg-[#f6f5f1]'
            }`}
          >
            Basis Pengetahuan FAQ ({faqs.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('contacts')}
            className={`px-4 min-h-[36px] rounded-lg transition inline-flex items-center gap-1.5 ${
              subTab === 'contacts'
                ? 'bg-[#111315] text-white'
                : 'text-[#5c656e] hover:bg-[#f6f5f1]'
            }`}
          >
            <span>Pesan Kontak ({contacts.length})</span>
            {unreadCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-[#d97706] text-white text-[10px]">
                {unreadCount}
              </span>
            )}
          </button>
        </div>

        {subTab === 'faq' && (
          <button
            type="button"
            onClick={openCreate}
            className="btn-press px-4 min-h-[40px] bg-[#0e6b77] hover:bg-[#0a545e] text-white rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition"
          >
            <Plus className="w-4 h-4" aria-hidden="true" /> Tambah FAQ
          </button>
        )}
      </div>

      {/* SUBTAB: KELOLA FAQ */}
      {subTab === 'faq' && (
        <div className="space-y-3.5">
          {faqs.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#e3dfd6] p-14 text-center text-sm text-[#5c656e]">
              Belum ada FAQ untuk Asisten AI.
            </div>
          ) : (
            faqs.map((f) => (
              <div key={f.id} className="bg-white rounded-2xl border border-[#e3dfd6] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#e6f3f4] text-[#08434b]">
                    {f.category} · #{f.sort_order}
                  </span>
                  <span
                    className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                      f.is_active
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-[#eceae3] text-[#5c656e]'
                    }`}
                  >
                    {f.is_active ? 'Aktif di AI' : 'Disembunyikan'}
                  </span>
                </div>
                <h3 className="font-heading font-bold text-sm text-[#111315] mb-1.5">
                  {f.question}
                </h3>
                <p className="text-xs text-[#5c656e] leading-relaxed">{f.answer}</p>

                <div className="flex items-center gap-2 mt-4 pt-3 border-t border-[#eceae3]">
                  <button
                    type="button"
                    onClick={() => openEdit(f)}
                    className="btn-press px-3 min-h-[36px] rounded-lg bg-[#e6f3f4] text-[#08434b] hover:bg-[#d5eaec] text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteFaq(f)}
                    className="btn-press ml-auto px-3 min-h-[36px] rounded-lg border border-red-200 text-red-700 hover:bg-red-600 hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" /> Hapus
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* SUBTAB: PESAN KONTAK MASUK */}
      {subTab === 'contacts' && (
        <div className="space-y-3.5">
          {contacts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#e3dfd6] p-14 text-center text-sm text-[#5c656e]">
              <MessageSquare className="w-8 h-8 mx-auto text-[#cfc9bc] mb-2" aria-hidden="true" />
              Belum ada pesan masuk dari pengunjung.
            </div>
          ) : (
            contacts.map((c) => (
              <div
                key={c.id}
                className={`bg-white rounded-2xl border p-5 ${
                  c.status === 'unread'
                    ? 'border-[#0e6b77] ring-1 ring-[#0e6b77]/20'
                    : 'border-[#e3dfd6]'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-heading font-bold text-sm text-[#111315]">{c.name}</h3>
                      <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#eceae3] text-[#3f464d]">
                        {c.topic}
                      </span>
                    </div>
                    <p className="text-xs text-[#08434b] font-mono flex items-center gap-1.5 mt-1">
                      <Mail className="w-3.5 h-3.5 text-[#0e6b77]" aria-hidden="true" /> {c.email}
                    </p>
                  </div>
                  <span
                    className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                      c.status === 'unread'
                        ? 'bg-amber-50 text-amber-800 border border-amber-200'
                        : c.status === 'replied'
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-[#eceae3] text-[#5c656e]'
                    }`}
                  >
                    {c.status === 'unread'
                      ? 'Baru'
                      : c.status === 'replied'
                      ? 'Sudah Dibalas'
                      : 'Dibaca'}
                  </span>
                </div>

                <p className="text-xs text-[#3f464d] bg-[#f6f5f1] border border-[#eceae3] rounded-xl p-3.5 leading-relaxed whitespace-pre-wrap">
                  {c.message}
                </p>

                <div className="flex flex-wrap items-center gap-2 mt-3.5 pt-3 border-t border-[#eceae3] text-xs">
                  <span className="text-[11px] text-[#7f8892]">
                    {new Date(c.created_at).toLocaleString('id-ID')}
                  </span>
                  <div className="flex items-center gap-2 sm:ml-auto">
                    {c.status !== 'replied' && (
                      <button
                        type="button"
                        onClick={() => handleUpdateContact(c, 'replied')}
                        className="btn-press px-3 min-h-[36px] rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 font-semibold inline-flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" /> Tandai Selesai
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteContact(c)}
                      className="btn-press px-3 min-h-[36px] rounded-lg border border-red-200 text-red-700 hover:bg-red-600 hover:text-white font-semibold inline-flex items-center gap-1.5 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" /> Hapus
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Modal Tambah / Edit FAQ */}
      {modalOpen && (
        <div
          className="fixed inset-0 bg-[#111315]/55 backdrop-blur-[2px] flex items-center justify-center p-4 z-50"
          role="dialog"
          aria-modal="true"
          aria-label={editing ? 'Edit FAQ' : 'Tambah Pertanyaan FAQ'}
        >
          <div className="bg-white rounded-2xl border border-[#e3dfd6] max-w-lg w-full p-6 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label="Tutup modal FAQ"
              className="absolute top-4 right-4 w-9 h-9 rounded-xl bg-[#f6f5f1] hover:bg-[#eceae3] text-[#3f464d] flex items-center justify-center"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
            <h3 className="font-heading text-lg font-bold text-[#111315] mb-4 pr-10">
              {editing ? 'Edit FAQ' : 'Tambah Pertanyaan FAQ'}
            </h3>

            <form onSubmit={handleSaveFaq} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-[#3f464d] mb-1">Kategori</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className={inputCls}
                  >
                    {FAQ_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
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
                <label className="block font-semibold text-[#3f464d] mb-1">Pertanyaan *</label>
                <input
                  type="text"
                  required
                  value={form.question}
                  onChange={(e) => setForm({ ...form, question: e.target.value })}
                  className={inputCls}
                />
              </div>

              <div>
                <label className="block font-semibold text-[#3f464d] mb-1">Jawaban *</label>
                <textarea
                  rows={4}
                  required
                  value={form.answer}
                  onChange={(e) => setForm({ ...form, answer: e.target.value })}
                  className={inputCls}
                />
              </div>

              <label className="flex items-center gap-2 font-medium text-[#111315] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                  className="accent-[#0e6b77]"
                />
                <span>Aktif (Digunakan Asisten AI Chatbot saat menjawab pelanggan)</span>
              </label>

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
                  {saving ? 'Menyimpan...' : 'Simpan FAQ'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
