import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { pool } from '../db.js';

const router = Router();

const rupiah = (n) => 'Rp ' + Math.round(Number(n) || 0).toLocaleString('id-ID');

const STATUS_LABEL = {
  waiting_payment: 'Menunggu Pembayaran',
  waiting_store_confirmation: 'Menunggu Konfirmasi Toko',
  assigned: 'Pegawai Ditugaskan',
  on_the_way: 'Pegawai Menuju Lokasi',
  in_progress: 'Sedang Dicuci',
  completed: 'Selesai Dicuci',
  confirmed_by_customer: 'Dikonfirmasi Selesai',
  cancelled: 'Dibatalkan',
  rescheduled: 'Dijadwal Ulang',
  in_complaint: 'Dalam Komplain',
  refunded: 'Dana Dikembalikan',
};

function getOptionalUser(req) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return null;
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return null;
  }
}

function normalizeTokens(text = '') {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2);
}

async function fetchLiveContext(user) {
  const [storesRes, servicesRes, faqsRes, blogsRes, settingsRes] = await Promise.all([
    pool.query(`
      SELECT s.id, s.name, s.address_text, s.max_service_distance_km, s.delivery_fee_per_km,
             COALESCE(AVG(r.rating), 0) AS avg_rating,
             COUNT(DISTINCT r.id) AS review_count,
             ARRAY_AGG(DISTINCT sm.method) FILTER (WHERE sm.method IS NOT NULL AND sm.is_enabled = true) AS methods
      FROM stores s
      LEFT JOIN reviews r ON s.id = r.store_id
      LEFT JOIN store_service_methods sm ON s.id = sm.store_id
      WHERE s.is_active = true AND s.is_verified = true
      GROUP BY s.id
      ORDER BY avg_rating DESC, review_count DESC
      LIMIT 8
    `),
    pool.query(`
      SELECT id, slug, name, tag, is_waterless, car_price, moto_price, duration, summary
      FROM service_categories
      WHERE is_active = true
      ORDER BY sort_order ASC, id ASC
    `),
    pool.query(`
      SELECT id, category, question, answer
      FROM faqs
      WHERE is_active = true
      ORDER BY sort_order ASC, id ASC
    `),
    pool.query(`
      SELECT slug, title, category, excerpt
      FROM blog_posts
      WHERE is_published = true
      ORDER BY is_featured DESC, published_at DESC
      LIMIT 8
    `),
    pool.query('SELECT key, value FROM system_settings'),
  ]);

  let userOrders = [];
  if (user?.id && user.role === 'customer') {
    const { rows } = await pool.query(
      `SELECT o.id, o.order_code, o.order_status, o.booking_date, o.time_slot, o.total_amount,
              s.name AS store_name, p.name AS package_name
       FROM orders o
       JOIN stores s ON o.store_id = s.id
       JOIN packages p ON o.package_id = p.id
       WHERE o.customer_id = $1
       ORDER BY o.id DESC
       LIMIT 3`,
      [user.id]
    );
    userOrders = rows;
  }

  const settingsMap = {};
  for (const row of settingsRes.rows) {
    settingsMap[row.key] = row.value;
  }

  return {
    stores: storesRes.rows,
    services: servicesRes.rows,
    faqs: faqsRes.rows,
    blogs: blogsRes.rows,
    settings: settingsMap,
    userOrders,
  };
}

