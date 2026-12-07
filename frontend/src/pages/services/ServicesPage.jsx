import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { openAIChatbot } from '../../components/AIChatbot';
import {
  Home,
  Truck,
  MapPin,
  CheckCircle2,
  Check,
  Minus,
  Droplets,
  Calculator,
  Car,
  Bike,
  CloudRain,
  Clock,
  ArrowRight,
  Bot,
  Sparkles,
  ShieldCheck,
  Camera,
} from 'lucide-react';
import { SERVICE_METHODS, SERVICE_PACKAGES_GUIDE } from '../../data/siteContent';

const METHOD_ICON = {
  home_service: Home,
  pickup_delivery: Truck,
  self_service: MapPin,
};

const rupiah = (n) => 'Rp ' + Math.round(Number(n) || 0).toLocaleString('id-ID');

function normalizeService(s) {
  return {
    id: s.id ?? s.slug,
    name: s.name,
    tag: s.tag || '',
    isWaterless: Boolean(s.is_waterless ?? s.isWaterless),
    carPrice: Number(s.car_price ?? s.carPrice ?? 0),
    motoPrice: Number(s.moto_price ?? s.motoPrice ?? 0),
    duration: s.duration || '45 – 60 menit',
    summary: s.summary || '',
    includes: Array.isArray(s.includes) ? s.includes : [],
  };
}

