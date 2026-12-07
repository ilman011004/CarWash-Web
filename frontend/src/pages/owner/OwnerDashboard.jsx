import React, { useState, useEffect } from 'react';
import { Link, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import WorkspaceLayout from '../../components/WorkspaceLayout';
import {
  Store,
  Users,
  MessageSquare,
  MapPin,
  UserPlus,
  LayoutDashboard,
  ClipboardList,
  Wallet,
  Clock,
  Truck,
  BadgeCheck,
  ArrowDownToLine,
  X,
  ChevronRight,
  RefreshCw,
  Droplets,
  LogOut,
  ExternalLink,
  AlertCircle,
  Tag,
  Camera,
  Sparkles,
} from 'lucide-react';
import OrderChat from '../../components/OrderChat';
import LiveTrackingMap from '../../components/LiveTrackingMap';
import StoreRegistration from './store-registration';
import PackageList from './packages/PackageList';
import PackageForm from './packages/PackageForm';
import OwnerDeliverySettings from './components/OwnerDeliverySettings';

const rupiah = (n) => 'Rp ' + parseInt(n || 0, 10).toLocaleString('id-ID');

const formatDate = (d) => {
  if (!d) return '-';
  const date = new Date(d);
  if (isNaN(date)) return String(d);
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  });
};

const METHOD_LABEL = {
  home_service: 'Home Service',
  pickup_delivery: 'Jemput-Antar',
  self_service: 'Antar Sendiri',
};

const STATUS_META = {
  waiting_payment: {
    label: 'Menunggu Pembayaran',
    cls: 'bg-[#eceae3] text-[#3f464d] border border-[#d9d4c7]',
  },
  waiting_store_confirmation: {
    label: 'Perlu Dikonfirmasi',
    cls: 'bg-amber-50 text-amber-800 border border-amber-200',
  },
  assigned: {
    label: 'Pegawai Ditugaskan',
    cls: 'bg-[#e6f3f4] text-[#08434b] border border-[#b9dcdf]',
  },
  on_the_way: {
    label: 'Dalam Perjalanan',
    cls: 'bg-sky-50 text-sky-800 border border-sky-200',
  },
  in_progress: {
    label: 'Sedang Dicuci',
    cls: 'bg-[#e6f3f4] text-[#0e6b77] border border-[#0e6b77]/30',
  },
  completed: {
    label: 'Selesai',
    cls: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
  },
  confirmed_by_customer: {
    label: 'Dikonfirmasi Pelanggan',
    cls: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
  },
  cancelled: {
    label: 'Dibatalkan',
    cls: 'bg-red-50 text-red-700 border border-red-200',
  },
  rescheduled: {
    label: 'Dijadwal Ulang',
    cls: 'bg-amber-50 text-amber-900 border border-amber-200',
  },
  in_complaint: {
    label: 'Komplain',
    cls: 'bg-orange-50 text-orange-800 border border-orange-200',
  },
  refunded: {
    label: 'Dikembalikan',
    cls: 'bg-red-50 text-red-700 border border-red-200',
  },
};

const ACTIVE = ['assigned', 'on_the_way', 'in_progress'];
const DONE = ['completed', 'confirmed_by_customer'];

const FILTERS = [
  { key: 'all', label: 'Semua', test: () => true },
  {
    key: 'pending',
    label: 'Perlu Konfirmasi',
    test: (o) => o.order_status === 'waiting_store_confirmation',
  },
  { key: 'active', label: 'Berjalan', test: (o) => ACTIVE.includes(o.order_status) },
  { key: 'done', label: 'Selesai', test: (o) => DONE.includes(o.order_status) },
];

const TAB_PATHS = {
  overview: '/owner',
  orders: '/owner/orders',
  packages: '/owner/packages',
  delivery: '/owner/delivery',
  employees: '/owner/employees',
  finance: '/owner/finance',
};

const getActiveTab = (pathname) => {
  if (pathname.startsWith('/owner/orders')) return 'orders';
  if (pathname.startsWith('/owner/packages')) return 'packages';
  if (pathname.startsWith('/owner/delivery')) return 'delivery';
  if (pathname.startsWith('/owner/employees')) return 'employees';
  if (pathname.startsWith('/owner/finance')) return 'finance';
  return 'overview';
};

const TAB_META = {
  overview: {
    title: 'Ringkasan Toko',
    subtitle: 'Pantau saldo dompet, pesanan masuk, dan status tim lapangan.',
  },
  orders: {
    title: 'Daftar Pesanan',
    subtitle: 'Konfirmasi pesanan, tugaskan minimal 2 pegawai, dan pantau GPS.',
  },
  packages: {
    title: 'Paket & Harga',
    subtitle:
      'Atur daftar paket cuci beserta harga bersih terpisah untuk Home Service, Jemput-Antar, dan Antar Sendiri.',
  },
  packagesCreate: {
    title: 'Tambah Paket Cuci Baru',
    subtitle: 'Isi detail paket dan harga bersih terima toko untuk setiap metode layanan.',
  },
  packagesEdit: {
    title: 'Edit Paket Cuci',
    subtitle: 'Perbarui rincian layanan dan harga bersih paket toko Anda.',
  },
  delivery: {
    title: 'Profil, Jarak & Ongkir',
    subtitle: 'Unggah foto toko, perbarui profil, batas radius layanan, tarif ongkir per km, dan metode layanan.',
  },
  employees: {
    title: 'Pegawai Toko',
    subtitle: 'Kelola akun pegawai untuk penugasan Home Service dan antar-jemput.',
  },
  finance: {
    title: 'Keuangan & Penarikan',
    subtitle: 'Lihat saldo pendapatan bersih dan ajukan pencairan ke rekening bank.',
  },
};