// Optional Generative AI via Gemini API (jika GEMINI_API_KEY diisi di .env)
async function callGemini(message, history, ctx, user) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const systemText = [
    'Kamu adalah Asisten AI resmi CarWashHub, platform marketplace cuci mobil & motor (Home Service, Jemput-Antar, Antar Sendiri).',
    'Jawab dalam Bahasa Indonesia yang ramah, ringkas, jelas, dan akurat hanya berdasarkan data platform di bawah ini.',
    'Jangan mengarang toko, harga, atau aturan yang tidak ada di data.',
    `Pengaturan Platform: Komisi default ${ctx.settings.default_commission_rate || '10'}% dari paket (ongkir 100% milik toko), minimal ${ctx.settings.min_home_service_employees || '2'} pegawai home service, batas konfirmasi toko ${ctx.settings.store_confirmation_timeout_minutes || '30'} menit, auto-konfirmasi selesai ${ctx.settings.auto_confirm_hours || '24'} jam.`,
    `Toko Aktif:\n${ctx.stores.map((s) => `- ${s.name} (Rating ${Number(s.avg_rating).toFixed(1)}, Ongkir ${rupiah(s.delivery_fee_per_km)}/km, Max ${s.max_service_distance_km} km, Alamat: ${s.address_text})`).join('\n')}`,
    `Kategori Layanan:\n${ctx.services.map((s) => `- ${s.name}${s.is_waterless ? ' [Waterless]' : ''}: Mobil ${rupiah(s.car_price)}, Motor ${rupiah(s.moto_price)} (${s.duration}) — ${s.summary}`).join('\n')}`,
    `FAQ Basis Pengetahuan:\n${ctx.faqs.map((f) => `Q: ${f.question}\nA: ${f.answer}`).join('\n')}`,
    user && ctx.userOrders.length > 0
      ? `Pesanan Terakhir Pengguna:\n${ctx.userOrders.map((o) => `- #${o.order_code} di ${o.store_name} (${o.package_name}): ${STATUS_LABEL[o.order_status] || o.order_status}`).join('\n')}`
      : '',
  ]
    .filter(Boolean)
    .join('\n\n');

  const contents = [
    ...(Array.isArray(history) ? history.slice(-6) : []).map((h) => ({
      role: h.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: String(h.content || '').slice(0, 800) }],
    })),
    { role: 'user', parts: [{ text: message }] },
  ];

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemText }] },
          contents,
          generationConfig: { temperature: 0.4, maxOutputTokens: 450 },
        }),
        signal: controller.signal,
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return reply || null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

