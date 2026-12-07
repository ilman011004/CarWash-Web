import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import {
  Truck,
  Camera,
  CloudRain,
  MessageSquare,
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  Star,
  CreditCard,
  QrCode,
} from 'lucide-react';
import LiveTrackingMap from '../../components/LiveTrackingMap';
import OrderChat from '../../components/OrderChat';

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

const PROGRESS_STEPS = [
  { key: 'waiting_payment', label: 'Bayar' },
  { key: 'waiting_store_confirmation', label: 'Konfirmasi' },
  { key: 'assigned', label: 'Pegawai' },
  { key: 'on_the_way', label: 'Perjalanan' },
  { key: 'in_progress', label: 'Dicuci' },
  { key: 'completed', label: 'Selesai' },
];

const STEP_INDEX = {
  waiting_payment: 0,
  waiting_store_confirmation: 1,
  assigned: 2,
  on_the_way: 3,
  in_progress: 4,
  completed: 5,
  confirmed_by_customer: 6,
};

const RATING_LABELS = {
  5: 'Sangat bersih & memuaskan',
  4: 'Bagus',
  3: 'Cukup baik',
  2: 'Kurang puas',
  1: 'Perlu perbaikan',
};

export default function OrderTracking() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('tracking');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const fetchDetail = () => {
    return api
      .get(`/orders/${id}`)
      .then((res) => setData(res.data))
      .catch((err) => {
        console.error('Gagal memuat pesanan:', err.response?.data || err.message);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchDetail();
    const interval = setInterval(fetchDetail, 10000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handlePay = async (method) => {
    try {
      await api.post(`/orders/${id}/pay`, { payment_method: method });
      alert('Pembayaran sukses!');
      fetchDetail();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal memproses pembayaran');
    }
  };

  const handleConfirmCompletion = async () => {
    try {
      await api.post(`/orders/${id}/confirm-completion`);
      alert('Pesanan telah Anda konfirmasi selesai!');
      fetchDetail();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal konfirmasi');
    }
  };

  const handleRescheduleRain = async () => {
    const newDate = prompt(
      'Masukkan tanggal baru (YYYY-MM-DD):',
      new Date().toISOString().slice(0, 10)
    );
    if (!newDate) return;
    try {
      await api.post(`/orders/${id}/reschedule`, {
        new_date: newDate,
        new_time_slot: data.order.time_slot,
        is_rain: true,
      });
      alert('Pesanan dijadwal ulang gratis karena cuaca hujan!');
      fetchDetail();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal reschedule');
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/orders/${id}/review`, { rating, comment });
      alert('Ulasan berhasil dikirim!');
      setReviewSubmitted(true);
      fetchDetail();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mengirim ulasan');
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-5 py-20 text-center text-sm text-[#5c656e]">
        Memuat status pesanan...
      </div>
    );
  }

  if (!data || !data.order) {
    return (
      <div className="max-w-md mx-auto px-5 py-24 text-center">
        <p className="font-heading text-lg font-bold text-[#111315] mb-3">
          Pesanan tidak ditemukan.
        </p>
        <Link
          to="/orders"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0e6b77] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Kembali ke Pesanan Saya
        </Link>
      </div>
    );
  }

  const { order, assigned_employees = [], proof_photos: proofPhotos = [] } = data;

  const statusMap = {
    waiting_payment: 'Menunggu Pembayaran',
    waiting_store_confirmation: 'Menunggu Konfirmasi Toko',
    assigned: 'Pegawai Ditugaskan',
    on_the_way: 'Pegawai Menuju Lokasi',
    in_progress: 'Sedang Dicuci',
    completed: 'Pencucian Selesai',
    confirmed_by_customer: 'Selesai & Dikonfirmasi',
    cancelled: 'Dibatalkan',
    rescheduled: 'Dijadwal Ulang',
    refunded: 'Dana Dikembalikan',
  };

  const currentStep = STEP_INDEX[order.order_status];
  const showStepper = currentStep !== undefined;

  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/orders"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5c656e] hover:text-[#111315] transition"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Kembali ke Pesanan Saya
        </Link>
        <span className="font-mono text-xs font-semibold text-[#5c656e]">
          #{order.order_code}
        </span>
      </div>

      {/* Tab Navigasi */}
      <div className="flex gap-2 p-1 bg-white border border-[#e3dfd6] rounded-2xl w-fit">
        <button
          type="button"
          onClick={() => setActiveTab('tracking')}
          className={`px-4 min-h-[42px] rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition ${
            activeTab === 'tracking'
              ? 'bg-[#111315] text-white'
              : 'text-[#5c656e] hover:text-[#111315] hover:bg-[#f6f5f1]'
          }`}
        >
          <Truck className="w-4 h-4" aria-hidden="true" />
          <span>Status &amp; Pelacakan</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('chat')}
          className={`px-4 min-h-[42px] rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition ${
            activeTab === 'chat'
              ? 'bg-[#111315] text-white'
              : 'text-[#5c656e] hover:text-[#111315] hover:bg-[#f6f5f1]'
          }`}
        >
          <MessageSquare className="w-4 h-4" aria-hidden="true" />
          <span>Ruang Chat Pesanan</span>
        </button>
      </div>

      {activeTab === 'chat' ? (
        <OrderChat orderId={id} orderStatus={order.order_status} />
      ) : (
        <>
          {/* Progress Stepper */}
          {showStepper && (
            <div className="bg-white rounded-2xl border border-[#e3dfd6] p-5">
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                {PROGRESS_STEPS.map((st, idx) => {
                  const done = currentStep > idx || order.order_status === 'confirmed_by_customer';
                  const active = currentStep === idx && order.order_status !== 'confirmed_by_customer';
                  return (
                    <div key={st.key} className="flex flex-col items-center text-center gap-1.5">
                      <span
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition ${
                          done
                            ? 'bg-[#0e6b77] text-white'
                            : active
                            ? 'bg-[#111315] text-white ring-4 ring-[#0e6b77]/20'
                            : 'bg-[#eceae3] text-[#7f8892]'
                        }`}
                      >
                        {done ? <CheckCircle2 className="w-4 h-4" aria-hidden="true" /> : idx + 1}
                      </span>
                      <span
                        className={`text-[11px] font-semibold ${
                          done || active ? 'text-[#111315]' : 'text-[#7f8892]'
                        }`}
                      >
                        {st.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Peta Pelacakan GPS */}
          <LiveTrackingMap
            orderId={id}
            orderStatus={order.order_status}
            destination={{
              latitude: order.service_latitude,
              longitude: order.service_longitude,
            }}
          />

          {/* Detail Pesanan */}
          <div className="bg-white rounded-2xl border border-[#e3dfd6] p-5 sm:p-6 space-y-6">
            <div className="flex flex-wrap justify-between items-start border-b border-[#eceae3] pb-4 gap-3">
              <div>
                <span className="text-xs text-[#5c656e] font-mono">
                  Kode Pesanan: #{order.order_code}
                </span>
                <h1 className="font-heading text-xl sm:text-2xl font-bold text-[#111315] mt-0.5">
                  {order.store_name}
                </h1>
              </div>
              <span className="inline-block px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#e6f3f4] text-[#08434b] border border-[#b9dcdf]">
                {statusMap[order.order_status] || order.order_status}
              </span>
            </div>

            {/* Informasi Utama */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs bg-[#f6f5f1] border border-[#eceae3] p-4 rounded-xl">
              <div>
                <span className="block text-[#5c656e]">Paket</span>
                <strong className="text-[#111315] mt-0.5 block">{order.package_name}</strong>
              </div>
              <div>
                <span className="block text-[#5c656e]">Kendaraan</span>
                <strong className="text-[#111315] mt-0.5 block">
                  {order.vehicle_brand} ({order.plate_number})
                </strong>
              </div>
              <div>
                <span className="block text-[#5c656e]">Jadwal</span>
                <strong className="text-[#111315] mt-0.5 block">
                  {formatDate(order.booking_date)} · {order.time_slot}
                </strong>
              </div>
              <div>
                <span className="block text-[#5c656e]">Total Biaya</span>
                <strong className="font-heading text-sm text-[#0e6b77] font-bold mt-0.5 block">
                  {rupiah(order.total_amount)}
                </strong>
              </div>
            </div>

            {/* Tombol Bayar */}
            {order.order_status === 'waiting_payment' && (
              <div className="p-5 bg-[#fef8ec] border border-[#f3d9a4] rounded-2xl">
                <h2 className="font-heading font-bold text-[#7c4a03] text-sm mb-1">
                  Selesaikan Pembayaran untuk Memproses Pesanan
                </h2>
                <p className="text-xs text-[#7c4a03]/85 mb-3.5">
                  Pilih metode pembayaran cepat di bawah. Pesanan akan langsung diteruskan ke toko
                  mitra.
                </p>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => handlePay('QRIS')}
                    className="btn-press px-5 min-h-[42px] bg-[#111315] hover:bg-[#2a2f35] text-white rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition"
                  >
                    <QrCode className="w-4 h-4" aria-hidden="true" />
                    Bayar via QRIS
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePay('BCA Transfer')}
                    className="btn-press px-5 min-h-[42px] bg-[#0e6b77] hover:bg-[#0a545e] text-white rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition"
                  >
                    <CreditCard className="w-4 h-4" aria-hidden="true" />
                    Transfer Bank (BCA)
                  </button>
                </div>
              </div>
            )}

            {/* Pegawai yang Bertugas */}
            {assigned_employees.length > 0 && (
              <div>
                <h2 className="font-heading font-bold text-sm text-[#111315] mb-3">
                  Tim Pegawai yang Bertugas
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {assigned_employees.map((emp) => (
                    <div
                      key={emp.employee_id}
                      className="flex items-center gap-3 bg-[#f6f5f1] p-3.5 rounded-xl border border-[#e3dfd6]"
                    >
                      <div className="w-10 h-10 rounded-xl bg-[#e6f3f4] text-[#08434b] flex items-center justify-center font-heading font-bold shrink-0">
                        {(emp.name || '?').charAt(0).toUpperCase()}
                      </div>
                      <div className="text-xs min-w-0">
                        <p className="font-bold text-[#111315] truncate">{emp.name}</p>
                        <p className="text-[#5c656e]">{emp.phone || '-'}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Foto Sebelum & Sesudah */}
            <div>
              <h2 className="font-heading font-bold text-sm text-[#111315] mb-3 flex items-center gap-2">
                <Camera className="w-4 h-4 text-[#0e6b77]" aria-hidden="true" />
                <span>Dokumentasi Foto Sebelum &amp; Sesudah Cuci</span>
              </h2>

              {proofPhotos.length === 0 ? (
                <p className="text-xs text-[#5c656e] bg-[#f6f5f1] border border-[#eceae3] p-5 rounded-xl text-center">
                  Belum ada foto yang diunggah pegawai. Dokumentasi kondisi awal dan hasil cuci akan
                  tampil di sini secara otomatis.
                </p>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
                  {proofPhotos.map((photo) => (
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
                        className="w-full h-32 object-cover group-hover:scale-105 transition duration-300"
                      />
                      <div className="p-2.5 text-center text-[11px] font-semibold bg-white text-[#111315] flex items-center justify-center gap-1">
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

            {/* Aksi Konfirmasi Selesai & Reschedule Hujan */}
            {(order.order_status === 'completed' ||
              ['waiting_payment', 'waiting_store_confirmation', 'assigned'].includes(
                order.order_status
              )) && (
              <div className="flex flex-wrap gap-3 border-t border-[#eceae3] pt-4">
                {order.order_status === 'completed' && (
                  <button
                    type="button"
                    onClick={handleConfirmCompletion}
                    className="btn-press px-5 min-h-[44px] bg-[#0e6b77] hover:bg-[#0a545e] text-white rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition"
                  >
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    Konfirmasi Selesai (Otomatis dalam 24 jam)
                  </button>
                )}

                {['waiting_payment', 'waiting_store_confirmation', 'assigned'].includes(
                  order.order_status
                ) && (
                  <button
                    type="button"
                    onClick={handleRescheduleRain}
                    className="btn-press px-4 min-h-[44px] bg-[#e6f3f4] hover:bg-[#d5eaec] text-[#08434b] rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition"
                  >
                    <CloudRain className="w-4 h-4" aria-hidden="true" />
                    <span>Jadwal Ulang Gratis (Cuaca Hujan)</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </>
      )}

      {/* Form Ulasan */}
      {['completed', 'confirmed_by_customer'].includes(order.order_status) && !reviewSubmitted && (
        <div className="bg-white rounded-2xl border border-[#e3dfd6] p-6">
          <h2 className="font-heading font-bold text-[#111315] text-base mb-1">
            Beri Rating &amp; Ulasan untuk Toko
          </h2>
          <p className="text-xs text-[#5c656e] mb-4">
            Masukan Anda membantu pelanggan lain memilih mitra cuci kendaraan terbaik.
          </p>
          <form onSubmit={handleSubmitReview} className="space-y-4">
            <div>
              <span className="text-xs font-semibold text-[#3f464d] block mb-2">
                Rating Bintang
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    aria-label={`Beri ${star} bintang`}
                    className={`w-11 h-11 rounded-xl border flex items-center justify-center transition ${
                      star <= rating
                        ? 'bg-amber-50 border-amber-300 text-amber-500'
                        : 'bg-[#f6f5f1] border-[#e3dfd6] text-[#cfc9bc]'
                    }`}
                  >
                    <Star
                      className={`w-5 h-5 ${star <= rating ? 'fill-amber-500' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                ))}
                <span className="text-xs font-semibold text-[#3f464d] ml-2">
                  {rating}/5 — {RATING_LABELS[rating]}
                </span>
              </div>
            </div>

            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Ceritakan pengalaman pencucian kendaraan Anda..."
              aria-label="Tulis ulasan Anda"
              className="w-full bg-[#f6f5f1] border border-[#e3dfd6] rounded-xl p-3 text-xs text-[#111315] focus:outline-none focus:border-[#0e6b77]"
            />
            <button
              type="submit"
              className="btn-press px-5 min-h-[42px] bg-[#0e6b77] hover:bg-[#0a545e] text-white rounded-xl text-xs font-semibold transition"
            >
              Kirim Ulasan
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
