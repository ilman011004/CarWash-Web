import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import WorkspaceLayout from '../../components/WorkspaceLayout';
import {
  Store,
  DollarSign,
  AlertTriangle,
  X,
  Mail,
  KeyRound,
  Eye,
  EyeOff,
  User,
  Phone,
  Percent,
  Search,
  TrendingUp,
  Trash2,
  LayoutDashboard,
  BadgeCheck,
  ChevronRight,
  Wallet,
  BookOpen,
  Layers,
  HelpCircle,
  Sliders,
  Star,
  RefreshCw,
  Tag,
  Truck,
} from 'lucide-react';
import AdminBlogTab from './components/AdminBlogTab';
import AdminServicesTab from './components/AdminServicesTab';
import AdminFaqTab from './components/AdminFaqTab';
import AdminSettingsTab from './components/AdminSettingsTab';
import AdminStorePricingModal from './components/AdminStorePricingModal';
import AdminCommissionTab from './components/AdminCommissionTab';

const rupiah = (n) => 'Rp ' + parseInt(n || 0, 10).toLocaleString('id-ID');

const inputCls =
  'w-full bg-[#f6f5f1] border border-[#e3dfd6] rounded-xl px-3.5 py-2.5 text-sm text-[#111315] placeholder:text-[#7f8892] focus:outline-none focus:ring-2 focus:ring-[#0e6b77]/25 focus:border-[#0e6b77] transition';

const STORE_FILTERS = [
  { key: 'all', label: 'Semua', test: () => true },
  { key: 'unverified', label: 'Belum Verifikasi', test: (s) => !s.is_verified },
  { key: 'inactive', label: 'Non-aktif', test: (s) => !s.is_active },
];

const W_FILTERS = [
  { key: 'pending', label: 'Menunggu', test: (w) => w.status === 'pending' },
  { key: 'all', label: 'Semua', test: () => true },
];

const W_STATUS = {
  pending: { label: 'Menunggu', cls: 'bg-amber-50 text-amber-800 border border-amber-200' },
  approved: { label: 'Disetujui', cls: 'bg-emerald-50 text-emerald-800 border border-emerald-200' },
  rejected: { label: 'Ditolak', cls: 'bg-red-50 text-red-700 border border-red-200' },
};

const TAB_META = {
  overview: {
    title: 'Ringkasan Platform',
    subtitle: 'Pantau performa pesanan, GMV, komisi, dan aktivitas mitra.',
  },
  stores: {
    title: 'Toko & Pemilik',
    subtitle: 'Verifikasi mitra, atur komisi khusus per toko, tinjau margin, atau kelola akun pemilik.',
  },
  commissions: {
    title: 'Komisi Platform',
    subtitle: 'Atur markup keuntungan platform (%) dan nominal tetap (Rp) untuk setiap metode layanan.',
  },
  withdrawals: {
    title: 'Penarikan Saldo',
    subtitle: 'Tinjau dan proses pencairan dana dari toko mitra.',
  },
  settings: {
    title: 'Komplain & Pengaturan',
    subtitle: 'Konfigurasi aturan global platform dan penyelesaian komplain pelanggan.',
  },
  blogs: {
    title: 'Blog & Artikel',
    subtitle: 'Kelola artikel edukasi yang tampil di halaman Blog dan Beranda.',
  },
  services: {
    title: 'Kategori Layanan',
    subtitle: 'Atur katalog layanan dan estimasi harga dasar di situs publik.',
  },
  faqs: {
    title: 'Pengetahuan AI & Kontak',
    subtitle: 'Kelola basis pengetahuan FAQ untuk Asisten AI serta pesan masuk.',
  },
};

function Pill({ children, cls }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap ${cls}`}>
      {children}
    </span>
  );
}

function StatCard({ icon: Icon, label, value, tone, onClick }) {
  const tones = {
    teal: 'bg-[#e6f3f4] text-[#0e6b77]',
    amber: 'bg-amber-50 text-amber-700',
    emerald: 'bg-emerald-50 text-emerald-700',
    stone: 'bg-[#eceae3] text-[#111315]',
  };
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      className="card-lift text-left bg-white rounded-2xl border border-[#e3dfd6] p-5 enabled:hover:border-[#cfc9bc] transition"
    >
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${tones[tone]}`}>
        <Icon className="w-5 h-5" aria-hidden="true" />
      </div>
      <p className="font-heading text-2xl font-bold text-[#111315] leading-none">{value}</p>
      <p className="text-xs text-[#5c656e] mt-1.5 font-medium">{label}</p>
    </button>
  );
}