// Mesin AI Lokal Cerdas berbasis Live Database (bekerja langsung tanpa API key eksternal)
function buildSmartLocalReply(message, ctx, user) {
  const q = message.toLowerCase();
  const tokens = normalizeTokens(message);
  const actions = [];
  const defaultSuggestions = [
    'Berapa harga cuci mobil & motor?',
    'Rekomendasi toko cuci terbaik',
    'Bagaimana jika tidak ada sumber air?',
    'Aturan reschedule jika hujan',
  ];

  // 1. Sapaan
  if (/^(halo|hai|hi|hello|pagi|siang|sore|malam|permisi|tes|test)\b/.test(q.trim())) {
    return {
      reply:
        'Halo! Saya Asisten AI CarWashHub. Saya bisa bantu cek estimasi harga cuci mobil/motor, merekomendasikan toko mitra terdekat, menjelaskan paket Waterless, aturan reschedule hujan, hingga mengecek pesanan Anda. Ada yang ingin ditanyakan?',
      actions: [
        { label: 'Lihat Layanan & Harga', to: '/layanan' },
        { label: 'Cari Toko Terdekat', to: '/' },
      ],
      suggestions: defaultSuggestions,
    };
  }

  // 2. Cek Pesanan Pengguna
  if (/(pesanan saya|cek order|status pesanan|lacak pesanan|orderan saya|riwayat)/.test(q)) {
    if (!user) {
      return {
        reply:
          'Untuk mengecek status pesanan, melacak posisi GPS pegawai, atau membuka ruang chat pesanan, silakan masuk ke akun Anda terlebih dahulu.',
        actions: [{ label: 'Masuk ke Akun', to: '/login' }],
        suggestions: ['Bagaimana cara memesan cuci?', 'Aturan refund jika batal'],
      };
    }
    if (user.role === 'customer') {
      if (ctx.userOrders.length === 0) {
        return {
          reply:
            'Saat ini Anda belum memiliki pesanan cuci kendaraan. Anda bisa memilih toko terdekat di Beranda dan memesan paket Home Service, Jemput-Antar, atau Antar Sendiri.',
          actions: [
            { label: 'Cari Toko Sekarang', to: '/' },
            { label: 'Lengkapi Kendaraan & Alamat', to: '/profile' },
          ],
          suggestions: ['Berapa harga cuci mobil & motor?', 'Rekomendasi toko cuci terbaik'],
        };
      }
      const list = ctx.userOrders
        .map(
          (o) =>
            `• #${o.order_code} — ${o.store_name} (${o.package_name})\n  Status: ${STATUS_LABEL[o.order_status] || o.order_status} · Total ${rupiah(o.total_amount)}`
        )
        .join('\n');
      return {
        reply: `Berikut pesanan terakhir Anda:\n\n${list}\n\nKlik tombol di bawah untuk memantau GPS pegawai, foto sebelum-sesudah, atau chat dengan tim.`,
        actions: [
          { label: `Buka #${ctx.userOrders[0].order_code}`, to: `/orders/${ctx.userOrders[0].id}` },
          { label: 'Semua Pesanan', to: '/orders' },
        ],
        suggestions: ['Aturan reschedule jika hujan', 'Bagaimana konfirmasi selesai 24 jam?'],
      };
    }
  }

  // 3. Rekomendasi / Daftar Toko
  if (/(toko|mitra terdekat|rekomendasi|tempat cuci|daftar toko|terdekat)/.test(q) && !/(daftar jadi mitra|jadi mitra|buka toko|komisi)/.test(q)) {
    if (ctx.stores.length === 0) {
      return {
        reply:
          'Saat ini belum ada toko aktif yang terverifikasi di sistem. Anda dapat membuka halaman Beranda untuk memperbarui daftar toko atau mendaftar sebagai pemilik toko mitra.',
        actions: [
          { label: 'Buka Beranda', to: '/' },
          { label: 'Daftar Mitra Toko', to: '/mitra' },
        ],
        suggestions: ['Berapa komisi untuk mitra toko?', 'Berapa harga cuci mobil & motor?'],
      };
    }
    const top = ctx.stores.slice(0, 3);
    const lines = top
      .map(
        (s, idx) =>
          `${idx + 1}. ${s.name} (Rating ${Number(s.avg_rating).toFixed(1)} · Ongkir ${rupiah(s.delivery_fee_per_km)}/km · Jangkauan ${s.max_service_distance_km} km)\n   ${s.address_text}`
      )
      .join('\n');
    return {
      reply: `Berikut mitra toko terverifikasi di CarWashHub:\n\n${lines}\n\nLengkapi titik alamat di Profil agar urutan toko otomatis menyesuaikan jarak terdekat dari lokasi Anda.`,
      actions: [
        ...top.slice(0, 2).map((s) => ({ label: `Lihat ${s.name.split(' ')[0]}`, to: `/stores/${s.id}` })),
        { label: 'Semua Toko', to: '/' },
      ],
      suggestions: ['Berapa harga cuci mobil & motor?', 'Apakah bisa cuci tanpa sumber air?'],
    };
  }

  // 4. Harga, Paket, & Estimasi Biaya
  if (/(harga|biaya|tarif|paket|estimasi|ongkir|murah|bayar berapa)/.test(q)) {
    const isMotorOnly = /\bmotor\b/.test(q) && !/\bmobil\b/.test(q);
    const isMobilOnly = /\bmobil\b/.test(q) && !/\bmotor\b/.test(q);
    const kmMatch = q.match(/(\d+)\s*km/);
    const km = kmMatch ? Math.min(30, Number(kmMatch[1])) : null;

    const svcLines = ctx.services
      .map((s) => {
        const pricePart = isMotorOnly
          ? `Motor ${rupiah(s.moto_price)}`
          : isMobilOnly
            ? `Mobil ${rupiah(s.car_price)}`
            : `Mobil ${rupiah(s.car_price)} · Motor ${rupiah(s.moto_price)}`;
        return `• ${s.name}${s.is_waterless ? ' (Waterless)' : ''}: ${pricePart} (${s.duration})`;
      })
      .join('\n');

    let extra =
      '\n\nUntuk Home Service & Jemput-Antar, ongkos datang dihitung per km (rata-rata Rp 3.500/km) dan 100% menjadi milik toko. Jika memilih Antar Sendiri, ongkir Rp 0 (gratis).';
    if (km) {
      extra = `\n\nUntuk perkiraan jarak ${km} km, estimasi ongkos datang sekitar ${rupiah(km * 3500)} (rata-rata Rp 3.500/km, tarif pasti mengikuti masing-masing toko).`;
    }

    return {
      reply: `Berikut referensi harga paket cuci di CarWashHub:\n\n${svcLines}${extra}`,
      actions: [
        { label: 'Buka Kalkulator Harga', to: '/layanan#kalkulator' },
        { label: 'Pilih Toko', to: '/' },
      ],
      suggestions: ['Apakah bisa cuci tanpa sumber air?', 'Metode pembayaran apa saja yang tersedia?'],
    };
  }

  // 5. Kemitraan Toko & Komisi
  if (/(mitra|pemilik toko|buka toko|gabung|komisi|tarik saldo|withdrawal)/.test(q)) {
    const comm = ctx.settings.default_commission_rate || '10';
    return {
      reply: `Untuk Pemilik Usaha Car Wash yang ingin bergabung sebagai Mitra CarWashHub:\n\n• Pendaftaran gratis tanpa biaya langganan bulanan.\n• Komisi platform default hanya ${comm}% dari harga paket cuci.\n• Ongkos datang / jemput-antar (per km) 100% milik toko tanpa potongan.\n• Tersedia dashboard lengkap untuk menerima pesanan, menugaskan minimal ${ctx.settings.min_home_service_employees || '2'} pegawai, memantau GPS pegawai, dan mengajukan penarikan saldo kapan saja.`,
      actions: [
        { label: 'Simulasi Penghasilan Mitra', to: '/mitra#simulator' },
        { label: 'Daftar Pemilik Toko', to: '/register?role=owner' },
      ],
      suggestions: ['Bagaimana alur verifikasi toko?', 'Berapa minimal pegawai home service?'],
    };
  }

  // 6. Hujan / Reschedule / Batal / Refund
  if (/(hujan|reschedule|jadwal ulang|batal|cancel|refund|uang kembali|garansi)/.test(q)) {
    const timeoutMin = ctx.settings.store_confirmation_timeout_minutes || '30';
    return {
      reply: `Aturan pembatalan dan cuaca di CarWashHub:\n\n• Jadwal Ulang Hujan Gratis: Jika hujan turun pada jadwal Home Service, Anda dapat mengubah tanggal/slot 2 jam tanpa biaya tambahan melalui halaman Pelacakan Pesanan.\n• Refund Penuh 100%: Jika dibatalkan sebelum pegawai ditugaskan oleh toko, dana dikembalikan penuh.\n• Otomatis Batal & Refund: Jika toko tidak mengonfirmasi pesanan dalam ${timeoutMin} menit, pesanan otomatis dibatalkan dan dana direfund.`,
      actions: [{ label: 'Buka Pesanan Saya', to: '/orders' }],
      suggestions: ['Bagaimana konfirmasi selesai 24 jam?', 'Apakah lokasi GPS pegawai terlacak?'],
    };
  }

  // 7. Sumber Air & Waterless
  if (/(waterless|tanpa air|sumber air|keran|apartemen|kantor|becek)/.test(q)) {
    const waterlessSvc = ctx.services.find((s) => s.is_waterless);
    const priceInfo = waterlessSvc
      ? `Kisaran harga ${waterlessSvc.name}: Mobil ${rupiah(waterlessSvc.car_price)} & Motor ${rupiah(waterlessSvc.moto_price)}.`
      : '';
    return {
      reply: `Tidak ada keran air di apartemen atau parkiran kantor? Tidak masalah!\n\nSaat checkout Home Service, pilih "Tidak Ada" pada kolom ketersediaan sumber air dan pilih paket Eco Waterless (menggunakan cairan nano-polimer aman cat tanpa membuat lantai becek). ${priceInfo}`,
      actions: [
        { label: 'Baca Artikel Waterless', to: '/blog/cara-kerja-cuci-mobil-waterless-aman-untuk-cat' },
        { label: 'Lihat Paket Layanan', to: '/layanan' },
      ],
      suggestions: ['Berapa minimal pegawai home service?', 'Rekomendasi toko cuci terbaik'],
    };
  }

  // 8. GPS Tracking, Privasi, Chat, Pegawai, Pembayaran
  if (/(gps|lacak|tracking|posisi|privasi|chat|nomor hp|telepon)/.test(q)) {
    return {
      reply:
        'Keamanan & privasi di CarWashHub:\n\n• Live GPS Pegawai: Hanya aktif saat status "Menuju Lokasi" atau "Sedang Dicuci" lengkap dengan estimasi jarak & waktu tiba di peta, lalu otomatis nonaktif begitu selesai.\n• Ruang Chat Pesanan: Komunikasi teks & foto dengan toko dan pegawai dilakukan langsung di dalam platform tanpa membagikan nomor HP pribadi. Setelah selesai, chat menjadi arsip bukti bila terjadi komplain.',
      actions: [{ label: 'Pelajari Standar Layanan', to: '/layanan' }],
      suggestions: ['Kenapa minimal 2 pegawai?', 'Bagaimana alur pemesanan?'],
    };
  }

  if (/(pegawai|karyawan|2 orang|dua orang|minimal)/.test(q)) {
    const minEmp = ctx.settings.min_home_service_employees || '2';
    return {
      reply: `Setiap pesanan Home Service di CarWashHub wajib ditugaskan kepada minimal ${minEmp} orang pegawai oleh pemilik toko. Tujuannya agar pencucian selesai cepat dalam slot 2 jam, busa sampo tidak sempat mengering di cat, dan keamanan kerja di lokasi pelanggan lebih terjamin.`,
      actions: [{ label: 'Baca Alasannya di Blog', to: '/blog/kenapa-home-service-butuh-minimal-2-pegawai' }],
      suggestions: ['Berapa harga cuci mobil & motor?', 'Aturan reschedule jika hujan'],
    };
  }

  if (/(bayar|pembayaran|qris|ewallet|e-wallet|transfer|bank|midtrans|xendit|24 jam|konfirmasi)/.test(q)) {
    const autoHours = ctx.settings.auto_confirm_hours || '24';
    return {
      reply: `Pembayaran dilakukan secara online via QRIS, E-Wallet, atau Transfer Bank. Dana Anda aman ditahan platform selama pengerjaan. Setelah pegawai mengunggah foto sebelum & sesudah cuci dan menyelesaikan tugas, Anda dapat menekan "Konfirmasi Selesai" (atau otomatis terkonfirmasi setelah ${autoHours} jam) sebelum saldo diteruskan ke dompet toko.`,
      actions: [{ label: 'Cari Toko Terdekat', to: '/' }],
      suggestions: ['Aturan refund jika batal', 'Apakah bisa cuci tanpa sumber air?'],
    };
  }

  // 9. Pencarian dinamis di Basis Pengetahuan FAQ (hasil CRUD Admin!)
  let bestFaq = null;
  let bestFaqScore = 0;
  for (const faq of ctx.faqs) {
    const haystack = normalizeTokens(`${faq.category} ${faq.question} ${faq.answer}`);
    const set = new Set(haystack);
    let score = 0;
    for (const t of tokens) {
      if (set.has(t)) score += 2;
      else if (haystack.some((h) => h.includes(t) && t.length >= 4)) score += 1;
    }
    if (score > bestFaqScore) {
      bestFaqScore = score;
      bestFaq = faq;
    }
  }

  if (bestFaq && bestFaqScore >= 3) {
    return {
      reply: `${bestFaq.answer}`,
      actions: [
        { label: 'Lihat Layanan', to: '/layanan' },
        { label: 'Cari Toko', to: '/' },
      ],
      suggestions: defaultSuggestions,
    };
  }

  // 10. Pencarian dinamis di Artikel Blog (hasil CRUD Admin!)
  let bestBlog = null;
  let bestBlogScore = 0;
  for (const b of ctx.blogs) {
    const haystack = normalizeTokens(`${b.category} ${b.title} ${b.excerpt}`);
    const set = new Set(haystack);
    let score = 0;
    for (const t of tokens) {
      if (set.has(t)) score += 2;
    }
    if (score > bestBlogScore) {
      bestBlogScore = score;
      bestBlog = b;
    }
  }

  if (bestBlog && bestBlogScore >= 3) {
    return {
      reply: `Kami punya artikel yang membahas topik tersebut:\n\n"${bestBlog.title}"\n${bestBlog.excerpt}`,
      actions: [
        { label: 'Baca Artikel Lengkap', to: `/blog/${bestBlog.slug}` },
        { label: 'Semua Blog', to: '/blog' },
      ],
      suggestions: defaultSuggestions,
    };
  }

  // Fallback ramah & terarah
  return {
    reply:
      'Saya siap membantu seputar layanan CarWashHub! Anda bisa menanyakan:\n• Harga paket cuci mobil/motor & estimasi ongkir\n• Rekomendasi toko terdekat & paket Eco Waterless\n• Aturan jadwal ulang hujan gratis, refund, & garansi 24 jam\n• Pelacakan GPS pegawai, ruang chat pesanan, atau cara gabung jadi mitra toko.',
    actions: [
      { label: 'Cari Toko Terdekat', to: '/' },
      { label: 'Layanan & Kalkulator', to: '/layanan' },
      { label: 'Baca Blog Tips', to: '/blog' },
    ],
    suggestions: defaultSuggestions,
  };
}

