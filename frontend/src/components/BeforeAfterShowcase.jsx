import React, { useState } from 'react';
import { Camera, Sparkles, Droplets, CheckCircle2 } from 'lucide-react';

const STAGES = [
  {
    id: 'before',
    shortLabel: 'Sebelum',
    badge: 'Sebelum Dicuci',
    title: 'Noda lumpur, debu jalanan, dan kerak velg',
    caption: 'Foto kondisi awal wajib diunggah teknisi sebelum pencucian dimulai.',
    image:
      'https://images.unsplash.com/photo-1554863804-69546eb96737?auto=format&fit=crop&w=1000&q=85',
    alt: 'Kondisi bodi dan roda mobil yang kotor berlumpur sebelum dicuci',
  },
  {
    id: 'process',
    shortLabel: 'Proses Cuci',
    badge: 'Proses Cuci',
    title: 'Snow foam pH netral & pembersihan detail',
    caption: 'Kotoran diangkat aman tanpa merusak lapisan pernis maupun kaca kendaraan.',
    image:
      'https://images.unsplash.com/photo-1762933855598-273a51b47649?auto=format&fit=crop&w=1000&q=85',
    alt: 'Proses pencucian bodi mobil menggunakan busa salju',
  },
  {
    id: 'after',
    shortLabel: 'Sesudah',
    badge: 'Sesudah Dicuci',
    title: 'Bodi bersih menyeluruh, velg & kaca kembali jernih',
    caption: 'Foto hasil akhir diunggah langsung ke halaman pesanan untuk konfirmasi Anda.',
    image:
      'https://images.unsplash.com/photo-1601362840469-51e4d8d58785?auto=format&fit=crop&w=1000&q=85',
    alt: 'Kondisi mobil bersih mengkilap setelah selesai dicuci',
  },
];

export default function BeforeAfterShowcase() {
  const [viewMode, setViewMode] = useState('compare'); // 'compare' | 'before' | 'process' | 'after'

  const activeStage = STAGES.find((s) => s.id === viewMode) || STAGES[0];
  const beforeStage = STAGES[0];
  const afterStage = STAGES[2];

  return (
    <div className="bg-white rounded-2xl border border-[#e3dfd6] p-4 sm:p-5 shadow-[0_12px_30px_-22px_rgba(17,19,21,0.18)]">
      {/* Header + Clean Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-[#f0ede6]">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-lg bg-[#e6f3f4] text-[#0e6b77] flex items-center justify-center shrink-0">
            <Camera className="w-4 h-4" aria-hidden="true" />
          </span>
          <div>
            <p className="font-heading text-sm font-bold text-[#111315] leading-tight">
              Dokumentasi Sebelum &amp; Sesudah
            </p>
            <p className="text-[11px] text-[#5c656e]">
              Transparansi hasil pengerjaan di setiap pesanan
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1 bg-[#f6f5f1] p-1 rounded-xl border border-[#e3dfd6]">
          {[
            { id: 'compare', label: 'Bandingkan' },
            { id: 'before', label: 'Sebelum' },
            { id: 'process', label: 'Proses' },
            { id: 'after', label: 'Sesudah' },
          ].map((tab) => {
            const active = viewMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setViewMode(tab.id)}
                aria-pressed={active}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  active
                    ? 'bg-white text-[#111315] shadow-xs'
                    : 'text-[#5c656e] hover:text-[#111315]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content Area */}
      {viewMode === 'compare' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {/* BEFORE: Dirty Muddy Photo */}
          <div className="rounded-xl overflow-hidden border border-[#e3dfd6] bg-[#f6f5f1] flex flex-col">
            <div className="relative aspect-[4/3] overflow-hidden bg-[#111315]">
              <img
                src={beforeStage.image}
                alt={beforeStage.alt}
                className="w-full h-full object-cover"
              />
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-[#111315]/85 backdrop-blur-sm text-white text-[11px] font-semibold">
                Sebelum Dicuci
              </span>
            </div>
            <div className="p-3.5">
              <p className="font-heading text-xs font-bold text-[#111315] mb-0.5">
                {beforeStage.title}
              </p>
              <p className="text-[11px] text-[#5c656e] leading-relaxed">
                Lumpur, debu jalanan, dan percikan hujan menempel di bodi &amp; roda.
              </p>
            </div>
          </div>

          {/* AFTER: Clean Gleaming Photo */}
          <div className="rounded-xl overflow-hidden border border-[#b9dcdf] bg-[#f6f5f1] flex flex-col">
            <div className="relative aspect-[4/3] overflow-hidden bg-[#111315]">
              <img
                src={afterStage.image}
                alt={afterStage.alt}
                className="w-full h-full object-cover"
              />
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-[#0e6b77] text-white text-[11px] font-semibold inline-flex items-center gap-1">
                <Sparkles className="w-3 h-3" aria-hidden="true" />
                <span>Sesudah Dicuci</span>
              </span>
            </div>
            <div className="p-3.5">
              <p className="font-heading text-xs font-bold text-[#08434b] mb-0.5">
                {afterStage.title}
              </p>
              <p className="text-[11px] text-[#3f464d] leading-relaxed">
                Bodi bersih mengkilap, velg bebas kerak, dan kaca kembali bening.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-xl overflow-hidden border border-[#e3dfd6] bg-[#f6f5f1]">
          <div className="relative aspect-[16/10] overflow-hidden bg-[#111315]">
            <img
              src={activeStage.image}
              alt={activeStage.alt}
              className="w-full h-full object-cover"
            />
            <span
              className={`absolute top-3 left-3 px-3 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 ${
                activeStage.id === 'after'
                  ? 'bg-[#0e6b77] text-white'
                  : 'bg-[#111315]/85 backdrop-blur-sm text-white'
              }`}
            >
              {activeStage.id === 'process' && <Droplets className="w-3.5 h-3.5 text-[#56c2cf]" aria-hidden="true" />}
              {activeStage.id === 'after' && <Sparkles className="w-3.5 h-3.5 text-[#8ae1ec]" aria-hidden="true" />}
              <span>{activeStage.badge}</span>
            </span>
          </div>
          <div className="p-4 flex flex-wrap items-center justify-between gap-2 bg-white border-t border-[#e3dfd6]">
            <div>
              <p className="font-heading text-sm font-bold text-[#111315]">{activeStage.title}</p>
              <p className="text-xs text-[#5c656e] mt-0.5">{activeStage.caption}</p>
            </div>
          </div>
        </div>
      )}

      {/* Clean Footer Guarantee */}
      <div className="mt-4 pt-3.5 border-t border-[#f0ede6] flex flex-wrap items-center justify-between gap-2 text-xs text-[#5c656e]">
        <span className="inline-flex items-center gap-1.5 text-[#08434b] font-medium">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#0e6b77]" aria-hidden="true" />
          <span>Foto bukti asli tersimpan otomatis di riwayat pesanan Anda</span>
        </span>
      </div>
    </div>
  );
}
