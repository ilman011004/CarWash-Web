import React, { useState } from 'react';
import api from '../../../services/api';
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Search,
  Sparkles,
  Upload,
  Eye,
  EyeOff,
  ExternalLink,
} from 'lucide-react';

const CATEGORIES = [
  'Perawatan Mobil',
  'Perawatan Motor',
  'Tips Waterless',
  'Musim Hujan',
  'Detailing',
];

const inputCls =
  'w-full bg-[#f6f5f1] border border-[#e3dfd6] rounded-xl px-3.5 py-2.5 text-sm text-[#111315] placeholder:text-[#7f8892] focus:outline-none focus:ring-2 focus:ring-[#0e6b77]/25 focus:border-[#0e6b77] transition';

const EMPTY_FORM = {
  title: '',
  slug: '',
  category: 'Perawatan Mobil',
  author: 'Tim CarWashHub',
  author_role: 'Editor CarWashHub',
  read_time: '4 menit baca',
  image_url: '',
  excerpt: '',
  body: '',
  is_featured: false,
  is_published: true,
};

export default function AdminBlogTab({ posts, onRefresh }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (post) => {
    setEditing(post);
    setForm({
      title: post.title || '',
      slug: post.slug || '',
      category: post.category || 'Perawatan Mobil',
      author: post.author || 'Tim CarWashHub',
      author_role: post.author_role || 'Editor CarWashHub',
      read_time: post.read_time || '4 menit baca',
      image_url: post.image_url || '',
      excerpt: post.excerpt || '',
      body: post.body || '',
      is_featured: Boolean(post.is_featured),
      is_published: Boolean(post.is_published),
    });
    setModalOpen(true);
  };

  const handleUploadCover = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('image', file);
    try {
      const res = await api.post('/admin/upload-image', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((prev) => ({ ...prev, image_url: res.data.image_url }));
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mengunggah gambar');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/admin/blogs/${editing.id}`, form);
      } else {
        await api.post('/admin/blogs', form);
      }
      setModalOpen(false);
      onRefresh();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyimpan artikel');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (post) => {
    if (!window.confirm(`Hapus artikel "${post.title}" secara permanen?`)) return;
    try {
      await api.delete(`/admin/blogs/${post.id}`);
      onRefresh();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menghapus artikel');
    }
  };

  const handleTogglePublish = async (post) => {
    try {
      await api.put(`/admin/blogs/${post.id}`, {
        ...post,
        is_published: !post.is_published,
      });
      onRefresh();
    } catch {
      alert('Gagal mengubah status terbit');
    }
  };

  const q = search.trim().toLowerCase();
  const filtered = posts.filter((p) => {
    if (statusFilter === 'published' && !p.is_published) return false;
    if (statusFilter === 'draft' && p.is_published) return false;
    if (!q) return true;
    return (
      (p.title || '').toLowerCase().includes(q) ||
      (p.category || '').toLowerCase().includes(q) ||
      (p.author || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            ['all', `Semua (${posts.length})`],
            ['published', `Terbit (${posts.filter((p) => p.is_published).length})`],
            ['draft', `Draft (${posts.filter((p) => !p.is_published).length})`],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setStatusFilter(key)}
              className={`px-4 min-h-[38px] rounded-full text-xs font-semibold transition ${
                statusFilter === key
                  ? 'bg-[#111315] text-white'
                  : 'bg-white border border-[#e3dfd6] text-[#3f464d] hover:bg-[#eceae3]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search
              className="w-4 h-4 text-[#7f8892] absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari judul atau kategori..."
              aria-label="Cari artikel blog"
              className={inputCls + ' pl-10 py-2 text-xs bg-white'}
            />
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="btn-press px-4 min-h-[40px] bg-[#0e6b77] hover:bg-[#0a545e] text-white rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Tulis Artikel
          </button>
        </div>
      </div>

      {/* Daftar Artikel */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#e3dfd6] p-14 text-center text-sm text-[#5c656e]">
          Belum ada artikel yang cocok.
        </div>
      ) : (
        <div className="space-y-3.5">
          {filtered.map((post) => (
            <div
              key={post.id}
              className="bg-white rounded-2xl border border-[#e3dfd6] p-4 sm:p-5 flex flex-col sm:flex-row gap-4 items-start"
            >
              <div className="w-full sm:w-36 h-28 rounded-xl bg-[#eceae3] overflow-hidden shrink-0">
                {post.image_url ? (
                  <img
                    src={post.image_url}
                    alt={post.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-[#5c656e]">
                    Tanpa Cover
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0 w-full">
                <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#e6f3f4] text-[#08434b]">
                    {post.category}
                  </span>
                  <span
                    className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                      post.is_published
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-[#eceae3] text-[#5c656e]'
                    }`}
                  >
                    {post.is_published ? 'Terbit' : 'Draft'}
                  </span>
                  {post.is_featured && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                      <Sparkles className="w-3 h-3" aria-hidden="true" /> Pilihan
                    </span>
                  )}
                </div>

                <h3 className="font-heading font-bold text-[#111315] text-base line-clamp-1">
                  {post.title}
                </h3>
                <p className="text-xs text-[#5c656e] line-clamp-2 mt-1 leading-relaxed">
                  {post.excerpt}
                </p>
                <p className="text-[11px] text-[#7f8892] mt-2">
                  {post.author} · {post.read_time} ·{' '}
                  <span className="font-mono text-[#5c656e]">/blog/{post.slug}</span>
                </p>

                <div className="flex flex-wrap items-center gap-2 mt-3.5 pt-3 border-t border-[#eceae3]">
                  <button
                    type="button"
                    onClick={() => openEdit(post)}
                    className="btn-press px-3 min-h-[36px] rounded-lg bg-[#e6f3f4] text-[#08434b] hover:bg-[#d5eaec] text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTogglePublish(post)}
                    className="btn-press px-3 min-h-[36px] rounded-lg bg-[#eceae3] text-[#3f464d] hover:bg-[#e3dfd6] text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    {post.is_published ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" aria-hidden="true" /> Jadikan Draft
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" /> Terbitkan
                      </>
                    )}
                  </button>
                  {post.is_published && (
                    <a
                      href={`/blog/${post.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 min-h-[36px] rounded-lg border border-[#e3dfd6] text-[#3f464d] hover:bg-[#f6f5f1] text-xs font-medium inline-flex items-center gap-1.5"
                    >
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" /> Pratinjau
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(post)}
                    className="btn-press sm:ml-auto px-3 min-h-[36px] rounded-lg border border-red-200 text-red-700 hover:bg-red-600 hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" /> Hapus
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Tambah / Edit Artikel */}
      {modalOpen && (
        <div
          className="fixed inset-0 bg-[#111315]/55 backdrop-blur-[2px] flex items-center justify-center p-4 z-50 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={editing ? 'Edit Artikel Blog' : 'Tulis Artikel Baru'}
        >
          <div className="bg-white rounded-2xl border border-[#e3dfd6] max-w-2xl w-full p-6 shadow-2xl relative my-8 max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label="Tutup modal artikel"
              className="absolute top-4 right-4 w-9 h-9 rounded-xl bg-[#f6f5f1] hover:bg-[#eceae3] text-[#3f464d] flex items-center justify-center"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>

            <h3 className="font-heading text-lg font-bold text-[#111315] mb-4 pr-10">
              {editing ? 'Edit Artikel Blog' : 'Tulis Artikel Baru'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#3f464d] mb-1">Judul Artikel *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Contoh: Tips Cuci Mobil Tanpa Baret di Rumah"
                  className={inputCls}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#3f464d] mb-1">Kategori</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className={inputCls}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-[#3f464d] mb-1">
                    Slug URL (opsional, otomatis dari judul)
                  </label>
                  <input
                    type="text"
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    placeholder="tips-cuci-mobil-tanpa-baret"
                    className={inputCls + ' font-mono'}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-[#3f464d] mb-1">Penulis</label>
                  <input
                    type="text"
                    value={form.author}
                    onChange={(e) => setForm({ ...form, author: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#3f464d] mb-1">Jabatan Penulis</label>
                  <input
                    type="text"
                    value={form.author_role}
                    onChange={(e) => setForm({ ...form, author_role: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#3f464d] mb-1">Waktu Baca</label>
                  <input
                    type="text"
                    value={form.read_time}
                    onChange={(e) => setForm({ ...form, read_time: e.target.value })}
                    placeholder="4 menit baca"
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#3f464d] mb-1">
                  Gambar Cover (URL atau Upload)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={form.image_url}
                    onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                    placeholder="https://... atau unggah dari komputer"
                    className={inputCls}
                  />
                  <label className="px-4 min-h-[42px] rounded-xl bg-[#eceae3] hover:bg-[#e3dfd6] text-[#111315] font-semibold cursor-pointer flex items-center gap-1.5 shrink-0 transition">
                    <Upload className="w-4 h-4" aria-hidden="true" />
                    <span>{uploading ? '...' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleUploadCover}
                      className="hidden"
                    />
                  </label>
                </div>
                {form.image_url && (
                  <img
                    src={form.image_url}
                    alt="Preview cover"
                    className="mt-2.5 h-32 w-full object-cover rounded-xl border border-[#e3dfd6]"
                  />
                )}
              </div>

              <div>
                <label className="block font-semibold text-[#3f464d] mb-1">
                  Ringkasan Singkat (Excerpt)
                </label>
                <textarea
                  rows={2}
                  value={form.excerpt}
                  onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                  placeholder="Ringkasan 1-2 kalimat yang tampil di kartu blog..."
                  className={inputCls}
                />
              </div>

              <div>
                <label className="block font-semibold text-[#3f464d] mb-1">
                  Isi Artikel *{' '}
                  <span className="font-normal text-[#5c656e]">
                    (Baris kosong antar paragraf, awali &quot;## &quot; untuk subjudul, &quot;- &quot; untuk poin tips)
                  </span>
                </label>
                <textarea
                  rows={8}
                  required
                  value={form.body}
                  onChange={(e) => setForm({ ...form, body: e.target.value })}
                  placeholder={`Paragraf pembuka...\n\n## Subjudul Pertama\nPenjelasan lengkap...\n\n- Poin tips pertama\n- Poin tips kedua`}
                  className={inputCls + ' font-mono text-xs leading-relaxed'}
                />
              </div>

              <div className="flex flex-wrap gap-5 pt-1">
                <label className="flex items-center gap-2 font-medium text-[#111315] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_published}
                    onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                    className="accent-[#0e6b77]"
                  />
                  <span>Langsung Terbitkan (Tampil di Website)</span>
                </label>
                <label className="flex items-center gap-2 font-medium text-[#111315] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                    className="accent-[#0e6b77]"
                  />
                  <span>Jadikan Artikel Pilihan (Featured)</span>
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
                  {saving ? 'Menyimpan...' : editing ? 'Simpan Perubahan' : 'Terbitkan Artikel'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