// POST /api/ai-chat
router.post('/', async (req, res) => {
  const { message, history = [] } = req.body || {};
  const text = String(message || '').trim();
  if (!text) {
    return res.status(400).json({ message: 'Pesan tidak boleh kosong' });
  }

  try {
    const user = getOptionalUser(req);
    const ctx = await fetchLiveContext(user);

    // 1. Coba Gemini API jika GEMINI_API_KEY diatur di .env
    const geminiReply = await callGemini(text, history, ctx, user);
    if (geminiReply) {
      const localAux = buildSmartLocalReply(text, ctx, user);
      return res.json({
        reply: geminiReply,
        actions: localAux.actions,
        suggestions: localAux.suggestions,
        mode: 'gemini',
      });
    }

    // 2. Mesin AI Lokal terhubung live PostgreSQL
    const result = buildSmartLocalReply(text, ctx, user);
    return res.json({
      ...result,
      mode: 'smart-db',
    });
  } catch (err) {
    console.error('AI Chat error:', err);
    return res.status(500).json({
      reply: 'Maaf, asisten sedang mengalami gangguan koneksi ke server. Silakan coba sesaat lagi.',
      actions: [{ label: 'Kembali ke Beranda', to: '/' }],
      suggestions: ['Berapa harga cuci mobil & motor?', 'Aturan reschedule jika hujan'],
    });
  }
});

export default router;