const emptyEmployee = { name: '', email: '', phone: '', password: '', notes: '' };

const inputCls =
  'w-full bg-[#f6f5f1] border border-[#e3dfd6] rounded-xl px-3.5 py-2.5 text-sm text-[#111315] placeholder:text-[#7f8892] focus:outline-none focus:ring-2 focus:ring-[#0e6b77]/25 focus:border-[#0e6b77] transition';

function StatusBadge({ status }) {
  const m = STATUS_META[status] || {
    label: status,
    cls: 'bg-[#eceae3] text-[#3f464d]',
  };
  return (
    <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap ${m.cls}`}>
      {m.label}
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
      className="card-lift text-left bg-white rounded-2xl border border-[#e3dfd6] p-5 hover:border-[#cfc9bc] transition"
    >
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${tones[tone]}`}>
        <Icon className="w-5 h-5" aria-hidden="true" />
      </div>
      <p className="font-heading text-2xl font-bold text-[#111315] leading-none">{value}</p>
      <p className="text-xs text-[#5c656e] mt-1.5 font-medium">{label}</p>
    </button>
  );
}

export default function OwnerDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [data, setData] = useState(null);
  const [rawOrders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [orderFilter, setOrderFilter] = useState('all');
  const [storeId, setStoreId] = useState(null);

  const tab = getActiveTab(location.pathname);
  const setTab = (key) => {
    navigate(TAB_PATHS[key] || '/owner');
  };

  const [activeChatOrder, setActiveChatOrder] = useState(null);
  const [activeTrackingOrder, setActiveTrackingOrder] = useState(null);
  const [activePhotosOrder, setActivePhotosOrder] = useState(null);
  const [assignModal, setAssignModal] = useState(null);
  const [selectedEmployees, setSelectedEmployees] = useState([]);

  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [bankInfo, setBankInfo] = useState({
    bank_name: 'BCA',
    bank_account_number: '',
    bank_account_holder: '',
  });

  const [employeeMode, setEmployeeMode] = useState('create');
  const [newEmployee, setNewEmployee] = useState(emptyEmployee);
  const [addingEmployee, setAddingEmployee] = useState(false);
  const [showEmployeeForm, setShowEmployeeForm] = useState(false);

  const loadData = (id = storeId, isManual = false) => {
    if (isManual) setRefreshing(true);
    return Promise.all([
      api.get('/owner/my-store', { params: id ? { store_id: id } : {} }),
      api.get('/orders'),
    ])
      .then(([storeRes, ordersRes]) => {
        setData(storeRes.data);
        setStoreId(storeRes.data.store?.id ?? null);
        setOrders(ordersRes.data.orders || []);
      })
      .catch((err) => console.error(err.response?.data || err.message))
      .finally(() => {
        setLoading(false);
        setRefreshing(false);
      });
  };

  useEffect(() => {
    loadData(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const switchStore = (id) => {
    setLoading(true);
    setOrderFilter('all');
    setTab('overview');
    loadData(id);
  };

  const handleAddEmployee = async (e) => {
    e.preventDefault();
    setAddingEmployee(true);
    try {
      const res =
        employeeMode === 'create'
          ? await api.post('/owner/employees/create', { ...newEmployee, store_id: data?.store?.id })
          : await api.post('/owner/employees', {
              email: newEmployee.email,
              notes: newEmployee.notes,
              store_id: data?.store?.id,
            });
      alert(res.data.message || 'Pegawai ditambahkan');
      setNewEmployee(emptyEmployee);
      setShowEmployeeForm(false);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menambahkan pegawai');
    } finally {
      setAddingEmployee(false);
    }
  };

  const handleAcceptOrder = async (orderId) => {
    if (selectedEmployees.length < 2) {
      return alert('Aturan bisnis: Home service wajib menugaskan minimal 2 orang pegawai!');
    }
    try {
      await api.post(`/owner/orders/${orderId}/accept`, { employee_ids: selectedEmployees });
      alert('Pesanan diterima & pegawai ditugaskan!');
      setAssignModal(null);
      setSelectedEmployees([]);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menerima pesanan');
    }
  };

  const handleRejectOrder = async (orderId) => {
    const reason = prompt('Masukkan alasan penolakan pesanan:');
    if (!reason) return;
    try {
      await api.post(`/owner/orders/${orderId}/reject`, { reason });
      alert('Pesanan ditolak dan dana pelanggan dikembalikan.');
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menolak pesanan');
    }
  };

  const handleWithdraw = async (e) => {
    e.preventDefault();
    try {
      await api.post('/owner/finance/withdraw', {
        amount: parseFloat(withdrawAmount),
        ...bankInfo,
        store_id: data?.store?.id,
      });
      alert('Pengajuan penarikan dana berhasil!');
      setWithdrawAmount('');
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mengajukan penarikan');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f6f5f1] flex items-center justify-center text-[#5c656e] text-sm">
        <span className="inline-flex items-center gap-2.5 bg-white border border-[#e3dfd6] px-5 py-3 rounded-xl">
          <span className="w-4 h-4 rounded-full border-2 border-[#0e6b77] border-t-transparent animate-spin" />
          Memuat dashboard toko...
        </span>
      </div>
    );
  }

  // Wizard onboarding bila toko belum ada atau belum punya paket layanan.
  if (!data?.store || (data.packages || []).length === 0) {
    return (
      <div className="min-h-screen bg-[#f6f5f1] flex flex-col">
        <header className="h-16 bg-white border-b border-[#e3dfd6] px-5 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#0e6b77] text-white flex items-center justify-center">
              <Droplets className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-heading text-base font-bold text-[#111315] leading-none">
                CarWash<span className="text-[#0e6b77]">Hub</span>
              </p>
              <p className="text-[11px] text-[#5c656e] mt-0.5">Pendaftaran Toko Mitra</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-xl border border-[#e3dfd6] text-xs font-semibold text-[#3f464d] hover:bg-[#f6f5f1]"
            >
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Situs Publik</span>
            </Link>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/login');
              }}
              className="inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-xl border border-red-200 bg-red-50 text-xs font-semibold text-red-700 hover:bg-red-100"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Keluar {user?.name ? `(${user.name.split(' ')[0]})` : ''}</span>
            </button>
          </div>
        </header>
        <div className="flex-1 py-6">
          <StoreRegistration
            key={data?.store?.id ?? 'new'}
            store={data?.store || null}
            packages={data?.packages || []}
            onFinished={(id) => {
              setLoading(true);
              loadData(id ?? null);
            }}
          />
        </div>
      </div>
    );
  }

  const {
    store,
    employees = [],
    stores: myStores = [],
    packages = [],
    methods = [],
    platform_fees: platformFees = {},
  } = data;
  const allOrders = rawOrders;
  const pendingByStore = {};
  allOrders.forEach((o) => {
    if (o.order_status === 'waiting_store_confirmation') {
      pendingByStore[o.store_id] = (pendingByStore[o.store_id] || 0) + 1;
    }
  });

  const orders = allOrders.filter((o) => o.store_id === store.id);
  const pendingCount = orders.filter((o) => o.order_status === 'waiting_store_confirmation').length;
  const activeCount = orders.filter((o) => ACTIVE.includes(o.order_status)).length;
  const doneCount = orders.filter((o) => DONE.includes(o.order_status)).length;
  const filteredOrders = orders.filter(FILTERS.find((f) => f.key === orderFilter).test);

  const navGroups = [
    {
      title: 'Manajemen Toko',
      items: [
        { key: 'overview', label: 'Ringkasan', icon: LayoutDashboard },
        { key: 'orders', label: 'Pesanan', icon: ClipboardList, badge: pendingCount },
        { key: 'packages', label: 'Paket & Harga', icon: Tag, count: packages.length },
        { key: 'delivery', label: 'Profil & Ongkir', icon: Truck },
        { key: 'employees', label: 'Pegawai', icon: Users, count: employees.length },
        { key: 'finance', label: 'Keuangan', icon: Wallet },
      ],
    },
  ];

  const meta = location.pathname.startsWith('/owner/packages/create')
    ? TAB_META.packagesCreate
    : /^\/owner\/packages\/[^/]+\/edit/.test(location.pathname)
    ? TAB_META.packagesEdit
    : TAB_META[tab] || TAB_META.overview;

  /* ---------- Kartu pesanan ---------- */
  const OrderCard = ({ o }) => (
    <div className="bg-white rounded-2xl border border-[#e3dfd6] p-5">
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div>
          <p className="font-mono text-xs font-semibold text-[#5c656e]">#{o.order_code}</p>
          <p className="font-heading font-bold text-[#111315] text-base mt-0.5">{o.package_name}</p>
          <p className="text-xs text-[#5c656e] mt-0.5">
            {o.customer_name} · {o.customer_phone}
          </p>
        </div>
        <StatusBadge status={o.order_status} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4 pt-4 border-t border-[#eceae3] text-xs">
        <div>
          <p className="text-[#5c656e]">Jadwal</p>
          <p className="font-semibold text-[#111315] mt-0.5">{formatDate(o.booking_date)}</p>
          <p className="text-[#5c656e]">{o.time_slot}</p>
        </div>
        <div>
          <p className="text-[#5c656e]">Metode Layanan</p>
          <p className="font-semibold text-[#111315] mt-0.5">
            {METHOD_LABEL[o.service_method] || o.service_method}
          </p>
        </div>
        <div>
          <p className="text-[#5c656e]">Pendapatan Bersih</p>
          <p className="font-heading font-bold text-[#0e6b77] text-base mt-0.5">
            {rupiah(o.store_earnings)}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-[#eceae3]">
        {o.order_status === 'waiting_store_confirmation' && (
          <>
            <button
              type="button"
              onClick={() => {
                setAssignModal(o);
                setSelectedEmployees([]);
              }}
              className="btn-press px-4 min-h-[40px] bg-[#0e6b77] hover:bg-[#0a545e] text-white rounded-xl text-xs font-semibold transition"
            >
              Terima &amp; Tugaskan
            </button>
            <button
              type="button"
              onClick={() => handleRejectOrder(o.id)}
              className="btn-press px-4 min-h-[40px] bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-xl text-xs font-semibold transition"
            >
              Tolak
            </button>
          </>
        )}
        {['on_the_way', 'in_progress'].includes(o.order_status) && (
          <button
            type="button"
            onClick={() => setActiveTrackingOrder(o)}
            className="btn-press px-4 min-h-[40px] bg-[#e6f3f4] text-[#08434b] hover:bg-[#d5eaec] rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition"
          >
            <MapPin className="w-3.5 h-3.5" aria-hidden="true" /> Pantau GPS
          </button>
        )}
        <button
          type="button"
          onClick={() => setActiveChatOrder(o)}
          className="btn-press px-4 min-h-[40px] bg-[#eceae3] text-[#111315] hover:bg-[#e3dfd6] rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition"
        >
          <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" /> Chat Pesanan
        </button>
        {((o.proof_photos || []).length > 0 ||
          ['in_progress', 'completed', 'confirmed_by_customer'].includes(o.order_status)) && (
          <button
            type="button"
            onClick={() => setActivePhotosOrder(o)}
            className="btn-press px-4 min-h-[40px] border border-[#cfc9bc] bg-white hover:bg-[#f6f5f1] text-[#111315] rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition"
          >
            <Camera className="w-3.5 h-3.5 text-[#0e6b77]" aria-hidden="true" />
            Foto Bukti ({(o.proof_photos || []).length})
          </button>
        )}
      </div>
    </div>
  );

  const sidebarHeader = (
    <div className="space-y-3">
      <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
        <div className="flex items-start gap-2.5">
          {store.image_url ? (
            <img
              src={store.image_url}
              alt={store.name}
              className="w-10 h-10 rounded-lg object-cover border border-white/15 shrink-0"
            />
          ) : (
            <div className="w-10 h-10 rounded-lg bg-[#0e6b77]/30 text-[#5fc3ce] flex items-center justify-center shrink-0">
              <Store className="w-4 h-4" aria-hidden="true" />
            </div>
          )}
          <div className="min-w-0">
            <p className="font-heading font-bold text-sm text-white leading-snug truncate">
              {store.name}
            </p>
            <p className="text-[11px] text-[#9ea6ae] line-clamp-2 mt-0.5">{store.address_text}</p>
          </div>
        </div>
        <span
          className={`inline-flex items-center gap-1 mt-3 text-[11px] px-2.5 py-0.5 rounded-full font-semibold ${
            store.is_verified
              ? 'bg-emerald-500/20 text-emerald-300'
              : 'bg-amber-500/20 text-amber-300'
          }`}
        >
          <BadgeCheck className="w-3.5 h-3.5" aria-hidden="true" />
          {store.is_verified ? 'Terverifikasi' : 'Menunggu Verifikasi'}
        </span>
      </div>

      {myStores.length > 1 && (
        <div className="space-y-1.5">
          <label
            htmlFor="owner-store-select"
            className="block px-1 text-[10px] font-bold uppercase tracking-widest text-[#7f8892]"
          >
            Pindah Cabang Toko
          </label>
          <select
            id="owner-store-select"
            value={store.id}
            onChange={(e) => switchStore(Number(e.target.value))}
            className="w-full bg-[#1c2024] border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#5fc3ce]"
          >
            {myStores.map((st) => (
              <option key={st.id} value={st.id}>
                {st.name}
                {pendingByStore[st.id] ? ` (${pendingByStore[st.id]} baru)` : ''}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );

  return (
    <WorkspaceLayout
      portalLabel="Portal Mitra Toko"
      title={meta.title}
      subtitle={`${store.name} — ${meta.subtitle}`}
      navGroups={navGroups}
      activeTab={tab}
      onSelectTab={setTab}
      sidebarHeader={sidebarHeader}
      topBarActions={
        <button
          type="button"
          onClick={() => loadData(store.id, true)}
          disabled={refreshing}
          aria-label="Muat ulang data toko"
          className="inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-xl border border-[#e3dfd6] bg-white hover:bg-[#f6f5f1] text-xs font-semibold text-[#3f464d] transition disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span className="hidden md:inline">Perbarui</span>
        </button>
      }
    >
      <Routes>
        {/* ---------- RINGKASAN ---------- */}
        <Route
          index
          element={
            <div className="space-y-6">
          {/* Charcoal Wallet Hero Card */}
          <div className="rounded-2xl bg-[#111315] text-white p-6 sm:p-8 border border-[#23272b] flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[#5fc3ce] text-xs font-semibold uppercase tracking-wider">
                Saldo Dompet Toko
              </p>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold mt-2">
                {rupiah(store.balance)}
              </h2>
              <p className="text-[#9ea6ae] text-xs mt-2">
                Pendapatan bersih masuk otomatis 24 jam setelah cuci dikonfirmasi selesai.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setTab('finance')}
              className="btn-press px-5 min-h-[44px] bg-[#0e6b77] hover:bg-[#0a545e] text-white rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition"
            >
              <ArrowDownToLine className="w-4 h-4" aria-hidden="true" />
              Tarik Saldo
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              icon={Clock}
              label="Perlu Konfirmasi"
              value={pendingCount}
              tone="amber"
              onClick={() => {
                setOrderFilter('pending');
                setTab('orders');
              }}
            />
            <StatCard
              icon={Truck}
              label="Pesanan Berjalan"
              value={activeCount}
              tone="teal"
              onClick={() => {
                setOrderFilter('active');
                setTab('orders');
              }}
            />
            <StatCard
              icon={BadgeCheck}
              label="Pesanan Selesai"
              value={doneCount}
              tone="emerald"
              onClick={() => {
                setOrderFilter('done');
                setTab('orders');
              }}
            />
            <StatCard
              icon={Users}
              label="Pegawai Aktif"
              value={employees.length}
              tone="stone"
              onClick={() => setTab('employees')}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <button
              type="button"
              onClick={() => setTab('delivery')}
              className="card-lift text-left bg-white rounded-2xl border border-[#e3dfd6] hover:border-[#0e6b77] px-5 py-4 transition"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs text-[#5c656e]">Batas Jarak Layanan</p>
                <span className="text-[11px] font-semibold text-[#0e6b77]">Ubah</span>
              </div>
              <p className="font-heading font-bold text-[#111315] text-lg mt-1">
                {store.max_service_distance_km} km
              </p>
            </button>

            <button
              type="button"
              onClick={() => setTab('delivery')}
              className="card-lift text-left bg-white rounded-2xl border border-[#e3dfd6] hover:border-[#0e6b77] px-5 py-4 transition"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs text-[#5c656e]">Tarif Ongkir per km</p>
                <span className="text-[11px] font-semibold text-[#0e6b77]">Ubah</span>
              </div>
              <p className="font-heading font-bold text-[#111315] text-lg mt-1">
                {rupiah(store.delivery_fee_per_km)}
              </p>
            </button>

            <button
              type="button"
              onClick={() => setTab('packages')}
              className="card-lift text-left bg-white rounded-2xl border border-[#e3dfd6] hover:border-[#0e6b77] px-5 py-4 transition"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs text-[#5c656e]">Paket Cuci Toko</p>
                <span className="text-[11px] font-semibold text-[#0e6b77]">Atur Harga</span>
              </div>
              <p className="font-heading font-bold text-[#111315] text-lg mt-1">
                {packages.length} paket
              </p>
            </button>
          </div>

          {employees.length < 2 && (
            <div className="bg-red-50 border border-red-200 text-red-800 rounded-2xl p-4 text-sm flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 shrink-0 text-red-600 mt-0.5" aria-hidden="true" />
                <span>
                  Layanan Home Service mewajibkan minimal <strong>2 pegawai aktif</strong>. Tambahkan
                  pegawai agar toko bisa menerima pesanan.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setTab('employees')}
                className="px-4 min-h-[38px] bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold whitespace-nowrap transition"
              >
                Tambah Pegawai
              </button>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-3.5">
              <h3 className="font-heading font-bold text-base text-[#111315]">Pesanan Terbaru</h3>
              <button
                type="button"
                onClick={() => setTab('orders')}
                className="text-xs font-semibold text-[#0e6b77] hover:underline inline-flex items-center gap-1"
              >
                Lihat semua <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            {orders.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#e3dfd6] text-sm text-[#5c656e] text-center py-12">
                Belum ada pesanan masuk untuk toko ini.
              </div>
            ) : (
              <div className="space-y-3.5">
                {orders.slice(0, 3).map((o) => (
                  <OrderCard key={o.id} o={o} />
                ))}
              </div>
            )}
          </div>
        </div>
          }
        />

        {/* ---------- PESANAN ---------- */}
        <Route
          path="orders"
          element={
            <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((f) => {
              const count = orders.filter(f.test).length;
              return (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setOrderFilter(f.key)}
                  className={`px-4 min-h-[38px] rounded-full text-xs font-semibold transition ${
                    orderFilter === f.key
                      ? 'bg-[#111315] text-white'
                      : 'bg-white border border-[#e3dfd6] text-[#3f464d] hover:bg-[#eceae3]'
                  }`}
                >
                  {f.label} ({count})
                </button>
              );
            })}
          </div>
          {filteredOrders.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#e3dfd6] text-sm text-[#5c656e] text-center py-14">
              Tidak ada pesanan pada kategori ini.
            </div>
          ) : (
            <div className="space-y-3.5">
              {filteredOrders.map((o) => (
                <OrderCard key={o.id} o={o} />
              ))}
            </div>
          )}
        </div>
          }
        />

        {/* ---------- PAKET & HARGA (INDEX / CREATE / EDIT) ---------- */}
        <Route
          path="packages"
          element={
            <PackageList
              store={store}
              packages={packages}
              platformFees={platformFees}
              onRefresh={() => loadData(store.id)}
            />
          }
        />
        <Route
          path="packages/create"
          element={
            <PackageForm
              mode="create"
              store={store}
              packages={packages}
              platformFees={platformFees}
              onSaved={() => loadData(store.id)}
            />
          }
        />
        <Route
          path="packages/:packageId/edit"
          element={
            <PackageForm
              mode="edit"
              store={store}
              packages={packages}
              platformFees={platformFees}
              onSaved={() => loadData(store.id)}
            />
          }
        />

        {/* ---------- JARAK & ONGKIR ---------- */}
        <Route
          path="delivery"
          element={
            <OwnerDeliverySettings
              store={store}
              methods={methods}
              onRefresh={() => loadData(store.id)}
            />
          }
        />

        {/* ---------- PEGAWAI ---------- */}
        <Route
          path="employees"
          element={
            <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#5c656e]">
              Berikan email dan password awal agar pegawai dapat login ke Portal Pegawai.
            </p>
            <button
              type="button"
              onClick={() => setShowEmployeeForm(true)}
              className="btn-press px-4 min-h-[42px] bg-[#0e6b77] hover:bg-[#0a545e] text-white rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition"
            >
              <UserPlus className="w-4 h-4" aria-hidden="true" />
              Tambah Pegawai
            </button>
          </div>

          {employees.length === 0 ? (
            <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-2xl p-6">
              Belum ada pegawai terdaftar. Tambahkan minimal 2 pegawai agar toko dapat menerima
              pesanan Home Service.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {employees.map((emp) => (
                <div
                  key={emp.store_employee_id}
                  className="bg-white rounded-2xl border border-[#e3dfd6] p-5 flex items-center gap-4"
                >
                  <div className="w-12 h-12 rounded-xl bg-[#e6f3f4] text-[#08434b] flex items-center justify-center font-heading font-bold text-lg shrink-0">
                    {(emp.name || '?').charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-heading font-bold text-[#111315] truncate">{emp.name}</p>
                    <p className="text-xs text-[#08434b] font-mono truncate mt-0.5">{emp.email}</p>
                    <p className="text-xs text-[#5c656e] mt-0.5">{emp.phone || '-'}</p>
                  </div>
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 capitalize shrink-0">
                    {emp.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
          }
        />

        {/* ---------- KEUANGAN ---------- */}
        <Route
          path="finance"
          element={
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-2 rounded-2xl bg-[#111315] text-white p-6 self-start border border-[#23272b]">
            <p className="text-[#5fc3ce] text-xs font-semibold uppercase tracking-wider">
              Saldo Tersedia
            </p>
            <p className="font-heading text-3xl font-bold mt-2">{rupiah(store.balance)}</p>
            <p className="text-[#9ea6ae] text-xs mt-3 leading-relaxed">
              Dana masuk otomatis 24 jam setelah pesanan selesai. Minimal pengajuan penarikan adalah
              Rp 10.000.
            </p>
          </div>

          <form
            id="withdraw-form"
            onSubmit={handleWithdraw}
            className="lg:col-span-3 bg-white rounded-2xl border border-[#e3dfd6] p-6 space-y-4"
          >
            <h3 className="font-heading font-bold text-base text-[#111315]">
              Ajukan Penarikan Dana
            </h3>
            <div>
              <label className="block text-xs font-semibold text-[#3f464d] mb-1.5">
                Nominal Penarikan (Rp)
              </label>
              <input
                type="number"
                required
                min={10000}
                max={store.balance}
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                className={inputCls}
                placeholder="Contoh: 150000"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#3f464d] mb-1.5">
                  Bank / E-Wallet
                </label>
                <input
                  type="text"
                  required
                  value={bankInfo.bank_name}
                  onChange={(e) => setBankInfo({ ...bankInfo, bank_name: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3f464d] mb-1.5">
                  Nomor Rekening
                </label>
                <input
                  type="text"
                  required
                  value={bankInfo.bank_account_number}
                  onChange={(e) =>
                    setBankInfo({ ...bankInfo, bank_account_number: e.target.value })
                  }
                  className={inputCls}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3f464d] mb-1.5">
                Nama Pemilik Rekening
              </label>
              <input
                type="text"
                required
                value={bankInfo.bank_account_holder}
                onChange={(e) => setBankInfo({ ...bankInfo, bank_account_holder: e.target.value })}
                className={inputCls}
              />
            </div>
            <button
              type="submit"
              className="btn-press w-full min-h-[44px] bg-[#0e6b77] hover:bg-[#0a545e] text-white rounded-xl text-sm font-semibold transition"
            >
              Kirim Pengajuan Penarikan
            </button>
          </form>
        </div>
          }
        />

        <Route path="*" element={<Navigate to="/owner" replace />} />
      </Routes>

      {/* ================= MODAL TAMBAH PEGAWAI ================= */}
      {showEmployeeForm && (
        <div
          className="fixed inset-0 bg-[#111315]/55 backdrop-blur-[2px] flex items-center justify-center p-4 z-50"
          role="dialog"
          aria-modal="true"
          aria-label="Tambah Pegawai"
        >
          <div className="bg-white rounded-2xl border border-[#e3dfd6] max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-heading font-bold text-[#111315] text-lg">Tambah Pegawai</h3>
              <button
                type="button"
                onClick={() => setShowEmployeeForm(false)}
                aria-label="Tutup modal tambah pegawai"
                className="w-9 h-9 rounded-xl bg-[#f6f5f1] hover:bg-[#eceae3] text-[#3f464d] flex items-center justify-center"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex gap-1 p-1 bg-[#eceae3] rounded-xl mb-4 text-xs">
              {[
                ['create', 'Buat akun baru'],
                ['link', 'Tautkan akun yang ada'],
              ].map(([k, l]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setEmployeeMode(k)}
                  className={`flex-1 min-h-[36px] rounded-lg font-semibold transition ${
                    employeeMode === k ? 'bg-white text-[#111315] shadow-sm' : 'text-[#5c656e]'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>

            <form onSubmit={handleAddEmployee} className="space-y-3.5">
              {employeeMode === 'create' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="Nama pegawai"
                    value={newEmployee.name}
                    onChange={(e) => setNewEmployee({ ...newEmployee, name: e.target.value })}
                    className={inputCls}
                  />
                  <input
                    placeholder="No. telepon / WA"
                    value={newEmployee.phone}
                    onChange={(e) => setNewEmployee({ ...newEmployee, phone: e.target.value })}
                    className={inputCls}
                  />
                </div>
              )}
              <input
                required
                type="email"
                placeholder={
                  employeeMode === 'create' ? 'Email (untuk login)' : 'Email akun yang sudah terdaftar'
                }
                value={newEmployee.email}
                onChange={(e) => setNewEmployee({ ...newEmployee, email: e.target.value })}
                className={inputCls}
              />
              {employeeMode === 'create' ? (
                <input
                  required
                  type="text"
                  minLength={8}
                  placeholder="Password awal (min. 8 karakter)"
                  value={newEmployee.password}
                  onChange={(e) => setNewEmployee({ ...newEmployee, password: e.target.value })}
                  className={inputCls}
                />
              ) : (
                <input
                  placeholder="Catatan (opsional)"
                  value={newEmployee.notes}
                  onChange={(e) => setNewEmployee({ ...newEmployee, notes: e.target.value })}
                  className={inputCls}
                />
              )}
              <button
                type="submit"
                disabled={addingEmployee}
                className="btn-press w-full min-h-[44px] bg-[#0e6b77] hover:bg-[#0a545e] text-white rounded-xl text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <UserPlus className="w-4 h-4" aria-hidden="true" />
                {addingEmployee
                  ? 'Memproses...'
                  : employeeMode === 'create'
                  ? 'Buat Akun Pegawai'
                  : 'Tautkan ke Toko'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL CHAT ================= */}
      {activeChatOrder && (
        <div
          className="fixed inset-0 bg-[#111315]/55 backdrop-blur-[2px] flex items-center justify-center p-4 z-50"
          role="dialog"
          aria-modal="true"
          aria-label="Ruang Chat Pesanan"
        >
          <div className="max-w-lg w-full relative">
            <button
              type="button"
              onClick={() => setActiveChatOrder(null)}
              aria-label="Tutup chat pesanan"
              className="absolute -top-3 -right-3 w-9 h-9 bg-white border border-[#e3dfd6] rounded-full shadow-md text-[#111315] hover:bg-[#f6f5f1] z-10 flex items-center justify-center"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
            <OrderChat orderId={activeChatOrder.id} orderStatus={activeChatOrder.order_status} />
          </div>
        </div>
      )}

      {/* ================= MODAL FOTO BUKTI ================= */}
      {activePhotosOrder && (
        <div
          className="fixed inset-0 bg-[#111315]/55 backdrop-blur-[2px] flex items-center justify-center p-4 z-50"
          role="dialog"
          aria-modal="true"
          aria-label="Foto Dokumentasi Sebelum dan Sesudah Cuci"
        >
          <div className="max-w-2xl w-full relative bg-white rounded-2xl border border-[#e3dfd6] p-6 shadow-2xl max-h-[85vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setActivePhotosOrder(null)}
              aria-label="Tutup galeri foto bukti"
              className="absolute top-4 right-4 w-9 h-9 bg-[#f6f5f1] hover:bg-[#eceae3] rounded-xl text-[#3f464d] flex items-center justify-center"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>

            <h3 className="font-heading text-base font-bold text-[#111315] pr-10">
              Foto Sebelum &amp; Sesudah Cuci — #{activePhotosOrder.order_code}
            </h3>
            <p className="text-xs text-[#5c656e] mt-0.5 mb-4">
              {activePhotosOrder.package_name} · {activePhotosOrder.customer_name} (klik foto untuk
              memperbesar)
            </p>

            {(activePhotosOrder.proof_photos || []).length === 0 ? (
              <div className="p-10 rounded-xl bg-[#f6f5f1] border border-[#eceae3] text-center text-xs text-[#5c656e]">
                Pegawai belum mengunggah foto dokumentasi untuk pesanan ini.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                {activePhotosOrder.proof_photos.map((photo) => (
                  <a
                    key={photo.id}
                    href={photo.photo_url}
                    target="_blank"
                    rel="noreferrer"
                    className="group rounded-xl overflow-hidden border border-[#e3dfd6] bg-[#f6f5f1] block"
                  >
                    <img
                      src={photo.photo_url}
                      alt={photo.photo_type === 'before' ? 'Sebelum cuci' : 'Sesudah cuci'}
                      className="w-full h-36 object-cover group-hover:scale-105 transition duration-300"
                    />
                    <div className="p-2 text-center text-[11px] font-semibold bg-white text-[#111315] flex items-center justify-center gap-1">
                      {photo.photo_type === 'before' ? (
                        <>
                          <Camera className="w-3.5 h-3.5 text-[#5c656e]" aria-hidden="true" />
                          <span>Sebelum Cuci</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5 text-[#0e6b77]" aria-hidden="true" />
                          <span>Sesudah Cuci</span>
                        </>
                      )}
                    </div>
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= MODAL TRACKING ================= */}
      {activeTrackingOrder && (
        <div
          className="fixed inset-0 bg-[#111315]/55 backdrop-blur-[2px] flex items-center justify-center p-4 z-50"
          role="dialog"
          aria-modal="true"
          aria-label="Pantau Posisi Pegawai"
        >
          <div className="max-w-2xl w-full relative bg-white rounded-2xl border border-[#e3dfd6] p-5 shadow-2xl">
            <button
              type="button"
              onClick={() => setActiveTrackingOrder(null)}
              aria-label="Tutup peta tracking"
              className="absolute top-4 right-4 w-9 h-9 bg-[#f6f5f1] hover:bg-[#eceae3] rounded-xl text-[#3f464d] z-10 flex items-center justify-center"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
            <h3 className="font-heading text-base font-bold text-[#111315] mb-3 pr-10">
              Pantau Posisi Pegawai — #{activeTrackingOrder.order_code}
            </h3>
            <LiveTrackingMap
              orderId={activeTrackingOrder.id}
              orderStatus={activeTrackingOrder.order_status}
              destination={{
                latitude: activeTrackingOrder.service_latitude,
                longitude: activeTrackingOrder.service_longitude,
              }}
            />
          </div>
        </div>
      )}

      {/* ================= MODAL PENUGASAN ================= */}
      {assignModal && (
        <div
          className="fixed inset-0 bg-[#111315]/55 backdrop-blur-[2px] flex items-center justify-center p-4 z-50"
          role="dialog"
          aria-modal="true"
          aria-label="Tugaskan Pegawai"
        >
          <div className="bg-white rounded-2xl border border-[#e3dfd6] max-w-md w-full p-6 shadow-2xl text-sm">
            <h3 className="font-heading text-lg font-bold text-[#111315]">Tugaskan Pegawai</h3>
            <p className="text-[#5c656e] mb-3 font-mono text-xs font-semibold">
              #{assignModal.order_code}
            </p>
            <div className="p-3.5 bg-[#fef8ec] border border-[#f3d9a4] text-[#7c4a03] rounded-xl mb-4 text-xs leading-relaxed">
              <strong>Aturan Sistem:</strong> Home Service mewajibkan penugasan{' '}
              <strong>minimal 2 pegawai</strong> demi keselamatan &amp; kecepatan pengerjaan.
            </div>

            <div className="space-y-2 mb-5 max-h-60 overflow-y-auto">
              {employees.length === 0 ? (
                <p className="text-red-700 text-xs">
                  Anda belum punya pegawai. Tutup jendela ini lalu tambahkan di tab Pegawai.
                </p>
              ) : (
                employees.map((emp) => {
                  const isChecked = selectedEmployees.includes(emp.store_employee_id);
                  return (
                    <label
                      key={emp.store_employee_id}
                      className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition ${
                        isChecked
                          ? 'border-[#0e6b77] bg-[#e6f3f4]'
                          : 'border-[#e3dfd6] hover:bg-[#f6f5f1]'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() =>
                          setSelectedEmployees(
                            isChecked
                              ? selectedEmployees.filter((id) => id !== emp.store_employee_id)
                              : [...selectedEmployees, emp.store_employee_id]
                          )
                        }
                        className="accent-[#0e6b77]"
                      />
                      <span className="font-semibold text-[#111315]">{emp.name}</span>
                      <span className="text-[#5c656e] text-xs ml-auto">{emp.phone || '-'}</span>
                    </label>
                  );
                })
              )}
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAssignModal(null)}
                className="px-4 min-h-[42px] border border-[#cfc9bc] rounded-xl text-[#3f464d] text-sm font-semibold hover:bg-[#f6f5f1]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => handleAcceptOrder(assignModal.id)}
                className="btn-press px-5 min-h-[42px] bg-[#0e6b77] hover:bg-[#0a545e] text-white rounded-xl font-semibold text-sm transition"
              >
                Konfirmasi ({selectedEmployees.length} dipilih)
              </button>
            </div>
          </div>
        </div>
      )}
    </WorkspaceLayout>
  );
}
