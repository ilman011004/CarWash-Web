import React, { useState, useEffect, useRef } from 'react';
import api from '../../services/api';
import WorkspaceLayout from '../../components/WorkspaceLayout';
import {
  Camera,
  CheckCircle2,
  Navigation,
  Clock,
  MessageSquare,
  Radio,
  ClipboardList,
  History,
  RefreshCw,
  MapPin,
  Droplets,
  Users,
  X,
  AlertCircle,
  Play,
  Sparkles,
} from 'lucide-react';
import OrderChat from '../../components/OrderChat';

const statusMeta = {
  assigned: {
    label: 'Ditugaskan',
    cls: 'bg-[#e6f3f4] text-[#08434b] border border-[#b9dcdf]',
  },
  on_the_way: {
    label: 'Menuju Lokasi',
    cls: 'bg-sky-50 text-sky-800 border border-sky-200',
  },
  in_progress: {
    label: 'Sedang Dicuci',
    cls: 'bg-[#e6f3f4] text-[#0e6b77] border border-[#0e6b77]/30',
  },
  completed: {
    label: 'Selesai Dicuci',
    cls: 'bg-amber-50 text-amber-800 border border-amber-200',
  },
  confirmed_by_customer: {
    label: 'Dikonfirmasi Pelanggan',
    cls: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
  },
  cancelled: {
    label: 'Dibatalkan',
    cls: 'bg-red-50 text-red-700 border border-red-200',
  },
  refunded: {
    label: 'Dikembalikan',
    cls: 'bg-red-50 text-red-700 border border-red-200',
  },
};

const METHOD_LABEL = {
  home_service: 'Home Service',
  pickup_delivery: 'Jemput-Antar',
  self_service: 'Di Toko',
  in_store: 'Di Toko',
};

const formatDay = (d) => {
  if (!d) return '-';
  const date = new Date(d);
  if (isNaN(date)) return String(d);
  return date.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'Asia/Jakarta',
  });
};

const RESPONSE_LABEL = { pending: 'belum menerima', accepted: 'sudah menerima' };
const DECLINE_REASONS = ['Sedang sakit', 'Ada keperluan mendesak', 'Jadwal saya sudah penuh'];

