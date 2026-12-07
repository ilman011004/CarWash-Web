import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { dummyStores } from '../../services/mockData';
import { openAIChatbot } from '../../components/AIChatbot';
import BeforeAfterShowcase from '../../components/BeforeAfterShowcase';
import {
  SERVICE_METHODS,
  BLOG_POSTS,
  PLATFORM_STATS,
} from '../../data/siteContent';
import {
  MapPin,
  Star,
  Navigation,
  Search,
  AlertTriangle,
  ArrowRight,
  Home as HomeIcon,
  Truck,
  ShieldCheck,
  CloudRain,
  Camera,
  MessageSquare,
  Clock,
  Bot,
  CheckCircle2,
  Droplets,
  Sparkles,
} from 'lucide-react';

// Alamat lama dengan koordinat bawaan Jakarta (belum diatur di peta) tidak dipakai untuk jarak.
const isLegacyDefault = (a) =>
  Math.abs(parseFloat(a.latitude) + 6.2088) < 0.0001 && Math.abs(parseFloat(a.longitude) - 106.8456) < 0.0001;

const METHOD_ICON = {
  home_service: HomeIcon,
  pickup_delivery: Truck,
  self_service: MapPin,
};

const QUICK_METHOD_PILLS = [
  { id: '', label: 'Semua Metode' },
  { id: 'home_service', label: 'Home Service' },
  { id: 'pickup_delivery', label: 'Jemput-Antar' },
  { id: 'self_service', label: 'Antar Sendiri' },
];

const METHOD_HIGHLIGHTS = {
  home_service: [
    'Teknisi terverifikasi datang membawa peralatan & sampo pH netral',
    'Pilihan pakai sumber air di lokasi atau Eco Waterless tanpa air',
    'Pantau posisi teknisi menuju lokasi secara real-time di peta',
  ],
  pickup_delivery: [
    'Serah terima aman dengan foto kondisi kendaraan sebelum & sesudah',
    'Akses peralatan lengkap workshop untuk deep clean & jamur kaca',
    'Pelacakan rute jemput dan antar kembali langsung di halaman pesanan',
  ],
  self_service: [
    'Bebas biaya ongkos kirim (Rp 0 ongkir) sesuai harga paket',
    'Booking slot waktu 2 jam secara online tanpa perlu antre lama',
    'Pembayaran non-tunai praktis dan tetap bergaransi platform',
  ],
};

