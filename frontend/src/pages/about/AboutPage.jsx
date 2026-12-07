import React from 'react';
import { Link } from 'react-router-dom';
import { openAIChatbot } from '../../components/AIChatbot';
import {
  ShieldCheck,
  Leaf,
  Users,
  HeartHandshake,
  ArrowRight,
  CheckCircle2,
  Bot,
} from 'lucide-react';
import { PLATFORM_STATS } from '../../data/siteContent';

export default function AboutPage() {
  return (
    <div className="bg-[#f6f5f1]">
      {/* Hero Editorial Cinema Frame */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 pt-4 pb-10">
        <div className="relative rounded-[28px] overflow-hidden bg-[#0d1012] border border-black/15 shadow-[0_20px_50px_-24px_rgba(11,14,17,0.38)]">
          <img
            src="https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1500&q=85"
            alt="Mobil terawat bersih di garasi modern"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 hero-cinema-scrim" />
          <div className="absolute inset-0 bg-grid-dark opacity-45 pointer-events-none" />

          <div className="relative z-10 px-6 sm:px-10 lg:px-14 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7 hero-enter">
              <p className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[11px] font-bold uppercase tracking-[0.14em] text-[#8ae1ec] mb-5">
                Tentang CarWashHub
              </p>
              <h1 className="font-heading text-3xl sm:text-5xl lg:text-[52px] font-bold text-white leading-[1.04] tracking-[-0.035em] mb-4">
                Perawatan kendaraan profesional langsung di depan pintu Anda.
              </h1>
              <p className="text-sm sm:text-base text-[#cfd8df] leading-relaxed mb-6 max-w-xl">
                CarWashHub menghubungkan pemilik mobil dan motor dengan mitra cuci lokal terverifikasi
                melalui peta radius akurat, pelacakan GPS real-time, ruang chat aman, dan standar
                pengerjaan transparan.
              </p>
              <div className="space-y-2 text-sm text-[#e1e8ee]">
                {[
                  'Ekosistem 4 peran: Pelanggan, Pemilik Toko, Pegawai, dan Admin',
                  'Dukungan penuh Eco Waterless untuk apartemen dan area perkantoran',
                  'Asisten AI 24/7 yang terhubung langsung dengan data toko dan layanan',
                ].map((pt) => (
                  <p key={pt} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#56c2cf] shrink-0 mt-1" aria-hidden="true" />
                    <span>{pt}</span>
                  </p>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 hero-enter-delay">
              <div className="glass-dark rounded-2xl p-5 text-white">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#56c2cf] mb-3">
                  Ekosistem Terpadu
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { role: 'Pelanggan', desc: 'Pesan cepat & GPS live' },
                    { role: 'Pemilik Toko', desc: 'Paket, tim & dompet saldo' },
                    { role: 'Pegawai', desc: 'Tugas, GPS & foto bukti' },
                    { role: 'Admin', desc: 'Kurasi mitra & komisi' },
                  ].map((item) => (
                    <div
                      key={item.role}
                      className="rounded-xl bg-white/[0.06] border border-white/10 p-3"
                    >
                      <p className="font-heading text-sm font-bold text-white">{item.role}</p>
                      <p className="text-[11px] text-[#a7b2bc] mt-0.5">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Statistik */}
      <section className="bg-white border-y border-[#e3dfd6] py-12">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          {PLATFORM_STATS.map((stat) => (
            <div key={stat.label}>
              <p className="font-heading text-3xl font-bold text-[#0e6b77]">{stat.value}</p>
              <p className="text-xs text-[#5c656e] font-medium mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Nilai Kami */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16">
        <div className="mb-9">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0e6b77]">
            Prinsip Kerja
          </p>
          <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-[#111315] mt-1">
            Empat nilai yang menjaga kualitas setiap pesanan.
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              icon: ShieldCheck,
              title: 'Transparansi penuh',
              desc: 'Harga paket, ongkos per km, foto sebelum-sesudah, dan ulasan ditampilkan jelas.',
            },
            {
              icon: Users,
              title: 'Privasi terjaga',
              desc: 'GPS otomatis nonaktif setelah selesai, chat tanpa membagikan nomor telepon pribadi.',
            },
            {
              icon: Leaf,
              title: 'Hemat air & bersih',
              desc: 'Mendukung opsi Eco Waterless agar hunian apartemen tetap kering dan rapi.',
            },
            {
              icon: HeartHandshake,
              title: 'Adil bagi mitra',
              desc: 'Komisi transparan dan 100% ongkos datang menjadi hak milik toko mitra lokal.',
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="bg-white rounded-2xl border border-[#e3dfd6] p-6">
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
      </section>

      {/* CTA Penutup */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-16">
        <div className="rounded-2xl bg-[#111315] text-white p-8 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div>
            <h2 className="font-heading text-2xl font-semibold mb-2">
              Ada pertanyaan atau ingin langsung memesan?
            </h2>
            <p className="text-sm text-[#a7b2bc] max-w-xl">
              Gunakan Asisten AI kami kapan saja atau pilih langsung toko terdekat di halaman utama.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/"
              className="btn-press min-h-[44px] px-5 rounded-xl bg-[#0e6b77] hover:bg-[#13818f] text-white text-sm font-semibold inline-flex items-center gap-2"
            >
              <span>Cari Toko</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => openAIChatbot()}
              className="btn-press min-h-[44px] px-5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-sm font-semibold inline-flex items-center gap-2"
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