export default function EmployeeDashboard() {
  const [tasks, setTasks] = useState([]);
  const [historyList, setHistoryList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [tab, setTab] = useState('active'); // 'active' | 'history'
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [chatOrder, setChatOrder] = useState(null);
  const [photoType, setPhotoType] = useState('before');
  const [photoFile, setPhotoFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [sharingOrderId, setSharingOrderId] = useState(null);
  const [declineTask, setDeclineTask] = useState(null);
  const [declineReason, setDeclineReason] = useState('');
  const [responding, setResponding] = useState(false);
  const watchIdRef = useRef(null);
  const noticeTimerRef = useRef(null);

  const showNotice = (text, type = 'success') => {
    setNotice({ text, type });
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => setNotice(null), 4000);
  };

  const fetchTasks = (isManual = false) => {
    if (isManual) setRefreshing(true);
    Promise.all([api.get('/employee/tasks'), api.get('/employee/history')])
      .then(([tasksRes, histRes]) => {
        setTasks(tasksRes.data.tasks || []);
        setHistoryList(histRes.data.history || []);
        setError('');
      })
      .catch((err) => {
        console.error(err.response?.data || err.message);
        setError(err.response?.data?.message || 'Gagal memuat tugas. Coba tekan Perbarui.');
      })
      .finally(() => {
        setLoading(false);
        setRefreshing(false);
      });
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // Muat ulang berkala agar permintaan tugas baru muncul tanpa refresh manual
  const fetchRef = useRef(fetchTasks);
  fetchRef.current = fetchTasks;
  useEffect(() => {
    const timer = setInterval(() => fetchRef.current(false), 20000);
    const onFocus = () => fetchRef.current(false);
    window.addEventListener('focus', onFocus);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', onFocus);
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    };
  }, []);

  // Hentikan GPS saat meninggalkan halaman
  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, []);

  const stopGpsSharing = () => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setSharingOrderId(null);
  };

  const startGpsSharing = (orderId) => {
    if (!navigator.geolocation) {
      return alert('Browser/HP Anda tidak mendukung fitur Geolocation GPS');
    }
    stopGpsSharing();

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        api
          .post(`/tracking/orders/${orderId}/location`, {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            heading: pos.coords.heading || 0,
          })
          .catch((err) => console.error('Gagal update GPS', err.response?.data || err.message));
      },
      (err) => {
        console.error('GPS error:', err);
        if (err.code === 1) {
          alert(
            'Izin lokasi ditolak. Aktifkan izin lokasi di browser agar posisi Anda bisa dilacak.'
          );
          stopGpsSharing();
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    );
    watchIdRef.current = watchId;
    setSharingOrderId(orderId);
  };

  const handleRespond = async (task, response, reason) => {
    setResponding(true);
    try {
      await api.post(`/employee/tasks/${task.id}/respond`, { response, reason });
      showNotice(
        response === 'accepted'
          ? 'Tugas diterima.'
          : 'Tugas ditolak. Pemilik toko akan mencari pengganti.'
      );
      setDeclineTask(null);
      setDeclineReason('');
      fetchTasks();
    } catch (err) {
      showNotice(err.response?.data?.message || 'Gagal menyimpan jawaban', 'error');
    } finally {
      setResponding(false);
    }
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      await api.patch(`/employee/tasks/${orderId}/status`, { status: newStatus });
      showNotice(
        newStatus === 'completed'
          ? 'Pencucian selesai! Tugas dipindahkan ke tab Riwayat Selesai (menunggu konfirmasi pelanggan).'
          : `Status diperbarui ke: ${statusMeta[newStatus]?.label || newStatus}`
      );

      if (newStatus === 'on_the_way') {
        startGpsSharing(orderId);
      } else if (newStatus === 'completed' && sharingOrderId === orderId) {
        stopGpsSharing();
      }

      fetchTasks();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mengubah status');
    }
  };

  const handleUploadPhoto = async (e) => {
    e.preventDefault();
    if (!photoFile || !selectedTask) return alert('Pilih foto terlebih dahulu');

    setUploading(true);
    const formData = new FormData();
    formData.append('photo', photoFile);
    formData.append('photo_type', photoType);

    try {
      await api.post(`/employee/tasks/${selectedTask.id}/upload-proof`, formData);
      showNotice(`Foto ${photoType === 'before' ? 'sebelum' : 'sesudah'} cuci berhasil diunggah!`);
      setPhotoFile(null);
      setPhotoType('before');
      setSelectedTask(null);
      fetchTasks();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mengunggah foto');
    } finally {
      setUploading(false);
    }
  };

  // Permintaan penugasan yang belum dijawab dipisah dari tugas yang sudah diterima
  const pendingTasks = tasks.filter(
    (t) => t.my_response === 'pending' && t.order_status === 'assigned'
  );
  const visibleTasks = tasks.filter((t) => !pendingTasks.includes(t));

  const STATUS_PRIORITY = { in_progress: 0, on_the_way: 1, assigned: 2 };
  const activeWorkTasks = visibleTasks
    .filter((t) => ['assigned', 'on_the_way', 'in_progress'].includes(t.order_status))
    .sort(
      (a, b) =>
        (STATUS_PRIORITY[a.order_status] ?? 9) - (STATUS_PRIORITY[b.order_status] ?? 9)
    );

  // Riwayat Selesai berasal dari /employee/history (termasuk status 'completed', 'confirmed_by_customer', dan tanggal lampau)
  const historyTasks = historyList;

  const countActive = activeWorkTasks.length;
  const countWaiting = historyTasks.filter((t) => t.order_status === 'completed').length;
  const countDone = historyTasks.filter((t) => t.order_status === 'confirmed_by_customer').length;

  const navGroups = [
    {
      title: 'Penugasan Lapangan',
      items: [
        {
          key: 'active',
          label: 'Tugas Aktif',
          icon: ClipboardList,
          badge: pendingTasks.length,
          count: activeWorkTasks.length,
        },
        {
          key: 'history',
          label: 'Riwayat Selesai',
          icon: History,
          count: historyTasks.length,
        },
      ],
    },
  ];

  const sidebarHeader = (
    <div
      className={`rounded-xl p-3.5 border ${
        sharingOrderId
          ? 'bg-[#0e6b77]/20 border-[#5fc3ce]/40 text-white'
          : 'bg-white/5 border-white/10 text-[#c9c6be]'
      }`}
    >
      <div className="flex items-center gap-2 text-xs font-semibold">
        <Radio
          className={`w-4 h-4 shrink-0 ${
            sharingOrderId ? 'text-[#5fc3ce] animate-pulse' : 'text-[#7f8892]'
          }`}
          aria-hidden="true"
        />
        <span>{sharingOrderId ? 'GPS Aktif Mengirim' : 'GPS Lokasi Non-Aktif'}</span>
      </div>
      <p className="text-[11px] text-[#9ea6ae] mt-1 leading-relaxed">
        {sharingOrderId
          ? 'Posisi Anda sedang dibagikan ke pelanggan & toko untuk pesanan aktif.'
          : 'GPS otomatis menyala saat Anda menekan "Menuju Lokasi" dan mati saat selesai.'}
      </p>
      {sharingOrderId && (
        <button
          type="button"
          onClick={stopGpsSharing}
          className="mt-2.5 w-full py-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-200 text-[11px] font-semibold transition"
        >
          Hentikan Berbagi GPS
        </button>
      )}
    </div>
  );

  const displayedTasks = tab === 'active' ? activeWorkTasks : historyTasks;

  const renderTaskCard = (task) => {
    const isSharingThis = sharingOrderId === task.id;
    const requiredTeam = task.service_method === 'home_service' ? 2 : 1;
    const acceptedTeam =
      1 + (task.teammates || []).filter((m) => m.response_status === 'accepted').length;
    const teamReady = acceptedTeam >= requiredTeam;
    const badge = statusMeta[task.order_status] || {
      label: task.order_status,
      cls: 'bg-[#eceae3] text-[#3f464d]',
    };

    const STEP_IDX = {
      assigned: 1,
      on_the_way: 2,
      in_progress: 3,
      completed: 4,
      confirmed_by_customer: 4,
    };
    const currentStep = STEP_IDX[task.order_status] || 1;
    const steps = ['Diterima', 'Menuju Lokasi', 'Sedang Dicuci', 'Selesai'];

    return (
      <div
        key={task.id}
        className="bg-white rounded-2xl border border-[#e3dfd6] p-5 sm:p-6 space-y-4"
      >
        {/* Header Kartu */}
        <div className="flex flex-wrap justify-between items-start gap-3">
          <div>
            <span className="text-xs font-mono font-semibold text-[#5c656e]">
              #{task.order_code}
            </span>
            <h3 className="font-heading font-bold text-[#111315] text-base sm:text-lg mt-0.5">
              {task.package_name}{' '}
              <span className="text-[#5c656e] font-normal text-sm">
                ({task.vehicle_brand} · {task.plate_number})
              </span>
            </h3>
            <p className="text-xs text-[#5c656e] flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5">
              <span className="font-semibold text-[#111315]">{formatDay(task.booking_date)}</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#0e6b77]" aria-hidden="true" />
                {task.time_slot}
              </span>
              {METHOD_LABEL[task.service_method] && (
                <span className="px-2 py-0.5 rounded-full bg-[#f6f5f1] border border-[#e3dfd6] text-[#3f464d] font-medium text-[11px]">
                  {METHOD_LABEL[task.service_method]}
                </span>
              )}
            </p>
          </div>
          <span className={`text-xs font-semibold px-3 py-1 rounded-full ${badge.cls}`}>
            {badge.label}
          </span>
        </div>

        {/* Mini Indikator 4 Tahap */}
        <div className="grid grid-cols-4 gap-1.5">
          {steps.map((label, i) => {
            const stepNum = i + 1;
            const done = currentStep > stepNum || task.order_status === 'confirmed_by_customer';
            const active = currentStep === stepNum && task.order_status !== 'confirmed_by_customer';
            return (
              <div key={label} className="space-y-1">
                <div
                  className={`h-1.5 rounded-full transition ${
                    done ? 'bg-[#0e6b77]' : active ? 'bg-[#111315]' : 'bg-[#eceae3]'
                  }`}
                />
                <p
                  className={`text-[10px] sm:text-[11px] font-semibold truncate ${
                    done ? 'text-[#0e6b77]' : active ? 'text-[#111315]' : 'text-[#9ea6ae]'
                  }`}
                >
                  {stepNum}. {label}
                </p>
              </div>
            );
          })}
        </div>

        {/* BAR AKSI UTAMA (LANGSUNG DI ATAS — TIDAK TERSEMBUNYI DI BAWAH) */}
        {task.order_status === 'assigned' &&
          (teamReady ? (
            <div className="rounded-2xl bg-[#e6f3f4] border border-[#0e6b77]/35 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#08434b]">
                  Langkah Berikutnya
                </p>
                <p className="text-xs sm:text-sm font-semibold text-[#111315] mt-0.5">
                  Tim sudah siap ({acceptedTeam}/{requiredTeam} pegawai). Tekan tombol untuk
                  berangkat &amp; menyalakan GPS otomatis.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleUpdateStatus(task.id, 'on_the_way')}
                className="btn-press px-5 min-h-[46px] bg-[#0e6b77] hover:bg-[#0a545e] text-white rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 shrink-0 transition"
              >
                <Navigation className="w-4 h-4" aria-hidden="true" />
                Menuju Lokasi &amp; Nyalakan GPS
              </button>
            </div>
          ) : (
            <div className="rounded-2xl bg-[#fef8ec] border border-[#f3d9a4] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 text-xs font-medium text-[#7c4a03]">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#b45309]" aria-hidden="true" />
                <span>
                  Menunggu rekan tim menerima tugas ({acceptedTeam} dari {requiredTeam} sudah
                  menerima). Tombol <strong>Menuju Lokasi</strong> aktif otomatis setelah tim
                  lengkap.
                </span>
              </div>
              <button
                type="button"
                disabled
                className="px-4 min-h-[44px] bg-[#d9d4c7] text-[#5c656e] rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 cursor-not-allowed"
              >
                <Navigation className="w-4 h-4" aria-hidden="true" />
                Menunggu Tim ({acceptedTeam}/{requiredTeam})
              </button>
            </div>
          ))}

        {task.order_status === 'on_the_way' && (
          <div className="rounded-2xl bg-[#111315] text-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#5fc3ce]">
                Sedang Menuju Lokasi
              </p>
              <p className="text-xs text-[#d6d3cb] mt-0.5">
                {isSharingThis
                  ? 'GPS aktif mengirim posisi ke pelanggan. Klik tombol di samping saat sudah tiba.'
                  : 'Aktifkan GPS di bawah jika pelacakan mati, lalu klik Mulai Cuci saat tiba.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleUpdateStatus(task.id, 'in_progress')}
              className="btn-press px-5 min-h-[46px] bg-[#0e6b77] hover:bg-[#0a545e] text-white rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 shrink-0 transition"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              Sudah Sampai — Mulai Cuci
            </button>
          </div>
        )}

        {task.order_status === 'in_progress' && (
          <div className="rounded-2xl bg-[#111315] text-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#5fc3ce]">
                Sedang Mencuci Kendaraan
              </p>
              <p className="text-xs text-[#d6d3cb] mt-0.5">
                Dokumentasi terunggah: Foto sebelum ({task.before_photos || 0}) · Foto sesudah (
                {task.after_photos || 0}).
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleUpdateStatus(task.id, 'completed')}
              className="btn-press px-5 min-h-[46px] bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 shrink-0 transition"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              Selesai Cuci
            </button>
          </div>
        )}

        {task.order_status === 'completed' && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs text-emerald-900 font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
            <span>
              Pencucian selesai — menunggu konfirmasi pelanggan (otomatis selesai setelah 24 jam).
            </span>
          </div>
        )}

        {/* Rincian Lokasi & Pelanggan */}
        <div className="p-4 bg-[#f6f5f1] border border-[#eceae3] rounded-xl text-xs space-y-2 text-[#3f464d]">
          <p className="flex items-start gap-2">
            <Users className="w-4 h-4 text-[#5c656e] shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong className="text-[#111315]">Pelanggan:</strong> {task.customer_name} (
              {task.customer_phone})
            </span>
          </p>
          <p className="flex items-start gap-2">
            <MapPin className="w-4 h-4 text-[#0e6b77] shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong className="text-[#111315]">Alamat:</strong> {task.service_address}
            </span>
          </p>
          <p className="flex items-start gap-2">
            <Droplets className="w-4 h-4 text-[#0e6b77] shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong className="text-[#111315]">Sumber Air:</strong>{' '}
              {task.has_water_source ? (
                <span className="text-emerald-700 font-semibold">Tersedia di lokasi</span>
              ) : (
                <span className="text-[#b45309] font-semibold">
                  Tidak ada (Bawa tangki air toko / waterless)
                </span>
              )}
            </span>
          </p>
          {(task.teammates || []).length > 0 && (
            <p className="flex items-start gap-2">
              <Users className="w-4 h-4 text-[#5c656e] shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong className="text-[#111315]">Rekan Tim:</strong>{' '}
                {task.teammates
                  .map((m) => `${m.name} (${RESPONSE_LABEL[m.response_status] || m.response_status})`)
                  .join(', ')}
              </span>
            </p>
          )}
          {task.customer_notes && (
            <p className="text-[#5c656e] italic pt-1 border-t border-[#e3dfd6]">
              Catatan pelanggan: &ldquo;{task.customer_notes}&rdquo;
            </p>
          )}
        </div>

        {/* Galeri Foto Sebelum & Sesudah yang Sudah Diunggah */}
        {(task.proof_photos || []).length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#111315] flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5 text-[#0e6b77]" aria-hidden="true" />
              Foto Dokumentasi Terunggah ({task.proof_photos.length})
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {task.proof_photos.map((photo) => (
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
                    className="w-full h-24 object-cover group-hover:scale-105 transition duration-300"
                  />
                  <div className="px-2 py-1.5 text-center text-[11px] font-semibold bg-white text-[#111315] flex items-center justify-center gap-1">
                    {photo.photo_type === 'before' ? (
                      <>
                        <Camera className="w-3 h-3 text-[#5c656e]" aria-hidden="true" />
                        <span>Sebelum</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3 h-3 text-[#0e6b77]" aria-hidden="true" />
                        <span>Sesudah</span>
                      </>
                    )}
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Alat Bantu Sekunder: GPS, Chat, Foto */}
        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#eceae3]">
          {['on_the_way', 'in_progress'].includes(task.order_status) &&
            (isSharingThis ? (
              <>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#08434b] bg-[#e6f3f4] border border-[#b9dcdf] px-3 min-h-[40px] rounded-xl">
                  <Radio className="w-3.5 h-3.5 text-[#0e6b77] animate-pulse" aria-hidden="true" />
                  GPS Aktif Mengirim
                </span>
                <button
                  type="button"
                  onClick={stopGpsSharing}
                  className="btn-press px-3.5 min-h-[40px] bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 rounded-xl text-xs font-semibold"
                >
                  Matikan GPS
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => startGpsSharing(task.id)}
                className="btn-press px-3.5 min-h-[40px] bg-[#e6f3f4] text-[#08434b] hover:bg-[#d5eaec] rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Radio className="w-3.5 h-3.5" aria-hidden="true" /> Aktifkan GPS
              </button>
            ))}

          <button
            type="button"
            onClick={() => setChatOrder(task)}
            className="btn-press px-3.5 min-h-[40px] bg-[#eceae3] text-[#111315] hover:bg-[#e3dfd6] rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" /> Chat Pesanan
          </button>

          <button
            type="button"
            onClick={() => setSelectedTask(task)}
            className="btn-press px-3.5 min-h-[40px] border border-[#cfc9bc] bg-white hover:bg-[#f6f5f1] text-[#111315] rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 sm:ml-auto"
          >
            <Camera className="w-3.5 h-3.5 text-[#0e6b77]" aria-hidden="true" />
            Unggah Foto ({(task.before_photos || 0) + (task.after_photos || 0)})
          </button>
        </div>
      </div>
    );
  };

  return (
    <WorkspaceLayout
      portalLabel="Portal Pegawai"
      title={tab === 'active' ? 'Tugas Saya Hari Ini' : 'Riwayat Tugas Selesai'}
      subtitle={
        tab === 'active'
          ? 'Terima penugasan, perbarui progres cuci, kirim GPS, dan unggah foto dokumentasi.'
          : 'Daftar penugasan cuci kendaraan yang telah diselesaikan.'
      }
      navGroups={navGroups}
      activeTab={tab}
      onSelectTab={setTab}
      sidebarHeader={sidebarHeader}
      topBarActions={
        <div className="flex items-center gap-2">
          {sharingOrderId && (
            <span className="hidden md:inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-xl bg-[#e6f3f4] text-[#08434b] border border-[#b9dcdf] text-xs font-semibold">
              <Radio className="w-3.5 h-3.5 text-[#0e6b77] animate-pulse" aria-hidden="true" />
              GPS Aktif
            </span>
          )}
          <button
            type="button"
            onClick={() => fetchTasks(true)}
            disabled={refreshing}
            aria-label="Perbarui daftar tugas"
            className="inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-xl border border-[#e3dfd6] bg-white hover:bg-[#f6f5f1] text-xs font-semibold text-[#3f464d] transition disabled:opacity-60"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span className="hidden sm:inline">Perbarui</span>
          </button>
        </div>
      }
    >
      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
          {error}
        </div>
      )}

      {notice && (
        <div
          role="status"
          className={`p-4 rounded-2xl border text-xs font-medium ${
            notice.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-700'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Summary Strip Ringkas (bisa diklik untuk pindah tab) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <button
          type="button"
          onClick={() => setTab('active')}
          className="bg-white rounded-xl border border-[#e3dfd6] hover:border-[#cfc9bc] px-4 py-3 flex items-center justify-between gap-2 text-left transition"
        >
          <span className="text-xs text-[#5c656e]">Perlu Jawaban</span>
          <strong className="font-heading text-lg font-bold text-[#b45309]">
            {pendingTasks.length}
          </strong>
        </button>
        <button
          type="button"
          onClick={() => setTab('active')}
          className="bg-white rounded-xl border border-[#e3dfd6] hover:border-[#cfc9bc] px-4 py-3 flex items-center justify-between gap-2 text-left transition"
        >
          <span className="text-xs text-[#5c656e]">Aktif</span>
          <strong className="font-heading text-lg font-bold text-[#0e6b77]">{countActive}</strong>
        </button>
        <button
          type="button"
          onClick={() => setTab('history')}
          className="bg-white rounded-xl border border-[#e3dfd6] hover:border-[#cfc9bc] px-4 py-3 flex items-center justify-between gap-2 text-left transition"
        >
          <span className="text-xs text-[#5c656e]">Menunggu Pelanggan</span>
          <strong className="font-heading text-lg font-bold text-[#111315]">{countWaiting}</strong>
        </button>
        <button
          type="button"
          onClick={() => setTab('history')}
          className="bg-white rounded-xl border border-[#e3dfd6] hover:border-[#cfc9bc] px-4 py-3 flex items-center justify-between gap-2 text-left transition"
        >
          <span className="text-xs text-[#5c656e]">Selesai</span>
          <strong className="font-heading text-lg font-bold text-emerald-700">{countDone}</strong>
        </button>
      </div>

      {/* Permintaan Tugas Baru (selalu muncul di tab Aktif) */}
      {tab === 'active' && pendingTasks.length > 0 && (
        <section aria-label="Permintaan tugas baru" className="space-y-3">
          <div className="flex items-center gap-2">
            <h2 className="font-heading text-base font-bold text-[#111315]">
              Permintaan Tugas Baru
            </h2>
            <span className="text-xs font-bold bg-[#d97706] text-white px-2.5 py-0.5 rounded-full">
              {pendingTasks.length}
            </span>
          </div>

          <div className="space-y-3">
            {pendingTasks.map((task) => (
              <div
                key={task.id}
                className="rounded-2xl border-2 border-[#eab308] bg-[#fef8ec] p-5 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-mono font-semibold text-[#7c4a03]">
                    #{task.order_code}
                  </span>
                  {METHOD_LABEL[task.service_method] && (
                    <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#f3d9a4] text-[#7c4a03] font-semibold text-[11px]">
                      {METHOD_LABEL[task.service_method]}
                    </span>
                  )}
                </div>

                <p className="font-heading font-bold text-base text-[#111315]">
                  {task.package_name} ({task.vehicle_brand} · {task.plate_number})
                </p>

                <p className="text-xs text-[#3f464d] flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-semibold text-[#111315]">{formatDay(task.booking_date)}</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#b45309]" aria-hidden="true" />
                    {task.time_slot}
                  </span>
                </p>

                <p className="text-xs text-[#3f464d]">
                  <strong className="text-[#111315]">Lokasi:</strong> {task.service_address}
                </p>

                {(task.teammates || []).length > 0 && (
                  <p className="text-xs text-[#3f464d]">
                    <strong className="text-[#111315]">Bersama:</strong>{' '}
                    {task.teammates.map((m) => m.name).join(', ')}
                  </p>
                )}

                <p className="text-xs text-[#7c4a03] pt-1">
                  Pemilik toko menugaskan pesanan ini kepada Anda. Terima jika jadwal Anda siap.
                </p>

                <div className="flex flex-wrap gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => handleRespond(task, 'accepted')}
                    disabled={responding}
                    className="btn-press px-5 min-h-[42px] bg-[#0e6b77] hover:bg-[#0a545e] text-white rounded-xl text-xs font-semibold disabled:opacity-50 transition"
                  >
                    Terima Tugas
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDeclineTask(task);
                      setDeclineReason('');
                    }}
                    disabled={responding}
                    className="btn-press px-5 min-h-[42px] bg-white border border-red-200 text-red-700 rounded-xl text-xs font-semibold hover:bg-red-50 transition"
                  >
                    Tolak
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Daftar Tugas */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-[#e3dfd6] py-16 text-center text-sm text-[#5c656e]">
          Memuat daftar tugas...
        </div>
      ) : displayedTasks.length === 0 && (tab === 'history' || pendingTasks.length === 0) && !error ? (
        <div className="bg-white rounded-2xl border border-[#e3dfd6] py-16 px-6 text-center text-sm text-[#5c656e]">
          {tab === 'active'
            ? 'Belum ada tugas aktif. Permintaan tugas baru dari pemilik toko akan muncul otomatis di sini.'
            : 'Belum ada riwayat tugas yang selesai.'}
        </div>
      ) : (
        displayedTasks.length > 0 && (
          <div className="space-y-4">{displayedTasks.map(renderTaskCard)}</div>
        )
      )}

      {/* Modal Tolak Tugas */}
      {declineTask && (
        <div
          className="fixed inset-0 bg-[#111315]/55 backdrop-blur-[2px] flex items-center justify-center p-4 z-50"
          role="dialog"
          aria-modal="true"
          aria-label="Tolak Tugas"
        >
          <div className="bg-white rounded-2xl border border-[#e3dfd6] max-w-md w-full p-6 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setDeclineTask(null)}
              aria-label="Tutup modal tolak tugas"
              className="absolute top-4 right-4 w-9 h-9 rounded-xl bg-[#f6f5f1] hover:bg-[#eceae3] text-[#3f464d] flex items-center justify-center"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>

            <h3 className="font-heading text-lg font-bold text-[#111315] pr-10">Tolak Tugas</h3>
            <p className="text-xs text-[#5c656e] mb-3 mt-0.5">
              #{declineTask.order_code} · {formatDay(declineTask.booking_date)} ·{' '}
              {declineTask.time_slot}
            </p>
            <p className="text-xs text-[#3f464d] mb-2.5">
              Pilih atau tulis alasan agar pemilik toko dapat segera mencari pengganti.
            </p>
            <div className="flex flex-wrap gap-2 mb-3">
              {DECLINE_REASONS.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setDeclineReason(r)}
                  className={`px-3 min-h-[36px] rounded-xl text-xs font-semibold border transition ${
                    declineReason === r
                      ? 'bg-[#111315] text-white border-[#111315]'
                      : 'bg-[#f6f5f1] text-[#3f464d] border-[#e3dfd6] hover:bg-[#eceae3]'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              value={declineReason}
              onChange={(e) => setDeclineReason(e.target.value)}
              placeholder="Tulis alasan penolakan..."
              aria-label="Alasan penolakan"
              className="w-full bg-[#f6f5f1] border border-[#e3dfd6] rounded-xl p-3 text-xs text-[#111315] focus:outline-none focus:border-[#0e6b77]"
            />
            <div className="flex justify-end gap-2 mt-4">
              <button
                type="button"
                onClick={() => setDeclineTask(null)}
                className="px-4 min-h-[42px] border border-[#cfc9bc] text-[#3f464d] rounded-xl text-xs font-semibold hover:bg-[#f6f5f1]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => handleRespond(declineTask, 'declined', declineReason.trim())}
                disabled={responding || declineReason.trim().length < 3}
                className="btn-press px-5 min-h-[42px] bg-red-600 text-white font-semibold rounded-xl text-xs hover:bg-red-700 disabled:opacity-40"
              >
                Kirim Penolakan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Chat */}
      {chatOrder && (
        <div
          className="fixed inset-0 bg-[#111315]/55 backdrop-blur-[2px] flex items-center justify-center p-4 z-50"
          role="dialog"
          aria-modal="true"
          aria-label="Ruang Chat Pesanan"
        >
          <div className="max-w-lg w-full relative">
            <button
              type="button"
              onClick={() => setChatOrder(null)}
              aria-label="Tutup chat pesanan"
              className="absolute -top-3 -right-3 w-9 h-9 bg-white border border-[#e3dfd6] rounded-full shadow-md text-[#111315] hover:bg-[#f6f5f1] z-10 flex items-center justify-center"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
            <OrderChat orderId={chatOrder.id} orderStatus={chatOrder.order_status} />
          </div>
        </div>
      )}

      {/* Modal Upload Foto */}
      {selectedTask && (
        <div
          className="fixed inset-0 bg-[#111315]/55 backdrop-blur-[2px] flex items-center justify-center p-4 z-50"
          role="dialog"
          aria-modal="true"
          aria-label="Unggah Foto Kondisi Kendaraan"
        >
          <div className="bg-white rounded-2xl border border-[#e3dfd6] max-w-md w-full p-6 shadow-2xl relative">
            <button
              type="button"
              onClick={() => {
                setSelectedTask(null);
                setPhotoFile(null);
              }}
              aria-label="Tutup modal unggah foto"
              className="absolute top-4 right-4 w-9 h-9 rounded-xl bg-[#f6f5f1] hover:bg-[#eceae3] text-[#3f464d] flex items-center justify-center"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>

            <h3 className="font-heading text-lg font-bold text-[#111315] pr-10">
              Unggah Foto Dokumentasi
            </h3>
            <p className="text-xs text-[#5c656e] mt-0.5 mb-4">
              Kode Pesanan: <strong className="font-mono text-[#111315]">#{selectedTask.order_code}</strong>
            </p>

            <form onSubmit={handleUploadPhoto} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#3f464d] mb-2">Tipe Foto</label>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    ['before', 'Sebelum Cuci', 'Kondisi awal'],
                    ['after', 'Sesudah Cuci', 'Hasil bersih'],
                  ].map(([val, titleText, desc]) => (
                    <label
                      key={val}
                      className={`p-3 rounded-xl border cursor-pointer transition ${
                        photoType === val
                          ? 'border-[#0e6b77] bg-[#e6f3f4]'
                          : 'border-[#e3dfd6] bg-[#f6f5f1] hover:bg-[#eceae3]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="photoType"
                        checked={photoType === val}
                        onChange={() => setPhotoType(val)}
                        className="sr-only"
                      />
                      <span className="block font-bold text-[#111315]">{titleText}</span>
                      <span className="block text-[11px] text-[#5c656e] mt-0.5">{desc}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#3f464d] mb-1.5">
                  Pilih Berkas Gambar
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setPhotoFile(e.target.files[0] || null)}
                  className="w-full bg-[#f6f5f1] border border-[#e3dfd6] rounded-xl p-2.5 text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#eceae3]">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTask(null);
                    setPhotoFile(null);
                  }}
                  className="px-4 min-h-[42px] border border-[#cfc9bc] text-[#3f464d] rounded-xl font-semibold hover:bg-[#f6f5f1]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="btn-press px-5 min-h-[42px] bg-[#0e6b77] hover:bg-[#0a545e] text-white font-semibold rounded-xl disabled:opacity-50"
                >
                  {uploading ? 'Mengunggah...' : 'Simpan Foto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </WorkspaceLayout>
  );
}