export default function ServicesPage() {
  const [packages, setPackages] = useState(SERVICE_PACKAGES_GUIDE.map(normalizeService));
  const [vehicleType, setVehicleType] = useState('mobil');
  const [selectedPkgId, setSelectedPkgId] = useState(SERVICE_PACKAGES_GUIDE[0].id);
  const [calcMethod, setCalcMethod] = useState('home_service');
  const [distanceKm, setDistanceKm] = useState(4);

  useEffect(() => {
    let cancelled = false;
    api
      .get('/content/services')
      .then((res) => {
        if (cancelled) return;
        const rows = (res.data.services || []).map(normalizeService);
        if (rows.length > 0) {
          setPackages(rows);
          setSelectedPkgId(rows[0].id);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const selectedPkg =
    packages.find((p) => String(p.id) === String(selectedPkgId)) || packages[0];
  const basePrice = selectedPkg
    ? vehicleType === 'mobil'
      ? selectedPkg.carPrice
      : selectedPkg.motoPrice
    : 0;
  const deliveryFee = calcMethod === 'self_service' ? 0 : distanceKm * 3500;
  const totalEstimate = basePrice + deliveryFee;

  return (
    <div className="bg-[#f6f5f1]">
      {/* Header Editorial Cinema Frame */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 pt-4 pb-10">
        <div className="relative rounded-[28px] overflow-hidden bg-[#0d1012] border border-black/15 shadow-[0_20px_50px_-24px_rgba(11,14,17,0.38)]">
          <img
            src="https://images.unsplash.com/photo-1507136566006-cfc505b114fc?auto=format&fit=crop&w=1500&q=85"
            alt="Proses perawatan dan pencucian eksterior kendaraan"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 hero-cinema-scrim" />
          <div className="absolute inset-0 bg-grid-dark opacity-45 pointer-events-none" />

          <div className="relative z-10 px-6 sm:px-10 lg:px-14 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7 hero-enter">
              <p className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[11px] font-bold uppercase tracking-[0.14em] text-[#8ae1ec] mb-5">
                Layanan &amp; Tarif Referensi
              </p>
              <h1 className="font-heading text-3xl sm:text-5xl lg:text-[52px] font-bold text-white leading-[1.04] tracking-[-0.035em] mb-4">
                Perawatan mobil &amp; motor yang transparan dari awal.
              </h1>
              <p className="text-sm sm:text-base text-[#cfd8df] leading-relaxed mb-7 max-w-xl">
                Bandingkan metode Home Service, Jemput-Antar, dan Antar Sendiri, cek paket reguler
                hingga Eco Waterless, lalu hitung estimasi biaya sebelum memilih mitra toko.
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href="#kalkulator"
                  className="btn-press min-h-[46px] px-6 rounded-full bg-[#0e6b77] hover:bg-[#138392] text-white text-sm font-semibold inline-flex items-center gap-2"
                >
                  <Calculator className="w-4 h-4" aria-hidden="true" />
                  <span>Hitung Estimasi Biaya</span>
                </a>
                <button
                  type="button"
                  onClick={() => openAIChatbot('Rekomendasi paket cuci yang cocok untuk mobil saya')}
                  className="btn-press min-h-[46px] px-5 rounded-full bg-white/10 hover:bg-white/18 border border-white/15 text-white text-sm font-semibold inline-flex items-center gap-2"
                >
                  <Bot className="w-4 h-4 text-[#56c2cf]" aria-hidden="true" />
                  <span>Tanya Rekomendasi AI</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 hero-enter-delay">
              <div className="glass-dark rounded-2xl p-5 grid grid-cols-3 gap-3 text-center text-white">
                <div className="rounded-xl bg-white/[0.05] border border-white/10 p-3">
                  <p className="font-heading text-2xl font-bold text-[#56c2cf]">3</p>
                  <p className="text-[11px] text-[#cfd8df] mt-0.5 leading-snug">Metode Pengerjaan</p>
                </div>
                <div className="rounded-xl bg-white/[0.05] border border-white/10 p-3">
                  <p className="font-heading text-2xl font-bold text-white">{packages.length}</p>
                  <p className="text-[11px] text-[#cfd8df] mt-0.5 leading-snug">Kategori Paket</p>
                </div>
                <div className="rounded-xl bg-white/[0.05] border border-white/10 p-3">
                  <p className="font-heading text-2xl font-bold text-[#56c2cf]">Rp 0</p>
                  <p className="text-[11px] text-[#cfd8df] mt-0.5 leading-snug">Reschedule Hujan</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Kategori Paket (Dark 4-Column Pricing Table) */}
      <section className="bg-[#0c0d10] border-y border-white/10 py-16 lg:py-20 text-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#56c2cf]">
                Kategori Paket
              </p>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white mt-1">
                Referensi paket mobil dan motor.
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              {/* Toggle Harga Mobil / Motor */}
              <div className="inline-flex items-center bg-[#181a20] border border-white/10 rounded-xl p-1">
                {[
                  { key: 'mobil', label: 'Mobil', Icon: Car },
                  { key: 'motor', label: 'Motor', Icon: Bike },
                ].map(({ key, label, Icon }) => {
                  const active = vehicleType === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setVehicleType(key)}
                      aria-pressed={active}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition ${
                        active
                          ? 'bg-[#0e6b77] text-white shadow-xs'
                          : 'text-[#9aa4b2] hover:text-white'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>

              <Link
                to="/blog"
                className="text-sm font-medium text-[#56c2cf] hover:text-[#8ae1ec] inline-flex items-center gap-1.5 transition"
              >
                <span>Panduan memilih paket</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
            {packages.map((pkg, idx) => {
              const isHighlighted = idx === 2 || (packages.length < 3 && idx === 0);
              const mainPrice = vehicleType === 'mobil' ? pkg.carPrice : pkg.motoPrice;
              const otherLabel = vehicleType === 'mobil' ? 'Motor' : 'Mobil';
              const otherPrice = vehicleType === 'mobil' ? pkg.motoPrice : pkg.carPrice;

              const calloutCopy = pkg.isWaterless
                ? 'Hemat hingga 150L air — aman untuk apartemen & basement kantor.'
                : idx === 0
                  ? 'Ideal untuk perawatan cuci rutin mingguan bodi & vakum kabin.'
                  : idx === 2
                    ? 'Pembersihan menyeluruh sela pintu, velg dalam, dan jamur kaca.'
                    : 'Lapisan ceramic sealant efek daun talas tahan hujan & debu.';

              const tierPerks = [
                { label: 'Tanpa keran air (Waterless)', available: pkg.isWaterless, badge: pkg.isWaterless ? 'ECO' : null },
                { label: 'Penghilang jamur kaca', available: idx >= 2 },
                { label: 'Proteksi Ceramic Sealant', available: idx >= 3, badge: idx >= 3 ? 'PRO' : null },
              ];

              return (
                <div
                  key={pkg.id}
                  className={`rounded-2xl p-5 sm:p-6 flex flex-col transition ${
                    isHighlighted
                      ? 'bg-[#171a21] border border-[#56c2cf]/45 shadow-[0_0_0_1px_rgba(86,194,207,0.16),0_20px_48px_-24px_rgba(14,107,119,0.55)]'
                      : 'bg-[#13151a] border border-white/[0.10] hover:border-white/20'
                  }`}
                >
                  {/* Top Pill Badge */}
                  <div className="flex items-center justify-end min-h-[26px] mb-3">
                    {pkg.tag && (
                      <span
                        className={`text-[11px] font-semibold px-3 py-0.5 rounded-full ${
                          isHighlighted
                            ? 'bg-[#0e6b77] text-white'
                            : pkg.isWaterless
                              ? 'bg-[#0e6b77]/30 text-[#7de0eb] border border-[#56c2cf]/30'
                              : 'bg-white/10 text-[#d0d7e2]'
                        }`}
                      >
                        {pkg.tag}
                      </span>
                    )}
                  </div>

                  {/* Title & Summary */}
                  <h3 className="font-heading text-lg font-bold text-white leading-snug flex items-start gap-1.5">
                    {isHighlighted && (
                      <Sparkles className="w-4 h-4 text-[#56c2cf] shrink-0 mt-1" aria-hidden="true" />
                    )}
                    <span>{pkg.name}</span>
                  </h3>
                  <p className="text-xs text-[#9aa4b2] leading-relaxed mt-2 min-h-[54px]">
                    {pkg.summary}
                  </p>

                  {/* Pricing Display */}
                  <div className="mt-5">
                    <p className="text-xs text-[#7c8594] mb-1">Estimasi {pkg.duration}</p>
                    <div className="flex items-baseline gap-1">
                      <span className="font-heading text-[28px] sm:text-[30px] font-bold text-white tracking-tight leading-none">
                        {rupiah(mainPrice)}
                      </span>
                      <span className="text-xs font-medium text-[#9aa4b2]">/{vehicleType}</span>
                    </div>
                  </div>

                  {/* CTA Button */}
                  <Link
                    to="/"
                    className={`btn-press mt-5 mb-3 w-full h-11 rounded-xl text-sm font-semibold flex items-center justify-center transition ${
                      isHighlighted
                        ? 'bg-[#0e6b77] hover:bg-[#138392] text-white shadow-sm'
                        : 'bg-transparent hover:bg-white/[0.06] border border-white/25 hover:border-white/50 text-white'
                    }`}
                  >
                    Pilih paket
                  </Link>

                  <p className="text-[11px] text-[#7c8594] leading-relaxed mb-5">
                    Tarif {otherLabel}: <span className="text-[#c5cdd8] font-medium">{rupiah(otherPrice)}</span>.
                    Harga final menyesuaikan daftar paket masing-masing mitra toko.
                  </p>

                  {/* Inner Callout Box */}
                  <div className="rounded-xl bg-[#1c1f27] border border-white/[0.08] p-3.5 mb-5 flex items-center justify-between gap-3">
                    <p className="text-[11px] font-medium text-[#dce3ec] leading-snug">
                      {calloutCopy}
                    </p>
                    <span
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        isHighlighted
                          ? 'bg-[#0e6b77] text-white'
                          : 'bg-[#0e6b77]/25 border border-[#56c2cf]/25 text-[#56c2cf]'
                      }`}
                    >
                      {pkg.isWaterless ? (
                        <Droplets className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                      )}
                    </span>
                  </div>

                  {/* Vertical Feature Checklist */}
                  <ul className="space-y-2.5 text-xs mb-6">
                    {pkg.includes.map((inc, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-[#dce3ec]">
                        <Check
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            isHighlighted ? 'text-[#56c2cf]' : 'text-emerald-400'
                          }`}
                          aria-hidden="true"
                        />
                        <span className="leading-snug">{inc}</span>
                      </li>
                    ))}

                    {tierPerks.map((perk) => (
                      <li
                        key={perk.label}
                        className={`flex items-start gap-2.5 ${
                          perk.available ? 'text-[#dce3ec]' : 'text-[#5e6775]'
                        }`}
                      >
                        {perk.available ? (
                          <Check
                            className={`w-4 h-4 shrink-0 mt-0.5 ${
                              isHighlighted ? 'text-[#56c2cf]' : 'text-emerald-400'
                            }`}
                            aria-hidden="true"
                          />
                        ) : (
                          <Minus className="w-4 h-4 shrink-0 mt-0.5 text-[#4b5360]" aria-hidden="true" />
                        )}
                        <span className="flex-1 leading-snug">{perk.label}</span>
                        {perk.badge && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-400/20">
                            {perk.badge}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>

                  {/* Bottom Grouped Compatibility List */}
                  <div className="pt-4 mt-auto border-t border-white/[0.08]">
                    <p className="text-[11px] font-semibold text-[#9aa4b2] mb-2.5">
                      Tersedia untuk:
                    </p>
                    <ul className="space-y-2 text-xs text-[#cfd7e3]">
                      <li className="flex items-center gap-2">
                        <Home className="w-3.5 h-3.5 text-[#56c2cf] shrink-0" aria-hidden="true" />
                        <span>Home Service</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Truck className="w-3.5 h-3.5 text-[#56c2cf] shrink-0" aria-hidden="true" />
                        <span>Jemput-Antar &amp; Antar Sendiri</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Camera className="w-3.5 h-3.5 text-[#56c2cf] shrink-0" aria-hidden="true" />
                        <span>Foto Sebelum &amp; Sesudah</span>
                      </li>
                      <li className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2">
                          <CloudRain className="w-3.5 h-3.5 text-[#56c2cf] shrink-0" aria-hidden="true" />
                          <span>Reschedule Hujan</span>
                        </span>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#0e6b77]/35 text-[#8ae1ec]">
                          GRATIS
                        </span>
                      </li>
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3 Metode */}
      <section className="bg-white border-b border-[#e3dfd6] py-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="mb-9">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0e6b77]">
              Metode Layanan
            </p>
            <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-[#111315] mt-1">
              Pilih cara pengerjaan yang paling sesuai.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {SERVICE_METHODS.map((method) => {
              const Icon = METHOD_ICON[method.id] || Home;
              return (
                <div
                  key={method.id}
                  className="bg-[#f6f5f1] rounded-2xl border border-[#e3dfd6] p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="w-11 h-11 rounded-xl bg-[#e6f3f4] text-[#0e6b77] flex items-center justify-center">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </span>
                      <span className="text-[11px] font-semibold text-[#3f464d] bg-white px-2.5 py-1 rounded-full border border-[#e3dfd6]">
                        {method.badge}
                      </span>
                    </div>

                    <h3 className="font-heading text-lg font-semibold text-[#111315]">
                      {method.name}
                    </h3>
                    <p className="text-xs text-[#5c656e] mt-1.5 leading-relaxed mb-5">
                      {method.description}
                    </p>

                    <ul className="space-y-2 mb-6">
                      {method.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2 text-xs text-[#3f464d]">
                          <CheckCircle2
                            className="w-4 h-4 text-[#0e6b77] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-[#e3dfd6] space-y-3">
                    <div className="flex items-center justify-between text-xs text-[#5c656e]">
                      <span className="inline-flex items-center gap-1 font-medium">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" /> {method.duration}
                      </span>
                      <span className="font-semibold text-[#111315]">
                        {method.id === 'self_service' ? 'Rp 0 Ongkir' : 'Tarif per km'}
                      </span>
                    </div>
                    <Link
                      to={`/?method=${method.id}`}
                      className="btn-press w-full min-h-[42px] rounded-xl bg-[#111315] hover:bg-[#0e6b77] text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition"
                    >
                      <span>Cari Toko {method.name}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Kalkulator Estimasi Biaya */}
      <section id="kalkulator" className="bg-[#eceae3] py-16 scroll-mt-20">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <div className="bg-white rounded-2xl border border-[#dcd7cc] overflow-hidden">
            <div className="px-6 sm:px-8 py-5 border-b border-[#e3dfd6] flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0e6b77]">
                  Simulasi Biaya
                </p>
                <h2 className="font-heading text-xl sm:text-2xl font-semibold text-[#111315]">
                  Kalkulator Estimasi Cuci
                </h2>
              </div>
              <span className="text-xs text-[#5c656e]">Rata-rata ongkir mitra Rp 3.500/km</span>
            </div>

            <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 space-y-5">
                <div>
                  <label className="block text-xs font-semibold text-[#3f464d] mb-2">
                    1. Jenis Kendaraan
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      ['mobil', 'Mobil', Car],
                      ['motor', 'Motor', Bike],
                    ].map(([key, label, Icon]) => (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={vehicleType === key}
                        onClick={() => setVehicleType(key)}
                        className={`min-h-[46px] rounded-xl border font-semibold text-sm flex items-center justify-center gap-2 transition ${
                          vehicleType === key
                            ? 'border-[#0e6b77] bg-[#e6f3f4] text-[#08434b]'
                            : 'border-[#e3dfd6] bg-[#f6f5f1] text-[#3f464d] hover:bg-[#eceae3]'
                        }`}
                      >
                        <Icon className="w-4 h-4" aria-hidden="true" />
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="calc-pkg"
                    className="block text-xs font-semibold text-[#3f464d] mb-2"
                  >
                    2. Kategori Paket
                  </label>
                  <select
                    id="calc-pkg"
                    value={selectedPkgId}
                    onChange={(e) => setSelectedPkgId(e.target.value)}
                    className="w-full h-11 px-3.5 bg-[#f6f5f1] border border-[#e3dfd6] rounded-xl text-sm font-medium text-[#111315] focus:border-[#0e6b77] focus:outline-none"
                  >
                    {packages.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({rupiah(vehicleType === 'mobil' ? p.carPrice : p.motoPrice)})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3f464d] mb-2">
                    3. Metode Layanan
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {SERVICE_METHODS.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        aria-pressed={calcMethod === m.id}
                        onClick={() => setCalcMethod(m.id)}
                        className={`min-h-[44px] px-3 rounded-xl border text-xs font-semibold transition ${
                          calcMethod === m.id
                            ? 'border-[#0e6b77] bg-[#e6f3f4] text-[#08434b]'
                            : 'border-[#e3dfd6] bg-[#f6f5f1] text-[#3f464d] hover:bg-[#eceae3]'
                        }`}
                      >
                        {m.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-[#3f464d] mb-2">
                    <label htmlFor="calc-dist">4. Perkiraan Jarak dari Toko</label>
                    <span className="text-[#0e6b77]">
                      {calcMethod === 'self_service' ? 'Bebas Ongkir' : `${distanceKm} km`}
                    </span>
                  </div>
                  <input
                    id="calc-dist"
                    type="range"
                    min={1}
                    max={20}
                    disabled={calcMethod === 'self_service'}
                    value={distanceKm}
                    onChange={(e) => setDistanceKm(Number(e.target.value))}
                    className="w-full accent-[#0e6b77] disabled:opacity-40"
                  />
                </div>
              </div>

              <div className="lg:col-span-5 bg-[#f6f5f1] rounded-2xl border border-[#e3dfd6] p-6 space-y-4">
                <h3 className="font-heading font-semibold text-[#111315] text-base">
                  Ringkasan Estimasi
                </h3>

                <div className="space-y-2.5 text-sm">
                  <div className="flex justify-between text-[#3f464d]">
                    <span className="text-xs">
                      {selectedPkg?.name} ({vehicleType === 'mobil' ? 'Mobil' : 'Motor'})
                    </span>
                    <span className="font-semibold text-[#111315] text-xs">{rupiah(basePrice)}</span>
                  </div>
                  <div className="flex justify-between text-[#3f464d]">
                    <span className="text-xs">
                      Ongkos {calcMethod === 'self_service' ? '(Antar Sendiri)' : `(${distanceKm} km)`}
                    </span>
                    <span className="font-semibold text-[#111315] text-xs">
                      {deliveryFee === 0 ? 'Gratis' : rupiah(deliveryFee)}
                    </span>
                  </div>
                  <div className="border-t border-[#dcd7cc] pt-3 flex justify-between items-baseline">
                    <span className="font-semibold text-[#111315] text-sm">Total Perkiraan</span>
                    <span className="font-heading text-2xl font-bold text-[#0e6b77]">
                      {rupiah(totalEstimate)}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-[#08434b] bg-[#e6f3f4] rounded-xl px-3.5 py-2.5 flex items-center gap-2 font-medium">
                  <CloudRain className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Gratis jadwal ulang apabila hujan turun</span>
                </p>

                <Link
                  to={`/?method=${calcMethod}`}
                  className="btn-press w-full min-h-[44px] rounded-xl bg-[#0e6b77] hover:bg-[#0a545e] text-white font-semibold text-xs flex items-center justify-center gap-1.5"
                >
                  <span>Cari Toko & Pesan</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