function formatPostDate(p) {
  if (p.date) return p.date;
  const raw = p.published_at || p.created_at;
  if (!raw) return '';
  const d = new Date(raw);
  return isNaN(d) ? '' : d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function Home() {
  const { user } = useAuth();
  const isCustomer = user?.role === 'customer';
  const [searchParams, setSearchParams] = useSearchParams();

  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);
  const [userCoords, setUserCoords] = useState(null);
  const [addressChecked, setAddressChecked] = useState(false);
  const [hasUsableAddress, setHasUsableAddress] = useState(false);
  const [serviceMethod, setServiceMethod] = useState(searchParams.get('method') || '');
  const [minRating, setMinRating] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [latestPosts, setLatestPosts] = useState(BLOG_POSTS.slice(0, 3));
  const [activeShowcaseMethod, setActiveShowcaseMethod] = useState(SERVICE_METHODS[0].id);

  useEffect(() => {
    setServiceMethod(searchParams.get('method') || '');
  }, [searchParams]);

  // Ambil 3 artikel terbaru dari database
  useEffect(() => {
    let cancelled = false;
    api
      .get('/content/blogs')
      .then((res) => {
        if (cancelled) return;
        const rows = (res.data.posts || []).slice(0, 3).map((p) => ({
          slug: p.slug,
          title: p.title,
          category: p.category,
          readTime: p.read_time || '4 menit baca',
          date: formatPostDate(p),
          image: p.image_url || '',
          excerpt: p.excerpt || '',
        }));
        if (rows.length > 0) setLatestPosts(rows);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const handleMethodChange = (value) => {
    setServiceMethod(value);
    if (value) {
      setSearchParams({ method: value }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  useEffect(() => {
    let cancelled = false;
    if (!isCustomer) {
      setUserCoords(null);
      setHasUsableAddress(false);
      setAddressChecked(true);
      return;
    }

    setAddressChecked(false);
    api
      .get('/customer/addresses')
      .then((res) => {
        if (cancelled) return;
        const list = (res.data.addresses || []).filter((a) => !isLegacyDefault(a));
        const def = list.find((a) => a.is_default) || list[0];
        if (def) {
          setUserCoords({ lat: parseFloat(def.latitude), lng: parseFloat(def.longitude) });
          setHasUsableAddress(true);
        } else {
          setUserCoords(null);
          setHasUsableAddress(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setUserCoords(null);
          setHasUsableAddress(false);
        }
      })
      .finally(() => {
        if (!cancelled) setAddressChecked(true);
      });

    return () => {
      cancelled = true;
    };
  }, [isCustomer]);

  useEffect(() => {
    if (!addressChecked) return;
    let cancelled = false;

    const params = {};
    if (serviceMethod) params.service_method = serviceMethod;
    if (minRating) params.min_rating = minRating;
    if (userCoords) {
      params.lat = userCoords.lat;
      params.lng = userCoords.lng;
    }

    const load = async () => {
      setLoading(true);
      setIsDemo(false);
      try {
        const res = await api.get('/stores', { params });
        if (!cancelled) setStores(res.data.stores || []);
      } catch (err) {
        console.error('Gagal memuat toko:', err.response?.data || err.message);
        if (!cancelled) {
          let filtered = [...dummyStores];
          if (serviceMethod) {
            filtered = filtered.filter((s) => s.service_methods?.includes(serviceMethod));
          }
          if (minRating) {
            filtered = filtered.filter((s) => parseFloat(s.avg_rating) >= parseFloat(minRating));
          }
          setStores(filtered);
          setIsDemo(true);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [addressChecked, userCoords, serviceMethod, minRating]);

  const q = searchQuery.toLowerCase();
  const displayStores = stores.filter(
    (s) =>
      (s.name || '').toLowerCase().includes(q) ||
      (s.address_text || '').toLowerCase().includes(q)
  );

  const normalizeMethods = (sm) =>
    Array.isArray(sm)
      ? sm
      : typeof sm === 'string'
        ? sm.replace(/[{}]/g, '').split(',').filter(Boolean)
        : [];

  let locationHint = 'Masuk sebagai pelanggan untuk mengurutkan toko dari alamat utama Anda';
  if (isCustomer && hasUsableAddress) locationHint = 'Diurutkan dari jarak terdekat alamat utama Anda';
  if (isCustomer && addressChecked && !hasUsableAddress) locationHint = 'Tambahkan alamat di Profil untuk melihat jarak toko';

  return (
    <div className="bg-[#f6f5f1]">
      {/* ==================== 1. CLEAN FULL-WIDTH CINEMA HERO ==================== */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-5 pb-10 lg:pt-6 lg:pb-12">
        <div className="relative rounded-[24px] overflow-hidden bg-[#0d1012] border border-black/10 shadow-[0_20px_54px_-24px_rgba(11,14,17,0.34)]">
          {/* Full-bleed unobstructed automotive photography */}
          <img
            src="https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?auto=format&fit=crop&w=1600&q=85"
            alt="Proses cuci mobil dengan busa salju bertekanan"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 hero-cinema-scrim" />

          <div className="relative z-10 px-6 sm:px-10 lg:px-14 pt-12 pb-9 lg:pt-16 lg:pb-11 flex flex-col justify-between min-h-[470px] lg:min-h-[540px]">
            <div className="max-w-xl hero-enter">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7ed5df] mb-4">
                Marketplace Cuci Kendaraan · Home Service
              </p>

              <h1 className="font-heading text-4xl sm:text-5xl lg:text-[56px] font-bold text-white leading-[1.03] tracking-[-0.035em] mb-5">
                Cuci mobil dan motor di garasi rumah, tanpa antre.
              </h1>

              <p className="text-sm sm:text-base text-[#d5dee5] leading-relaxed max-w-lg mb-8">
                Pesan mitra cuci terverifikasi langsung ke lokasi Anda. Tersedia opsi Eco Waterless
                tanpa keran air, pelacakan GPS real-time, dan jadwal ulang gratis saat hujan.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="#katalog-toko"
                  className="btn-press min-h-[46px] px-6 rounded-xl bg-[#0e6b77] hover:bg-[#138392] text-white text-sm font-semibold inline-flex items-center gap-2 shadow-sm"
                >
                  <span>Pilih Toko Terdekat</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
                <Link
                  to="/layanan"
                  className="btn-press min-h-[46px] px-5 rounded-xl bg-white/10 hover:bg-white/18 backdrop-blur-md border border-white/20 text-white text-sm font-semibold inline-flex items-center"
                >
                  Lihat Layanan &amp; Harga
                </Link>
              </div>
            </div>

            {/* Clean minimal proof strip */}
            <div className="mt-10 pt-6 border-t border-white/15 grid grid-cols-2 sm:grid-cols-3 gap-6 max-w-lg hero-enter-delay">
              {PLATFORM_STATS.slice(0, 3).map((st) => (
                <div key={st.label}>
                  <p className="font-heading text-xl sm:text-2xl font-bold text-white leading-none">
                    {st.value}
                  </p>
                  <p className="text-xs text-[#b8c4ce] mt-1.5">{st.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ==================== 2. KATALOG TOKO & FILTER TUNGGAL ==================== */}
      <section
        id="katalog-toko"
        className="bg-white border-y border-[#e3dfd6] py-14 lg:py-18 scroll-mt-20"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0e6b77]">
                Direktori Mitra Terverifikasi
              </p>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#111315] mt-1">
                {userCoords ? 'Toko Cuci Terdekat dari Alamat Anda' : 'Pilih Mitra Toko Cuci'}
              </h2>
            </div>
            <Link
              to="/layanan#kalkulator"
              className="text-sm font-semibold text-[#0e6b77] hover:text-[#08434b] inline-flex items-center gap-1.5 transition"
            >
              <span>Hitung estimasi biaya</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Filter Tunggal (Tanpa Duplikasi) */}
          <div className="bg-[#f6f5f1] rounded-2xl border border-[#e3dfd6] p-4 mb-7 space-y-3.5">
            <div className="flex flex-wrap items-center gap-2">
              {QUICK_METHOD_PILLS.map((pill) => {
                const active = serviceMethod === pill.id;
                return (
                  <button
                    key={pill.id || 'all'}
                    type="button"
                    onClick={() => handleMethodChange(pill.id)}
                    aria-pressed={active}
                    className={`btn-press min-h-[38px] px-4 rounded-xl text-xs font-semibold transition ${
                      active
                        ? 'bg-[#111315] text-white'
                        : 'bg-white text-[#3f464d] border border-[#e3dfd6] hover:border-[#111315] hover:text-[#111315]'
                    }`}
                  >
                    {pill.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              <div className="md:col-span-8 relative">
                <Search
                  className="w-4 h-4 text-[#5c656e] absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama toko atau area..."
                  aria-label="Cari nama toko atau area"
                  className="w-full h-11 pl-10 pr-4 bg-white border border-[#e3dfd6] rounded-xl text-sm text-[#111315] placeholder:text-[#7c848c] focus:border-[#0e6b77] focus:outline-none transition"
                />
              </div>

              <div className="md:col-span-4">
                <select
                  value={minRating}
                  onChange={(e) => setMinRating(e.target.value)}
                  aria-label="Filter minimal rating"
                  className="w-full h-11 px-3.5 bg-white border border-[#e3dfd6] rounded-xl text-sm font-medium text-[#111315] focus:border-[#0e6b77] focus:outline-none"
                >
                  <option value="">Semua Rating</option>
                  <option value="4.8">Rating 4.8 ke atas</option>
                  <option value="4.5">Rating 4.5 ke atas</option>
                  <option value="4.0">Rating 4.0 ke atas</option>
                </select>
              </div>
            </div>

            <div className="pt-3 border-t border-[#e3dfd6] flex flex-wrap items-center justify-between gap-2 text-xs text-[#5c656e]">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#08434b]">
                <Navigation className="w-3.5 h-3.5 text-[#0e6b77]" aria-hidden="true" />
                <span>{locationHint}</span>
              </span>
              <span>
                Menampilkan <strong className="text-[#111315]">{displayStores.length}</strong> toko
              </span>
            </div>
          </div>

          {isCustomer && addressChecked && !hasUsableAddress && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-[#e6f3f4] border border-[#b9dcdf] text-[#08434b] text-sm">
              <span className="flex items-start gap-2">
                <MapPin className="w-4 h-4 shrink-0 mt-1" aria-hidden="true" />
                <span>
                  Lengkapi titik alamat Anda di Profil agar kami dapat menghitung jarak dan ongkos
                  datang tiap toko.
                </span>
              </span>
              <Link
                to="/profile"
                className="btn-press px-4 py-2 bg-[#0e6b77] hover:bg-[#0a545e] text-white text-xs font-semibold rounded-lg"
              >
                Tambah Alamat
              </Link>
            </div>
          )}

          {isDemo && (
            <div className="mb-6 flex items-start gap-2.5 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Server backend belum tersambung, sehingga daftar di bawah adalah data contoh. Jalankan
                backend di port 4000 untuk memesan.
              </span>
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="bg-white rounded-2xl border border-[#e3dfd6] overflow-hidden animate-pulse"
                >
                  <div className="aspect-[16/10] bg-[#eceae3]" />
                  <div className="p-4 space-y-3">
                    <div className="h-4 bg-[#eceae3] rounded w-3/4" />
                    <div className="h-3 bg-[#f0ede6] rounded w-1/2" />
                    <div className="h-8 bg-[#f0ede6] rounded-xl w-full mt-4" />
                  </div>
                </div>
              ))}
            </div>
          ) : displayStores.length === 0 ? (
            <div className="text-center py-16 text-[#5c656e] text-sm bg-[#f6f5f1] rounded-2xl border border-[#e3dfd6]">
              Tidak ada toko yang sesuai dengan filter Anda.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {displayStores.map((store) => (
                <div
                  key={store.id}
                  className="card-lift group bg-white rounded-2xl border border-[#e3dfd6] hover:border-[#cfc9bc] hover:shadow-[0_14px_32px_-18px_rgba(17,19,21,0.2)] overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[16/10] relative overflow-hidden bg-[#eceae3]">
                      <img
                        src={
                          store.image_url ||
                          'https://images.unsplash.com/photo-1601362840469-51e4d8d58785?auto=format&fit=crop&w=800&q=80'
                        }
                        alt={store.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />

                      <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1 text-[#111315] shadow-xs">
                        <Star
                          className="w-3.5 h-3.5 fill-[#d97706] text-[#d97706]"
                          aria-hidden="true"
                        />
                        <span>{store.avg_rating}</span>
                        <span className="text-[11px] font-normal text-[#5c656e]">
                          ({store.review_count})
                        </span>
                      </div>

                      {store.distance_km != null && (
                        <div className="absolute bottom-3 left-3 flex items-center gap-1.5">
                          <span className="bg-[#111315]/85 backdrop-blur-sm text-white text-[11px] font-medium px-2.5 py-0.5 rounded-lg inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-[#56c2cf]" aria-hidden="true" />
                            {Number(store.distance_km).toFixed(1)} km
                          </span>
                          {store.in_range === false && (
                            <span className="bg-red-700 text-white text-[10px] font-semibold px-2 py-0.5 rounded-lg">
                              Di luar jangkauan
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="p-4">
                      <h3 className="font-heading font-semibold text-base text-[#111315] group-hover:text-[#0e6b77] transition line-clamp-1 mb-1">
                        {store.name}
                      </h3>
                      <p className="text-xs text-[#5c656e] line-clamp-1 mb-3.5 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 shrink-0 text-[#7c848c]" aria-hidden="true" />
                        <span>{store.address_text}</span>
                      </p>

                      <div className="flex flex-wrap gap-1.5">
                        {normalizeMethods(store.service_methods).map((m) => (
                          <span
                            key={m}
                            className="text-[11px] font-medium px-2.5 py-0.5 rounded-md bg-[#f6f5f1] text-[#3f464d] border border-[#e3dfd6]"
                          >
                            {m === 'home_service' && 'Home Service'}
                            {m === 'pickup_delivery' && 'Jemput-Antar'}
                            {m === 'self_service' && 'Antar Sendiri'}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="px-4 py-3.5 border-t border-[#f0ede6] flex items-center justify-between bg-[#faf9f6]">
                    <div>
                      <span className="text-[10px] text-[#5c656e] font-semibold uppercase tracking-wide block">
                        Mulai dari
                      </span>
                      <span className="font-heading text-sm font-bold text-[#111315]">
                        Rp {Number(store.starting_price || 35000).toLocaleString('id-ID')}
                      </span>
                    </div>

                    {isDemo ? (
                      <span className="px-3.5 py-2 bg-[#eceae3] text-[#7c848c] text-xs font-semibold rounded-lg">
                        Contoh
                      </span>
                    ) : (
                      <Link
                        to={`/stores/${store.id}`}
                        className="btn-press px-4 py-2 bg-[#0e6b77] hover:bg-[#0a545e] text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1 transition"
                      >
                        <span>Lihat Paket</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ==================== 3. METODE LAYANAN & PERBANDINGAN HASIL CUCI ==================== */}
      <section className="bg-[#f6f5f1] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-9">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0e6b77]">
                Pilihan Metode &amp; Hasil Cuci
              </p>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#111315] mt-1">
                Tiga cara cuci kendaraan dengan hasil bersih menyeluruh.
              </h2>
            </div>
            <Link
              to="/layanan"
              className="text-sm font-semibold text-[#0e6b77] hover:text-[#08434b] inline-flex items-center gap-1.5"
            >
              <span>Detail paket &amp; kalkulator</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Interactive 3-Method Selector */}
            <div className="lg:col-span-5 space-y-3">
              {SERVICE_METHODS.map((m, idx) => {
                const Icon = METHOD_ICON[m.id] || HomeIcon;
                const active = activeShowcaseMethod === m.id;
                const bullets = METHOD_HIGHLIGHTS[m.id] || m.highlights || [];
                return (
                  <div
                    key={m.id}
                    className={`rounded-2xl border transition overflow-hidden ${
                      active
                        ? 'bg-white border-[#111315] shadow-[0_12px_28px_-18px_rgba(17,19,21,0.22)]'
                        : 'bg-white/75 border-[#e3dfd6] hover:bg-white'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveShowcaseMethod(m.id)}
                      aria-expanded={active}
                      className="w-full text-left p-5 flex items-start gap-4"
                    >
                      <span
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition ${
                          active
                            ? 'bg-[#0e6b77] text-white'
                            : 'bg-[#e6f3f4] text-[#0e6b77]'
                        }`}
                      >
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-heading text-base font-bold text-[#111315]">
                            0{idx + 1}. {m.name}
                          </span>
                          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#f6f5f1] text-[#5c656e] border border-[#e3dfd6]">
                            {m.badge}
                          </span>
                        </div>
                        <p className="text-xs text-[#5c656e] leading-relaxed">{m.tagline}</p>
                      </div>
                    </button>

                    {active && (
                      <div className="px-5 pb-5 pt-1 border-t border-[#f0ede6]">
                        <ul className="space-y-2 my-3.5">
                          {bullets.map((pt) => (
                            <li
                              key={pt}
                              className="flex items-start gap-2 text-xs text-[#3f464d]"
                            >
                              <CheckCircle2
                                className="w-3.5 h-3.5 text-[#0e6b77] shrink-0 mt-0.5"
                                aria-hidden="true"
                              />
                              <span>{pt}</span>
                            </li>
                          ))}
                        </ul>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#f0ede6]">
                          <span className="text-[11px] font-medium text-[#5c656e] inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-[#0e6b77]" aria-hidden="true" />
                            {m.duration}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              handleMethodChange(m.id);
                              document
                                .getElementById('katalog-toko')
                                ?.scrollIntoView({ behavior: 'smooth' });
                            }}
                            className="text-xs font-semibold text-[#0e6b77] hover:text-[#08434b] inline-flex items-center gap-1"
                          >
                            <span>Filter toko metode ini</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Right: Authentic Dirty-to-Clean Before/After Slider */}
            <div className="lg:col-span-7">
              <BeforeAfterShowcase />
            </div>
          </div>
        </div>
      </section>

      {/* ==================== 4. STANDAR OPERASIONAL (CLEAN BENTO) ==================== */}
      <section className="bg-white border-y border-[#e3dfd6] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0e6b77]">
              Standar Layanan
            </p>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#111315] mt-1">
              Transparan dari pemesanan hingga foto hasil akhir.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Wide Obsidian Feature Card */}
            <div className="lg:col-span-7 rounded-2xl bg-[#111315] bg-grid-dark text-white p-7 sm:p-8 flex flex-col justify-between">
              <div>
                <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#56c2cf] mb-3">
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  <span>Pelacakan &amp; Privasi</span>
                </span>
                <h3 className="font-heading text-xl sm:text-2xl font-bold leading-snug mb-3">
                  Pantau posisi teknisi secara live di peta hingga selesai.
                </h3>
                <p className="text-sm text-[#a7b2bc] leading-relaxed max-w-xl mb-6">
                  Setiap tahap pengerjaan tercatat jelas mulai dari konfirmasi toko, teknisi menuju
                  lokasi, hingga selesai. GPS otomatis berhenti saat pesanan tuntas demi menjaga
                  privasi alamat Anda.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-5 border-t border-white/10">
                {[
                  { step: '01', label: 'Diterima Toko' },
                  { step: '02', label: 'Menuju Lokasi' },
                  { step: '03', label: 'Sedang Dicuci' },
                  { step: '04', label: 'Foto & Selesai' },
                ].map((s) => (
                  <div
                    key={s.step}
                    className="rounded-xl bg-white/[0.06] border border-white/10 px-3 py-2.5"
                  >
                    <span className="text-[10px] font-bold tracking-widest text-[#56c2cf] block">
                      {s.step}
                    </span>
                    <span className="text-xs font-semibold text-white">{s.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Petrol-Teal Accent Card */}
            <div className="lg:col-span-5 rounded-2xl bg-[#0e6b77] text-white p-7 sm:p-8 flex flex-col justify-between">
              <div>
                <span className="w-10 h-10 rounded-xl bg-white/15 text-white flex items-center justify-center mb-5">
                  <Droplets className="w-5 h-5" aria-hidden="true" />
                </span>
                <h3 className="font-heading text-xl sm:text-2xl font-bold leading-snug mb-3">
                  Opsi Eco Waterless tanpa keran air.
                </h3>
                <p className="text-sm text-[#d9f1f4] leading-relaxed mb-6">
                  Parkir di apartemen atau basement kantor? Pilih opsi tanpa sumber air saat pesan —
                  teknisi menggunakan cairan nano-polimer aman cat tanpa membasahi lantai.
                </p>
              </div>
              <div className="pt-4 border-t border-white/20 flex items-center justify-between text-xs">
                <span className="font-semibold text-[#c5edf2]">Hemat hingga 150L air per cuci</span>
                <Sparkles className="w-4 h-4 text-[#8ae1ec]" aria-hidden="true" />
              </div>
            </div>

            {/* 3 Clean Supporting Cards */}
            <div className="lg:col-span-4 rounded-2xl bg-[#f6f5f1] border border-[#e3dfd6] p-6">
              <Camera className="w-5 h-5 text-[#0e6b77] mb-3.5" aria-hidden="true" />
              <h3 className="font-heading text-base font-bold text-[#111315] mb-1.5">
                Bukti foto sebelum &amp; sesudah
              </h3>
              <p className="text-xs text-[#5c656e] leading-relaxed">
                Dokumentasi kondisi awal dan hasil akhir diunggah langsung di halaman pesanan sebelum
                Anda konfirmasi selesai.
              </p>
            </div>

            <div className="lg:col-span-4 rounded-2xl bg-[#f6f5f1] border border-[#e3dfd6] p-6">
              <CloudRain className="w-5 h-5 text-[#0e6b77] mb-3.5" aria-hidden="true" />
              <h3 className="font-heading text-base font-bold text-[#111315] mb-1.5">
                Jadwal ulang hujan gratis
              </h3>
              <p className="text-xs text-[#5c656e] leading-relaxed">
                Ubah tanggal atau slot waktu dengan mudah tanpa potongan biaya jika cuaca hujan turun
                di lokasi Anda.
              </p>
            </div>

            <div className="lg:col-span-4 rounded-2xl bg-[#f6f5f1] border border-[#e3dfd6] p-6">
              <MessageSquare className="w-5 h-5 text-[#0e6b77] mb-3.5" aria-hidden="true" />
              <h3 className="font-heading text-base font-bold text-[#111315] mb-1.5">
                Chat privasi dalam aplikasi
              </h3>
              <p className="text-xs text-[#5c656e] leading-relaxed">
                Koordinasi patokan rumah atau akses parkir langsung lewat ruang chat pesanan tanpa
                membagikan nomor HP pribadi.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== 5. BLOG & PANDUAN TERBARU ==================== */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0e6b77]">
              Blog &amp; Panduan
            </p>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#111315] mt-1">
              Artikel perawatan kendaraan terbaru.
            </h2>
          </div>
          <Link
            to="/blog"
            className="text-sm font-semibold text-[#0e6b77] hover:text-[#08434b] inline-flex items-center gap-1.5"
          >
            <span>Semua artikel</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {latestPosts.map((post) => (
            <Link
              key={post.slug}
              to={`/blog/${post.slug}`}
              className="card-lift group bg-white rounded-2xl border border-[#e3dfd6] hover:border-[#cfc9bc] hover:shadow-md overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[16/10] overflow-hidden bg-[#eceae3] relative">
                  <img
                    src={
                      post.image ||
                      'https://images.unsplash.com/photo-1507136566006-cfc505b114fc?auto=format&fit=crop&w=900&q=80'
                    }
                    alt={post.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#111315]/80 text-white text-[10px] font-semibold">
                    {post.category}
                  </span>
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-2 text-xs text-[#5c656e] mb-2">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#0e6b77]" aria-hidden="true" />{' '}
                      {post.readTime}
                    </span>
                    {post.date && <span>· {post.date}</span>}
                  </div>
                  <h3 className="font-heading font-semibold text-base text-[#111315] group-hover:text-[#0e6b77] transition line-clamp-2 mb-2">
                    {post.title}
                  </h3>
                  <p className="text-xs text-[#5c656e] line-clamp-2 leading-relaxed">
                    {post.excerpt}
                  </p>
                </div>
              </div>
              <div className="px-5 pb-5 text-xs font-semibold text-[#0e6b77] inline-flex items-center gap-1">
                <span>Baca artikel</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ==================== 6. BAND PENUTUP: MITRA & ASISTEN AI ==================== */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-16">
        <div className="rounded-2xl bg-[#111315] bg-grid-dark text-white p-8 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#56c2cf] mb-2">
              Kemitraan &amp; Bantuan 24/7
            </p>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold leading-tight mb-3">
              Punya usaha cuci kendaraan, atau butuh rekomendasi paket cepat?
            </h2>
            <p className="text-sm text-[#a7b2bc] leading-relaxed max-w-xl">
              Bergabung sebagai mitra toko untuk mengelola paket, jadwal, dan penugasan tim dalam
              satu dashboard. Untuk pertanyaan seputar pemesanan, Asisten AI kami siap membantu kapan
              saja.
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
            <Link
              to="/mitra"
              className="btn-press min-h-[46px] px-5 rounded-xl bg-[#0e6b77] hover:bg-[#138392] text-white text-sm font-semibold inline-flex items-center gap-2"
            >
              <span>Daftar Mitra Toko</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => openAIChatbot()}
              className="btn-press min-h-[46px] px-5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-sm font-semibold inline-flex items-center gap-2"
            >
              <Bot className="w-4 h-4 text-[#56c2cf]" aria-hidden="true" />
              <span>Tanya Asisten AI</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
