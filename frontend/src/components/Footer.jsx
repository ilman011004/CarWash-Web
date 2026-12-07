import React from 'react';
import { Link } from 'react-router-dom';
import { openAIChatbot } from './AIChatbot';
import { Droplets, Bot, ArrowUpRight } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#111315] text-[#c7ccd1] border-t border-[#24282c] mt-auto">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand */}
          <div className="lg:col-span-5 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-[#0e6b77] text-white flex items-center justify-center">
                <Droplets className="w-5 h-5" aria-hidden="true" />
              </span>
              <span className="font-heading text-lg font-bold tracking-tight text-white">
                CarWash<span className="text-[#56c2cf]">Hub</span>
              </span>
            </Link>

            <p className="text-sm text-[#9ca3ab] leading-relaxed max-w-sm">
              Marketplace cuci mobil dan motor panggilan ke rumah (Home Service), jemput-antar, dan
              booking slot tanpa antre dengan pelacakan GPS real-time.
            </p>

            <button
              type="button"
              onClick={() => openAIChatbot()}
              className="btn-press inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0e6b77] hover:bg-[#13818f] text-white text-xs font-semibold transition"
            >
              <Bot className="w-4 h-4" aria-hidden="true" />
              <span>Tanya Asisten AI 24/7</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* Layanan */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-heading text-xs font-semibold uppercase tracking-wider text-white">
              Layanan
            </h3>
            <ul className="space-y-2.5 text-sm text-[#9ca3ab]">
              <li>
                <Link to="/?method=home_service" className="hover:text-white transition">
                  Home Service
                </Link>
              </li>
              <li>
                <Link to="/?method=pickup_delivery" className="hover:text-white transition">
                  Jemput-Antar
                </Link>
              </li>
              <li>
                <Link to="/?method=self_service" className="hover:text-white transition">
                  Antar Sendiri
                </Link>
              </li>
              <li>
                <Link to="/layanan#kalkulator" className="hover:text-white transition">
                  Kalkulator Estimasi Biaya
                </Link>
              </li>
            </ul>
          </div>

          {/* Jelajahi */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-heading text-xs font-semibold uppercase tracking-wider text-white">
              Perusahaan
            </h3>
            <ul className="space-y-2.5 text-sm text-[#9ca3ab]">
              <li>
                <Link to="/tentang" className="hover:text-white transition">
                  Tentang Kami
                </Link>
              </li>
              <li>
                <Link to="/blog" className="hover:text-white transition">
                  Blog & Panduan
                </Link>
              </li>
              <li>
                <Link to="/mitra" className="hover:text-white transition">
                  Jadi Mitra Toko
                </Link>
              </li>
            </ul>
          </div>

          {/* Pembayaran & Jaminan */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-heading text-xs font-semibold uppercase tracking-wider text-white">
              Standar Kami
            </h3>
            <ul className="space-y-2.5 text-sm text-[#9ca3ab]">
              <li>QRIS, E-Wallet & VA</li>
              <li>Reschedule Hujan Gratis</li>
              <li>Live GPS Privasi Aman</li>
              <li>Foto Before & After</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#24282c] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#7d8690]">
          <p>© {new Date().getFullYear()} CarWashHub. Seluruh hak cipta dilindungi.</p>
          <p>Area layanan: Jakarta Selatan & sekitarnya · Fotografi ilustrasi: Unsplash.</p>
        </div>
      </div>
    </footer>
  );
}
