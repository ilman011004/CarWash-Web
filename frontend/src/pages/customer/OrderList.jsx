import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Calendar, Clock, Car, ChevronRight, Sparkles, Search } from 'lucide-react';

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

const STATUS_META = {
  waiting_payment: {
    label: 'Menunggu Pembayaran',
    cls: 'bg-amber-50 text-amber-800 border border-amber-200',
  },
  waiting_store_confirmation: {
    label: 'Menunggu Konfirmasi Toko',
    cls: 'bg-amber-50 text-amber-800 border border-amber-200',
  },
  assigned: {
    label: 'Pegawai Ditugaskan',
    cls: 'bg-[#e6f3f4] text-[#08434b] border border-[#b9dcdf]',
  },
  on_the_way: {
    label: 'Pegawai Menuju Lokasi',
    cls: 'bg-sky-50 text-sky-800 border border-sky-200',
  },
  in_progress: {
    label: 'Sedang Dicuci',
    cls: 'bg-[#e6f3f4] text-[#0e6b77] border border-[#0e6b77]/30',
  },
  completed: {
    label: 'Selesai — Perlu Konfirmasi',
    cls: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
  },
  confirmed_by_customer: {
    label: 'Selesai',
    cls: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
  },
  cancelled: {
    label: 'Dibatalkan',
    cls: 'bg-red-50 text-red-700 border border-red-200',
  },
  rescheduled: {
    label: 'Dijadwal Ulang',
    cls: 'bg-[#eceae3] text-[#3f464d] border border-[#d9d4c7]',
  },
  in_complaint: {
    label: 'Dalam Komplain',
    cls: 'bg-orange-50 text-orange-800 border border-orange-200',
  },
  refunded: {
    label: 'Dana Dikembalikan',
    cls: 'bg-red-50 text-red-700 border border-red-200',
  },
};

const FILTERS = [
  { key: 'all', label: 'Semua', test: () => true },
  {
    key: 'unpaid',
    label: 'Perlu Bayar',
    test: (o) => o.order_status === 'waiting_payment',
  },
  {
    key: 'active',
    label: 'Berjalan',
    test: (o) =>
      ['waiting_store_confirmation', 'assigned', 'on_the_way', 'in_progress', 'completed'].includes(
        o.order_status
      ),
  },
  {
    key: 'done',
    label: 'Selesai',
    test: (o) => o.order_status === 'confirmed_by_customer',
  },
  {
    key: 'cancelled',
    label: 'Batal / Refund',
    test: (o) => ['cancelled', 'refunded'].includes(o.order_status),
  },
];

export default function OrderList() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    api
      .get('/orders')
      .then((res) => setOrders(res.data.orders || []))
      .catch((err) => console.error(err.response?.data || err.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = orders.filter(FILTERS.find((f) => f.key === filter).test);

  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 py-10 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#111315]">
            Pesanan Saya
          </h1>
          <p className="text-xs sm:text-sm text-[#5c656e] mt-1">
            Pantau status pembayaran, posisi GPS pegawai, foto hasil cuci, dan riwayat layanan.
          </p>
        </div>
        <Link
          to="/"
          className="btn-press inline-flex items-center gap-1.5 px-4 min-h-[42px] bg-[#0e6b77] hover:bg-[#0a545e] text-white rounded-xl text-xs font-semibold transition"
        >
          <Search className="w-4 h-4" aria-hidden="true" />
          Pesan Cuci Baru
        </Link>
      </div>

      {/* Filter Pills */}
      {!loading && orders.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => {
            const count = orders.filter(f.test).length;
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => setFilter(f.key)}
                className={`px-4 min-h-[38px] rounded-full text-xs font-semibold transition ${
                  filter === f.key
                    ? 'bg-[#111315] text-white'
                    : 'bg-white border border-[#e3dfd6] text-[#3f464d] hover:bg-[#eceae3]'
                }`}
              >
                {f.label} ({count})
              </button>
            );
          })}
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-2xl border border-[#e3dfd6] py-20 text-center text-sm text-[#5c656e]">
          Memuat riwayat pesanan...
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#e3dfd6] p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#e6f3f4] text-[#0e6b77] flex items-center justify-center mx-auto mb-3">
            <Sparkles className="w-6 h-6" aria-hidden="true" />
          </div>
          <h2 className="font-heading font-bold text-base text-[#111315]">
            Belum ada pesanan cuci kendaraan
          </h2>
          <p className="text-xs text-[#5c656e] mt-1 mb-5">
            Temukan toko mitra terdekat dan pesan cuci Home Service pertama Anda.
          </p>
          <Link
            to="/"
            className="btn-press inline-flex items-center gap-2 px-5 min-h-[44px] bg-[#0e6b77] hover:bg-[#0a545e] text-white rounded-xl text-xs font-semibold"
          >
            Cari Toko Terdekat
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#e3dfd6] p-12 text-center text-sm text-[#5c656e]">
          Tidak ada pesanan pada filter ini.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((o) => {
            const st = STATUS_META[o.order_status] || {
              label: o.order_status,
              cls: 'bg-[#eceae3] text-[#3f464d]',
            };
            return (
              <div
                key={o.id}
                className="card-lift bg-white rounded-2xl border border-[#e3dfd6] p-5 sm:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-mono font-semibold text-[#5c656e]">
                      #{o.order_code}
                    </span>
                    <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${st.cls}`}>
                      {st.label}
                    </span>
                  </div>

                  <h3 className="font-heading font-bold text-[#111315] text-base sm:text-lg">
                    {o.store_name}
                  </h3>

                  <p className="text-xs text-[#3f464d] flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-semibold text-[#08434b]">{o.package_name}</span>
                    <span className="text-[#cfc9bc]">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Car className="w-3.5 h-3.5 text-[#5c656e]" aria-hidden="true" />
                      {o.vehicle_brand} ({o.plate_number})
                    </span>
                  </p>

                  <p className="text-xs text-[#5c656e] flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#0e6b77]" aria-hidden="true" />
                      {formatDate(o.booking_date)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#0e6b77]" aria-hidden="true" />
                      {o.time_slot}
                    </span>
                  </p>
                </div>

                <div className="w-full sm:w-auto flex sm:flex-col justify-between items-center sm:items-end gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-[#eceae3] shrink-0">
                  <div className="sm:text-right">
                    <span className="text-[11px] text-[#5c656e] block">Total Biaya</span>
                    <span className="font-heading text-base font-bold text-[#111315]">
                      {rupiah(o.total_amount)}
                    </span>
                  </div>
                  <Link
                    to={`/orders/${o.id}`}
                    className="btn-press inline-flex items-center gap-1 px-4 min-h-[40px] bg-[#0e6b77] hover:bg-[#0a545e] text-white rounded-xl text-xs font-semibold transition"
                  >
                    <span>
                      {o.order_status === 'waiting_payment' ? 'Bayar Sekarang' : 'Lacak & Detail'}
                    </span>
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
