import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  MapPin,
  Wallet,
  MessageSquare,
  CalendarClock,
  CheckCircle2,
  ArrowRight,
  Percent,
  Layers,
} from 'lucide-react';

const rupiah = (n) => 'Rp ' + Math.round(n || 0).toLocaleString('id-ID');

export default function BecomePartner() {
  const [ordersPerDay, setOrdersPerDay] = useState(6);
  const [avgPkgPrice, setAvgPkgPrice] = useState(80000);
  const [avgDeliveryFee, setAvgDeliveryFee] = useState(14000);

  const daysPerMonth = 26;
  const monthlyOrders = ordersPerDay * daysPerMonth;
  const grossPackages = monthlyOrders * avgPkgPrice;
  const totalDelivery = monthlyOrders * avgDeliveryFee;
  const platformCommission = grossPackages * 0.1;
  const netMonthlyIncome = grossPackages - platformCommission + totalDelivery;

  return (
    <div className="bg-[#f6f5f1]">
      {/* Hero Mitra Cinema Frame */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 pt-4 pb-10">
        <div className="relative rounded-[28px] overflow-hidden bg-[#0d1012] border border-black/15 shadow-[0_20px_50px_-24px_rgba(11,14,17,0.38)]">
          <img
            src="https://images.unsplash.com/photo-1552930294-6b595f4c2974?auto=format&fit=crop&w=1500&q=85"
            alt="Tim teknisi bengkel cuci kendaraan sedang bertugas"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 hero-cinema-scrim" />
          <div className="absolute inset-0 bg-grid-dark opacity-45 pointer-events-none" />

          <div className="relative z-10 px-6 sm:px-10 lg:px-14 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 hero-enter">
              <p className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[11px] font-bold uppercase tracking-[0.14em] text-[#8ae1ec] mb-5">
                Kemitraan Pemilik Toko
              </p>
              <h1 className="font-heading text-3xl sm:text-5xl lg:text-[52px] font-bold text-white leading-[1.04] tracking-[-0.035em] mb-4">
                Terima pesanan Home Service dengan sistem operasional yang rapi.
              </h1>
              <p className="text-sm sm:text-base text-[#cfd8df] leading-relaxed mb-6 max-w-xl">
                Kelola paket per metode, radius &amp; ongkir per km, penugasan pegawai, GPS live,
                dan penarikan saldo langsung dari workspace pemilik toko.
              </p>

              <ul className="space-y-2 mb-7 text-sm text-[#e1e8ee]">
                {[
                  'Tanpa biaya pendaftaran atau langganan bulanan',
                  '100% ongkos datang per km masuk penuh ke rekening toko',
                  'Saldo otomatis masuk 24 jam setelah selesai & bisa ditarik kapan saja',
                ].map((line) => (
                  <li key={line} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#56c2cf] shrink-0 mt-1" aria-hidden="true" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap gap-3">
                <Link
                  to="/register?role=owner"
                  className="btn-press min-h-[46px] px-6 rounded-full bg-[#0e6b77] hover:bg-[#138392] text-white text-sm font-semibold inline-flex items-center gap-2"
                >
                  <span>Daftar Pemilik Toko</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <a
                  href="#simulator"
                  className="btn-press min-h-[46px] px-5 rounded-full bg-white/10 hover:bg-white/18 border border-white/15 text-white text-sm font-semibold inline-flex items-center"
                >
                  Simulasi Penghasilan
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 hero-enter-delay">
              <div className="glass-dark rounded-2xl p-6 text-white max-w-md lg:ml-auto">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#56c2cf] mb-2">
                  Estimasi Potensi Bulanan
                </p>
                <p className="font-heading text-3xl sm:text-4xl font-bold text-white leading-none mb-1.5">
                  {rupiah(netMonthlyIncome)}
                </p>
                <p className="text-xs text-[#a7b2bc] mb-5">
                  Asumsi {ordersPerDay} order/hari · 26 hari kerja aktif
                </p>
                <div className="grid grid-cols-2 gap-2.5 pt-4 border-t border-white/12 text-xs">
                  <div className="rounded-xl bg-white/[0.06] border border-white/10 p-3">
                    <p className="text-[10px] uppercase tracking-wider text-[#9aa5b1]">Biaya Daftar</p>
                    <p className="font-heading text-base font-bold text-white mt-0.5">Rp 0</p>
                  </div>
                  <div className="rounded-xl bg-white/[0.06] border border-white/10 p-3">
                    <p className="text-[10px] uppercase tracking-wider text-[#9aa5b1]">Hak Ongkir</p>
                    <p className="font-heading text-base font-bold text-[#56c2cf] mt-0.5">100% Toko</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Fitur Dashboard Mitra */}
      <section className="bg-white border-y border-[#e3dfd6] py-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="mb-9 max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0e6b77]">
              Dashboard Pemilik Toko
            </p>
            <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-[#111315] mt-1">
              Semua alat operasional dalam satu tempat.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                icon: MapPin,
                title: 'Atur radius & ongkir per km',
                desc: 'Tentukan batas jarak jangkauan home service serta tarif per km sesuai kapasitas armada Anda.',
              },
              {
                icon: Users,
                title: 'Kelola tim & pantau GPS',
                desc: 'Buat akun pegawai, tugaskan minimal 2 pegawai per pesanan, dan pantau posisi tim di peta.',
              },
              {
                icon: CalendarClock,
                title: 'Kuota slot waktu 2 jam',
                desc: 'Atur jam operasional dan kapasitas tiap slot 2 jam agar jadwal tim tetap terkendali.',
              },
              {
                icon: Layers,
                title: 'Paket mobil, motor & waterless',
                desc: 'Susun paket reguler, deep clean, detailing, hingga eco waterless dengan harga terpisah.',
              },
              {
                icon: Wallet,
                title: 'Dompet saldo & penarikan cepat',
                desc: 'Pantau pendapatan bersih setiap pesanan dan ajukan pencairan langsung ke rekening toko.',
              },
              {
                icon: MessageSquare,
                title: 'Chat terarsip & balas ulasan',
                desc: 'Koordinasi langsung dengan pelanggan tanpa menyebar nomor pribadi, plus fitur balas ulasan.',
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="bg-[#f6f5f1] rounded-2xl border border-[#e3dfd6] p-6"
              >
                <span className="w-10 h-10 rounded-xl bg-[#e6f3f4] text-[#0e6b77] flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <h3 className="font-heading font-semibold text-base text-[#111315] mb-1.5">
                  {title}
                </h3>
                <p className="text-xs text-[#5c656e] leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Simulator Penghasilan */}
      <section id="simulator" className="bg-[#eceae3] py-16 scroll-mt-20">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <div className="bg-white rounded-2xl border border-[#dcd7cc] overflow-hidden">
            <div className="px-6 sm:px-8 py-5 border-b border-[#e3dfd6] flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0e6b77]">
                  Simulasi Pendapatan
                </p>
                <h2 className="font-heading text-xl sm:text-2xl font-semibold text-[#111315]">
                  Estimasi Penghasilan Bulanan Mitra
                </h2>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#08434b] bg-[#e6f3f4] px-3 py-1 rounded-full">
                <Percent className="w-3.5 h-3.5" aria-hidden="true" /> Komisi 10% paket saja
              </span>
            </div>

            <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div>
                  <div className="flex justify-between text-xs font-semibold text-[#3f464d] mb-2">
                    <label htmlFor="sim-orders">Rata-rata pesanan per hari</label>
                    <span className="text-[#0e6b77]">{ordersPerDay} pesanan / hari</span>
                  </div>
                  <input
                    id="sim-orders"
                    type="range"
                    min={1}
                    max={25}
                    value={ordersPerDay}
                    onChange={(e) => setOrdersPerDay(Number(e.target.value))}
                    className="w-full accent-[#0e6b77]"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-[#3f464d] mb-2">
                    <label htmlFor="sim-pkg">Rata-rata harga paket cuci</label>
                    <span className="text-[#0e6b77]">{rupiah(avgPkgPrice)}</span>
                  </div>
                  <input
                    id="sim-pkg"
                    type="range"
                    min={35000}
                    max={200000}
                    step={5000}
                    value={avgPkgPrice}
                    onChange={(e) => setAvgPkgPrice(Number(e.target.value))}
                    className="w-full accent-[#0e6b77]"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-[#3f464d] mb-2">
                    <label htmlFor="sim-deliv">Rata-rata ongkos datang per pesanan</label>
                    <span className="text-[#0e6b77]">{rupiah(avgDeliveryFee)}</span>
                  </div>
                  <input
                    id="sim-deliv"
                    type="range"
                    min={0}
                    max={35000}
                    step={2000}
                    value={avgDeliveryFee}
                    onChange={(e) => setAvgDeliveryFee(Number(e.target.value))}
                    className="w-full accent-[#0e6b77]"
                  />
                </div>
              </div>

              <div className="lg:col-span-5 bg-[#f6f5f1] rounded-2xl border border-[#e3dfd6] p-6 space-y-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#5c656e]">
                  Estimasi Bersih / Bulan (26 hari)
                </p>
                <p className="font-heading text-3xl font-bold text-[#0e6b77]">
                  {rupiah(netMonthlyIncome)}
                </p>

                <div className="space-y-2 pt-3 border-t border-[#dcd7cc] text-xs">
                  <div className="flex justify-between text-[#5c656e]">
                    <span>Total pesanan</span>
                    <span className="font-semibold text-[#111315]">{monthlyOrders} order</span>
                  </div>
                  <div className="flex justify-between text-[#5c656e]">
                    <span>Omzet paket bruto</span>
                    <span className="font-semibold text-[#111315]">{rupiah(grossPackages)}</span>
                  </div>
                  <div className="flex justify-between text-[#5c656e]">
                    <span>Komisi platform (10%)</span>
                    <span className="font-semibold text-red-700">- {rupiah(platformCommission)}</span>
                  </div>
                  <div className="flex justify-between text-[#5c656e]">
                    <span>Ongkos datang (100% toko)</span>
                    <span className="font-semibold text-[#08434b]">+ {rupiah(totalDelivery)}</span>
                  </div>
                </div>

                <Link
                  to="/register?role=owner"
                  className="btn-press w-full min-h-[44px] rounded-xl bg-[#0e6b77] hover:bg-[#0a545e] text-white font-semibold text-xs flex items-center justify-center gap-1.5"
                >
                  <span>Buka Toko Sekarang</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Langkah */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0e6b77]">
            Cara Bergabung
          </p>
          <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-[#111315] mt-1">
            Tiga langkah mulai menerima pesanan.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: '01',
              title: 'Daftar akun Pemilik Toko',
              desc: 'Buat akun gratis menggunakan email dan nomor WhatsApp aktif Anda.',
            },
            {
              step: '02',
              title: 'Lengkapi data toko & paket',
              desc: 'Tentukan titik peta, metode layanan, radius km, ongkos per km, serta harga mobil & motor.',
            },
            {
              step: '03',
              title: 'Verifikasi & terima pesanan',
              desc: 'Tambahkan minimal 2 pegawai, tunggu persetujuan Admin, dan toko siap menerima pesanan.',
            },
          ].map((s) => (
            <div key={s.step} className="bg-white rounded-2xl border border-[#e3dfd6] p-6">
              <span className="inline-flex w-9 h-9 rounded-lg bg-[#111315] text-white font-heading font-bold text-xs items-center justify-center mb-4">
                {s.step}
              </span>
              <h3 className="font-heading font-semibold text-base text-[#111315] mb-1.5">
                {s.title}
              </h3>
              <p className="text-xs text-[#5c656e] leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