function Modal({ children, onClose, title }) {
  return (
    <div
      className="fixed inset-0 bg-[#111315]/55 backdrop-blur-[2px] flex items-center justify-center p-4 z-50"
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Dialog'}
    >
      <div className="bg-white rounded-2xl border border-[#e3dfd6] max-w-md w-full p-6 shadow-2xl relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup jendela"
          className="absolute top-4 right-4 w-9 h-9 rounded-xl bg-[#f6f5f1] hover:bg-[#eceae3] text-[#3f464d] flex items-center justify-center transition"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
        {children}
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [report, setReport] = useState(null);
  const [stores, setStores] = useState([]);
  const [globalFees, setGlobalFees] = useState(null);
  const [withdrawals, setWithdrawals] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [settings, setSettings] = useState([]);
  const [blogPosts, setBlogPosts] = useState([]);
  const [serviceCats, setServiceCats] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [tab, setTab] = useState('overview');
  const [searchStore, setSearchStore] = useState('');
  const [storeFilter, setStoreFilter] = useState('all');
  const [wFilter, setWFilter] = useState('pending');

  // Modal Reset Password Owner
  const [resetModalUser, setResetModalUser] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [resetting, setResetting] = useState(false);

  // Modal Atur Komisi Khusus & Pratinjau Margin per Toko
  const [pricingModalStore, setPricingModalStore] = useState(null);

  // Modal Hapus Toko
  const [deleteModalStore, setDeleteModalStore] = useState(null);
  const [deleteConfirmName, setDeleteConfirmName] = useState('');
  const [deleting, setDeleting] = useState(false);

  const loadAdminData = (isManual = false) => {
    if (isManual) setRefreshing(true);
    Promise.all([
      api.get('/admin/reports/dashboard'),
      api.get('/admin/stores'),
      api.get('/admin/withdrawals'),
      api.get('/admin/complaints'),
      api.get('/admin/settings'),
      api.get('/admin/blogs'),
      api.get('/admin/services'),
      api.get('/admin/faqs'),
      api.get('/admin/contacts'),
    ])
      .then(([repRes, storesRes, wRes, cRes, setRes, blogRes, svcRes, faqRes, contactRes]) => {
        setReport(repRes.data);
        setStores(storesRes.data.stores || []);
        setGlobalFees(storesRes.data.global_fees || null);
        setWithdrawals(wRes.data.withdrawals || []);
        setComplaints(cRes.data.complaints || []);
        setSettings(setRes.data.settings || []);
        setBlogPosts(blogRes.data.posts || []);
        setServiceCats(svcRes.data.services || []);
        setFaqs(faqRes.data.faqs || []);
        setContacts(contactRes.data.contacts || []);
      })
      .catch((err) => console.error('Gagal memuat data admin:', err))
      .finally(() => {
        setLoading(false);
        setRefreshing(false);
      });
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleToggleStoreStatus = async (storeId, currentVerified, currentActive) => {
    try {
      await api.patch(`/admin/stores/${storeId}/status`, {
        is_verified: !currentVerified,
        is_active: currentActive,
      });
      alert('Status verifikasi toko berhasil diubah!');
      loadAdminData();
    } catch {
      alert('Gagal mengubah status toko');
    }
  };

  const handleToggleActiveStore = async (storeId, currentActive) => {
    try {
      await api.patch(`/admin/stores/${storeId}/status`, { is_active: !currentActive });
      alert(`Toko berhasil ${!currentActive ? 'diaktifkan' : 'dinonaktifkan'}!`);
      loadAdminData();
    } catch {
      alert('Gagal mengubah status aktif toko');
    }
  };

  const handleDeleteStore = async (e) => {
    e.preventDefault();
    setDeleting(true);
    try {
      const res = await api.delete(`/admin/stores/${deleteModalStore.id}`, {
        data: { confirm_name: deleteConfirmName },
      });
      alert(res.data.message);
      setDeleteModalStore(null);
      setDeleteConfirmName('');
      loadAdminData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menghapus toko');
    } finally {
      setDeleting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      return alert('Password minimal 6 karakter!');
    }
    setResetting(true);
    try {
      const res = await api.patch(`/admin/owners/${resetModalUser.owner_user_id}/reset-password`, {
        new_password: newPassword,
      });
      alert(res.data.message);
      setResetModalUser(null);
      setNewPassword('');
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal reset password');
    } finally {
      setResetting(false);
    }
  };

  const handleProcessWithdrawal = async (wId, status) => {
    const notes = prompt(`Masukkan catatan admin untuk status [${status}]:`);
    if (notes === null) return;
    try {
      await api.patch(`/admin/withdrawals/${wId}`, { status, admin_notes: notes });
      alert(`Penarikan dana berhasil di-${status}!`);
      loadAdminData();
    } catch {
      alert('Gagal memproses penarikan');
    }
  };

  // Data turunan
  const unverifiedCount = stores.filter((s) => !s.is_verified).length;
  const activeCount = stores.filter((s) => s.is_active).length;
  const pendingW = withdrawals.filter((w) => w.status === 'pending');
  const pendingWAmount = pendingW.reduce((sum, w) => sum + parseFloat(w.amount || 0), 0);
  const openComplaintsCount = complaints.filter((c) => ['open', 'investigating'].includes(c.status)).length;
  const unreadContactsCount = contacts.filter((c) => c.status === 'unread').length;
  const topStores = report?.top_stores || [];

  const q = searchStore.toLowerCase();
  const filteredStores = stores
    .filter(STORE_FILTERS.find((f) => f.key === storeFilter).test)
    .filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.owner_email.toLowerCase().includes(q) ||
        s.owner_name.toLowerCase().includes(q)
    );
  const filteredW = withdrawals.filter(W_FILTERS.find((f) => f.key === wFilter).test);

  const navGroups = [
    {
      title: 'Operasional',
      items: [
        { key: 'overview', label: 'Ringkasan', icon: LayoutDashboard },
        { key: 'stores', label: 'Toko & Pemilik', icon: Store, badge: unverifiedCount },
        { key: 'commissions', label: 'Komisi Platform', icon: Percent },
        { key: 'withdrawals', label: 'Penarikan Saldo', icon: Wallet, badge: pendingW.length },
        { key: 'settings', label: 'Komplain & Aturan', icon: Sliders, badge: openComplaintsCount },
      ],
    },
    {
      title: 'Konten Website (CRUD)',
      items: [
        { key: 'blogs', label: 'Blog & Artikel', icon: BookOpen, count: blogPosts.length },
        { key: 'services', label: 'Kategori Layanan', icon: Layers, count: serviceCats.length },
        {
          key: 'faqs',
          label: 'Pengetahuan AI',
          icon: HelpCircle,
          badge: unreadContactsCount,
          count: faqs.length,
        },
      ],
    },
  ];

  const meta = TAB_META[tab] || TAB_META.overview;

  return (
    <WorkspaceLayout
      portalLabel="Super Admin Console"
      title={meta.title}
      subtitle={meta.subtitle}
      navGroups={navGroups}
      activeTab={tab}
      onSelectTab={setTab}
      topBarActions={
        <button
          type="button"
          onClick={() => loadAdminData(true)}
          disabled={refreshing}
          aria-label="Muat ulang data admin"
          className="inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-xl border border-[#e3dfd6] bg-white hover:bg-[#f6f5f1] text-xs font-semibold text-[#3f464d] transition disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span className="hidden md:inline">Perbarui</span>
        </button>
      }
    >
      {loading ? (
        <div className="bg-white rounded-2xl border border-[#e3dfd6] py-20 text-center text-[#5c656e] text-sm">
          Memuat data Panel Super Admin...
        </div>
      ) : (
        <>
          {/* ---------- RINGKASAN ---------- */}
          {tab === 'overview' && (
            <div className="space-y-6">
              {/* Primary KPI Strip */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white rounded-2xl border border-[#e3dfd6] p-6">
                  <p className="text-[11px] text-[#5c656e] font-semibold uppercase tracking-wider">
                    Total Pesanan
                  </p>
                  <p className="font-heading text-3xl font-bold text-[#111315] mt-2">
                    {report?.summary?.total_orders || 0}
                  </p>
                  <p className="text-xs text-emerald-700 font-medium mt-2.5 flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                    Transaksi tercatat di platform
                  </p>
                </div>

                <div className="bg-white rounded-2xl border border-[#e3dfd6] p-6">
                  <p className="text-[11px] text-[#5c656e] font-semibold uppercase tracking-wider">
                    Gross GMV
                  </p>
                  <p className="font-heading text-3xl font-bold text-[#0e6b77] mt-2">
                    {rupiah(report?.summary?.total_gross_gmv)}
                  </p>
                  <p className="text-xs text-[#5c656e] mt-2.5">
                    Akumulasi volume bruto layanan
                  </p>
                </div>

                <div className="rounded-2xl bg-[#111315] text-white p-6 border border-[#23272b]">
                  <p className="text-[11px] text-[#5fc3ce] font-semibold uppercase tracking-wider">
                    Pendapatan Komisi
                  </p>
                  <p className="font-heading text-3xl font-bold mt-2">
                    {rupiah(report?.summary?.total_platform_revenue)}
                  </p>
                  <p className="text-xs text-[#9ea6ae] mt-2.5">
                    Laba bersih platform dari komisi paket
                  </p>
                </div>
              </div>

              {/* Actionable Quick Stats */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                  icon={Store}
                  label="Total Toko Mitra"
                  value={stores.length}
                  tone="stone"
                  onClick={() => {
                    setStoreFilter('all');
                    setTab('stores');
                  }}
                />
                <StatCard
                  icon={BadgeCheck}
                  label="Toko Aktif"
                  value={activeCount}
                  tone="emerald"
                  onClick={() => {
                    setStoreFilter('all');
                    setTab('stores');
                  }}
                />
                <StatCard
                  icon={BookOpen}
                  label="Artikel Blog"
                  value={blogPosts.length}
                  tone="teal"
                  onClick={() => setTab('blogs')}
                />
                <StatCard
                  icon={DollarSign}
                  label="Penarikan Menunggu"
                  value={pendingW.length}
                  tone="amber"
                  onClick={() => {
                    setWFilter('pending');
                    setTab('withdrawals');
                  }}
                />
              </div>

              {/* Attention Queue */}
              {(unverifiedCount > 0 || pendingW.length > 0 || unreadContactsCount > 0) && (
                <div className="bg-[#fef8ec] border border-[#f3d9a4] rounded-2xl p-5 space-y-2.5">
                  <p className="font-heading text-sm font-bold text-[#7c4a03]">
                    Perlu Tindakan Segera
                  </p>
                  <div className="flex flex-col gap-1.5 text-sm text-[#7c4a03]">
                    {unverifiedCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setStoreFilter('unverified');
                          setTab('stores');
                        }}
                        className="inline-flex items-center gap-1.5 w-fit hover:underline font-medium"
                      >
                        <span>{unverifiedCount} toko menunggu verifikasi</span>
                        <ChevronRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                    {pendingW.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setWFilter('pending');
                          setTab('withdrawals');
                        }}
                        className="inline-flex items-center gap-1.5 w-fit hover:underline font-medium"
                      >
                        <span>
                          {pendingW.length} pengajuan penarikan senilai {rupiah(pendingWAmount)}
                        </span>
                        <ChevronRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                    {unreadContactsCount > 0 && (
                      <button
                        type="button"
                        onClick={() => setTab('faqs')}
                        className="inline-flex items-center gap-1.5 w-fit hover:underline font-medium"
                      >
                        <span>{unreadContactsCount} pesan kontak baru belum dibaca</span>
                        <ChevronRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Top Stores */}
              <div className="bg-white rounded-2xl border border-[#e3dfd6] p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-heading font-bold text-base text-[#111315]">
                    Toko Mitra Teratas
                  </h2>
                  <button
                    type="button"
                    onClick={() => setTab('stores')}
                    className="text-xs font-semibold text-[#0e6b77] hover:underline inline-flex items-center gap-1"
                  >
                    Kelola semua <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
                {topStores.length === 0 ? (
                  <p className="text-sm text-[#5c656e] py-6 text-center">Belum ada data transaksi toko.</p>
                ) : (
                  <div className="divide-y divide-[#eceae3]">
                    {topStores.map((t, i) => (
                      <div key={t.id} className="flex items-center gap-3.5 py-3.5">
                        <span className="w-7 h-7 rounded-lg bg-[#eceae3] text-[#111315] text-xs font-bold flex items-center justify-center shrink-0">
                          {i + 1}
                        </span>
                        <span className="flex-1 font-semibold text-[#111315] text-sm truncate">
                          {t.name}
                        </span>
                        <span className="text-xs text-[#5c656e]">{t.total_orders} pesanan</span>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#b45309] bg-amber-50 px-2.5 py-1 rounded-full">
                          <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
                          {parseFloat(t.avg_rating || 0).toFixed(1)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ---------- TOKO & PEMILIK ---------- */}
          {tab === 'stores' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {STORE_FILTERS.map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      onClick={() => setStoreFilter(f.key)}
                      className={`px-4 min-h-[38px] rounded-full text-xs font-semibold transition ${
                        storeFilter === f.key
                          ? 'bg-[#111315] text-white'
                          : 'bg-white border border-[#e3dfd6] text-[#3f464d] hover:bg-[#eceae3]'
                      }`}
                    >
                      {f.label} ({stores.filter(f.test).length})
                    </button>
                  ))}
                </div>

                <div className="relative w-full sm:w-72">
                  <Search
                    className="w-4 h-4 text-[#7f8892] absolute left-3.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={searchStore}
                    onChange={(e) => setSearchStore(e.target.value)}
                    placeholder="Cari toko atau email pemilik..."
                    aria-label="Cari toko atau email pemilik"
                    className={inputCls + ' pl-10 bg-white'}
                  />
                </div>
              </div>

              {filteredStores.length === 0 ? (
                <div className="bg-white rounded-2xl border border-[#e3dfd6] text-sm text-[#5c656e] text-center py-14">
                  Tidak ada toko yang cocok dengan pencarian Anda.
                </div>
              ) : (
                <div className="space-y-3.5">
                  {filteredStores.map((s) => (
                    <div key={s.id} className="bg-white rounded-2xl border border-[#e3dfd6] p-5 sm:p-6">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="font-heading font-bold text-base text-[#111315]">{s.name}</h3>
                          <p className="text-xs text-[#5c656e] mt-0.5">{s.address_text}</p>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          <Pill
                            cls={
                              s.is_verified
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                : 'bg-amber-50 text-amber-800 border border-amber-200'
                            }
                          >
                            {s.is_verified ? 'Terverifikasi' : 'Belum Verifikasi'}
                          </Pill>
                          <Pill
                            cls={
                              s.is_active
                                ? 'bg-[#e6f3f4] text-[#08434b] border border-[#b9dcdf]'
                                : 'bg-red-50 text-red-700 border border-red-200'
                            }
                          >
                            {s.is_active ? 'Aktif' : 'Non-aktif'}
                          </Pill>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-4 pt-4 border-t border-[#eceae3] text-xs">
                        <div className="space-y-1.5">
                          <p className="text-[#5c656e] font-medium">Akun Pemilik Toko</p>
                          <p className="font-semibold text-[#111315] flex items-center gap-1.5">
                            <User className="w-3.5 h-3.5 text-[#5c656e]" aria-hidden="true" />
                            {s.owner_name}
                          </p>
                          <p className="text-[#08434b] font-mono flex items-center gap-1.5 break-all">
                            <Mail className="w-3.5 h-3.5 shrink-0 text-[#0e6b77]" aria-hidden="true" />
                            {s.owner_email}
                          </p>
                          <p className="text-[#5c656e] flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-[#5c656e]" aria-hidden="true" />
                            {s.owner_phone || s.phone || '-'}
                          </p>
                        </div>

                        <div className="space-y-1">
                          <p className="text-[#5c656e] font-medium">Jarak &amp; Tarif Ongkir</p>
                          <p className="font-semibold text-[#111315] flex items-center gap-1.5 mt-1">
                            <Truck className="w-3.5 h-3.5 text-[#0e6b77]" aria-hidden="true" />
                            Maks. {parseFloat(s.max_service_distance_km || 0)} km
                          </p>
                          <p className="text-[#3f464d]">
                            Ongkir:{' '}
                            <strong className="text-[#111315]">
                              {rupiah(s.delivery_fee_per_km)}/km
                            </strong>
                          </p>
                        </div>

                        <div className="space-y-1">
                          <p className="text-[#5c656e] font-medium">Harga Paket Toko</p>
                          <p className="font-semibold text-[#111315] mt-1">
                            {s.active_packages ?? s.total_packages ?? 0} paket aktif
                          </p>
                          {s.min_car_price || s.min_moto_price ? (
                            <p className="text-[#5c656e]">
                              Mobil {rupiah(s.min_car_price)} · Motor {rupiah(s.min_moto_price)}
                            </p>
                          ) : (
                            <p className="text-[#7f8892]">Belum ada paket aktif</p>
                          )}
                        </div>

                        <div className="space-y-1">
                          <p className="text-[#5c656e] font-medium">Komisi Platform &amp; Saldo</p>
                          <p className="font-heading font-bold text-[#0e6b77] text-base mt-0.5">
                            {rupiah(s.balance)}
                          </p>
                          {(() => {
                            const ef = s.effective_platform_fees;
                            const isCustom =
                              ef?.home_service?.is_custom ||
                              ef?.pickup_delivery?.is_custom ||
                              ef?.self_service?.is_custom;
                            const fmt = (r) =>
                              !r
                                ? '-'
                                : `${r.percent}%${Number(r.flat) > 0 ? `+${rupiah(r.flat)}` : ''}`;
                            return (
                              <p className="text-[#5c656e] leading-snug">
                                <span className="font-semibold text-[#111315]">
                                  {isCustom ? 'Khusus:' : 'Global:'}
                                </span>{' '}
                                HS {fmt(ef?.home_service)} · JA {fmt(ef?.pickup_delivery)} · AS{' '}
                                {fmt(ef?.self_service)}
                              </p>
                            );
                          })()}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 mt-5 pt-4 border-t border-[#eceae3]">
                        <button
                          type="button"
                          onClick={() => setPricingModalStore(s)}
                          className="btn-press px-3.5 min-h-[38px] rounded-xl text-xs font-semibold bg-[#0e6b77] text-white hover:bg-[#0a545e] inline-flex items-center gap-1.5 transition"
                        >
                          <Percent className="w-3.5 h-3.5" aria-hidden="true" />
                          Komisi &amp; Pratinjau Margin
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleStoreStatus(s.id, s.is_verified, s.is_active)}
                          className={`btn-press px-3.5 min-h-[38px] rounded-xl text-xs font-semibold transition ${
                            s.is_verified
                              ? 'bg-[#eceae3] text-[#3f464d] hover:bg-[#e3dfd6]'
                              : 'bg-emerald-700 text-white hover:bg-emerald-800'
                          }`}
                        >
                          {s.is_verified ? 'Batal Verifikasi' : 'Verifikasi Toko'}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleActiveStore(s.id, s.is_active)}
                          className={`btn-press px-3.5 min-h-[38px] rounded-xl text-xs font-semibold transition ${
                            s.is_active
                              ? 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200'
                              : 'bg-[#111315] text-white hover:bg-[#2a2f35]'
                          }`}
                        >
                          {s.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setResetModalUser(s);
                            setNewPassword('');
                          }}
                          className="btn-press px-3.5 min-h-[38px] rounded-xl text-xs font-semibold bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100 inline-flex items-center gap-1.5 transition"
                        >
                          <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                          Reset Password
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setDeleteModalStore(s);
                            setDeleteConfirmName('');
                          }}
                          title="Hapus toko permanen"
                          className="btn-press sm:ml-auto px-3.5 min-h-[38px] rounded-xl text-xs font-semibold border border-red-200 text-red-700 hover:bg-red-600 hover:text-white transition inline-flex items-center gap-1.5"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Hapus
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ---------- KOMISI PLATFORM ---------- */}
          {tab === 'commissions' && (
            <AdminCommissionTab globalFees={globalFees} onRefresh={loadAdminData} />
          )}

          {/* ---------- PENARIKAN SALDO ---------- */}
          {tab === 'withdrawals' && (
            <div className="space-y-5">
              <div className="flex flex-wrap gap-2">
                {W_FILTERS.map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setWFilter(f.key)}
                    className={`px-4 min-h-[38px] rounded-full text-xs font-semibold transition ${
                      wFilter === f.key
                        ? 'bg-[#111315] text-white'
                        : 'bg-white border border-[#e3dfd6] text-[#3f464d] hover:bg-[#eceae3]'
                    }`}
                  >
                    {f.label} ({withdrawals.filter(f.test).length})
                  </button>
                ))}
              </div>

              {filteredW.length === 0 ? (
                <div className="bg-white rounded-2xl border border-[#e3dfd6] text-sm text-[#5c656e] text-center py-14">
                  Tidak ada pengajuan penarikan pada filter ini.
                </div>
              ) : (
                <div className="space-y-3.5">
                  {filteredW.map((w) => {
                    const st = W_STATUS[w.status] || {
                      label: w.status,
                      cls: 'bg-[#eceae3] text-[#3f464d]',
                    };
                    return (
                      <div key={w.id} className="bg-white rounded-2xl border border-[#e3dfd6] p-5 sm:p-6">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <h3 className="font-heading font-bold text-base text-[#111315]">
                              {w.store_name}
                            </h3>
                            <p className="text-xs text-[#5c656e] mt-0.5">
                              {w.owner_name} · {w.owner_email}
                            </p>
                          </div>
                          <Pill cls={st.cls}>{st.label}</Pill>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4 pt-4 border-t border-[#eceae3] text-xs">
                          <div>
                            <p className="text-[#5c656e]">Nominal Penarikan</p>
                            <p className="font-heading font-bold text-[#0e6b77] text-xl mt-0.5">
                              {rupiah(w.amount)}
                            </p>
                          </div>
                          <div>
                            <p className="text-[#5c656e]">Rekening Tujuan</p>
                            <p className="font-mono font-semibold text-[#111315] text-sm mt-1">
                              {w.bank_name} — {w.bank_account_number}
                            </p>
                            <p className="text-[#5c656e] mt-0.5">a.n {w.bank_account_holder}</p>
                          </div>
                        </div>

                        {w.status === 'pending' && (
                          <div className="flex flex-wrap gap-2 mt-5 pt-4 border-t border-[#eceae3]">
                            <button
                              type="button"
                              onClick={() => handleProcessWithdrawal(w.id, 'approved')}
                              className="btn-press px-4 min-h-[40px] bg-[#0e6b77] hover:bg-[#0a545e] text-white rounded-xl font-semibold text-xs transition"
                            >
                              Setujui & Transfer
                            </button>
                            <button
                              type="button"
                              onClick={() => handleProcessWithdrawal(w.id, 'rejected')}
                              className="btn-press px-4 min-h-[40px] bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-xl font-semibold text-xs transition"
                            >
                              Tolak Pengajuan
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ---------- KOMPLAIN & PENGATURAN GLOBAL ---------- */}
          {tab === 'settings' && (
            <AdminSettingsTab
              settings={settings}
              complaints={complaints}
              onRefresh={loadAdminData}
            />
          )}

          {/* ---------- CRUD BLOG & ARTIKEL ---------- */}
          {tab === 'blogs' && <AdminBlogTab posts={blogPosts} onRefresh={loadAdminData} />}

          {/* ---------- CRUD KATEGORI LAYANAN ---------- */}
          {tab === 'services' && (
            <AdminServicesTab services={serviceCats} onRefresh={loadAdminData} />
          )}

          {/* ---------- CRUD FAQ & PESAN KONTAK ---------- */}
          {tab === 'faqs' && (
            <AdminFaqTab faqs={faqs} contacts={contacts} onRefresh={loadAdminData} />
          )}
        </>
      )}

      {/* ================= MODAL RESET PASSWORD ================= */}
      {resetModalUser && (
        <Modal title="Ganti Password Pemilik" onClose={() => setResetModalUser(null)}>
          <div className="flex items-center gap-2 text-[#111315] font-heading font-bold text-lg mb-1 pr-10">
            <KeyRound className="w-5 h-5 text-[#0e6b77]" aria-hidden="true" />
            <span>Reset Password Pemilik</span>
          </div>
          <p className="text-xs text-[#5c656e] mb-4">
            Atur ulang kata sandi login untuk pemilik toko{' '}
            <strong className="text-[#111315]">{resetModalUser.name}</strong>.
          </p>
          <div className="p-3.5 bg-[#f6f5f1] rounded-xl mb-4 text-xs space-y-1 border border-[#e3dfd6]">
            <p className="text-[#3f464d]">
              <strong className="text-[#111315]">Nama Pemilik:</strong> {resetModalUser.owner_name}
            </p>
            <p className="text-[#3f464d]">
              <strong className="text-[#111315]">Email Login:</strong>{' '}
              <span className="font-mono text-[#08434b] font-semibold">
                {resetModalUser.owner_email}
              </span>
            </p>
          </div>
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#3f464d] mb-1.5">
                Password Baru
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min. 6 karakter"
                  className={inputCls + ' pr-11 font-mono'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg text-[#5c656e] hover:bg-[#eceae3] flex items-center justify-center"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setResetModalUser(null)}
                className="px-4 min-h-[42px] border border-[#cfc9bc] rounded-xl text-[#3f464d] text-sm font-semibold hover:bg-[#f6f5f1]"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={resetting}
                className="btn-press px-5 min-h-[42px] bg-[#0e6b77] hover:bg-[#0a545e] text-white rounded-xl text-sm font-semibold disabled:opacity-50"
              >
                {resetting ? 'Menyimpan...' : 'Simpan Password'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* ================= MODAL HAPUS TOKO ================= */}
      {deleteModalStore && (
        <Modal title="Hapus Toko Permanen" onClose={() => setDeleteModalStore(null)}>
          <form onSubmit={handleDeleteStore} className="text-sm">
            <div className="flex items-center gap-2 text-red-700 mb-3 pr-10">
              <AlertTriangle className="w-5 h-5 shrink-0" aria-hidden="true" />
              <h3 className="font-heading text-lg font-bold">Hapus Toko Permanen</h3>
            </div>
            <p className="text-[#3f464d] text-xs mb-3 leading-relaxed">
              Anda akan menghapus <strong className="text-[#111315]">{deleteModalStore.name}</strong>{' '}
              beserta paket layanan, relasi pegawai, riwayat pesanan, chat, ulasan, komplain, dan
              penarikan dananya. Tindakan ini <strong>tidak bisa dibatalkan</strong>. Akun pemilik
              dan pegawai tetap ada.
            </p>
            <p className="text-[#5c656e] text-xs mb-3">
              Jika hanya ingin menyembunyikan toko dari pelanggan, gunakan tombol{' '}
              <strong className="text-[#111315]">Nonaktifkan</strong>.
            </p>
            <label className="block text-xs font-semibold text-[#111315] mb-1.5">
              Ketik nama toko untuk konfirmasi:
            </label>
            <input
              type="text"
              value={deleteConfirmName}
              onChange={(e) => setDeleteConfirmName(e.target.value)}
              placeholder={deleteModalStore.name}
              className={inputCls + ' mb-4'}
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteModalStore(null)}
                className="px-4 min-h-[42px] border border-[#cfc9bc] rounded-xl text-[#3f464d] text-sm font-semibold hover:bg-[#f6f5f1]"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={deleting || deleteConfirmName.trim() !== deleteModalStore.name.trim()}
                className="btn-press px-5 min-h-[42px] bg-red-600 text-white rounded-xl text-sm font-semibold hover:bg-red-700 disabled:opacity-40"
              >
                {deleting ? 'Menghapus...' : 'Hapus Permanen'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* ================= MODAL KOMISI & PRATINJAU MARGIN TOKO ================= */}
      {pricingModalStore && (
        <AdminStorePricingModal
          store={pricingModalStore}
          onClose={() => setPricingModalStore(null)}
          onSaved={() => loadAdminData()}
        />
      )}
    </WorkspaceLayout>
  );
}
