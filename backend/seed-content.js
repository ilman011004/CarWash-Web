import 'dotenv/config';
import { pool } from './db.js';

const INITIAL_SERVICES = [
  {
    slug: 'cuci-salju-vakum',
    name: 'Cuci Salju & Vakum Interior',
    tag: 'Favorit Harian',
    is_waterless: false,
    car_price: 65000,
    moto_price: 30000,
    duration: '45 – 60 menit',
    summary:
      'Pembersihan eksterior busa salju pH-neutral, semir ban, dan vakum karpet serta jok interior.',
    includes: [
      'Cuci bodi snow foam pH netral',
      'Pembersihan velg & semir ban',
      'Vakum jok, karpet, dan bagasi',
      'Lap kaca bening & parfum kabin',
    ],
    sort_order: 1,
  },
  {
    slug: 'eco-waterless-express',
    name: 'Eco Waterless Express',
    tag: 'Tanpa Selang Air',
    is_waterless: true,
    car_price: 80000,
    moto_price: 40000,
    duration: '40 – 50 menit',
    summary:
      'Formula nano-polimer ramah lingkungan tanpa membasahi lantai. Ideal untuk parkiran apartemen & perkantoran.',
    includes: [
      'Cairan nano-polimer anti-baret',
      'Tanpa genangan & hemat hingga 150L air',
      'Efek kilap instan (quick wax finish)',
      'Pembersihan interior ringan & dasbor',
    ],
    sort_order: 2,
  },
  {
    slug: 'deep-cleaning-jamur-kaca',
    name: 'Deep Cleaning & Jamur Kaca',
    tag: 'Perawatan Berkala',
    is_waterless: false,
    car_price: 135000,
    moto_price: 65000,
    duration: '75 – 90 menit',
    summary:
      'Pembersihan menyeluruh sela pintu, kerak emblem, penghilangan jamur kaca, serta pembersihan ruang mesin ringan.',
    includes: [
      'Semua layanan Cuci Salju & Vakum',
      'Penghilang jamur kaca depan & samping',
      'Pembersihan kerak sela pintu & velg dalam',
      'Dressing trim plastik & dasbor UV-protect',
    ],
    sort_order: 3,
  },
  {
    slug: 'premium-detailing-ceramic',
    name: 'Premium Detailing & Ceramic Sealant',
    tag: 'Kilap Maksimal',
    is_waterless: false,
    car_price: 185000,
    moto_price: 85000,
    duration: '90 – 120 menit',
    summary:
      'Perlindungan cat dengan lapisan hydrophobic ceramic sealant agar air hujan & kotoran tidak mudah menempel.',
    includes: [
      'Cuci detail multi-tahap + dekontaminasi bodi',
      'Aplikasi sealant hydrophobic efek daun talas',
      'Interior sanitizing & perawatan jok kulit',
      'Poles kaca & semir ban tahan lama',
    ],
    sort_order: 4,
  },
];

const INITIAL_BLOGS = [
  {
    slug: 'cara-kerja-cuci-mobil-waterless-aman-untuk-cat',
    title: 'Benarkah Cuci Mobil Waterless Aman untuk Cat? Ini Fakta dan Cara Kerjanya',
    category: 'Tips Waterless',
    author: 'Raka Pratama',
    author_role: 'Spesialis Detailing CarWashHub',
    read_time: '5 menit baca',
    image_url:
      'https://images.unsplash.com/photo-1601362840469-51e4d8d58785?auto=format&fit=crop&w=1000&q=80',
    excerpt:
      'Banyak pemilik mobil di apartemen ragu mencoba cuci waterless karena takut bodi baret halus. Kenali teknologi polimer pelumas yang membuatnya aman sekaligus hemat ratusan liter air.',
    is_featured: true,
    body: `Bagi penghuni apartemen atau pekerja kantoran yang memarkir kendaraan di basement, mencuci mobil dengan selang air bertekanan tinggi hampir mustahil dilakukan. Di sinilah metode Eco Waterless Wash hadir sebagai solusi cerdas tanpa membuat area parkir basah dan becek.

## Bagaimana Cairan Waterless Melindungi Cat?

Berbeda dengan air biasa yang hanya membilas permukaan, cairan waterless mengandung surfaktan pelumas tinggi dan polimer khusus (encapsulating polymers). Saat disemprotkan ke panel bodi, partikel debu dan kotoran langsung diikat dan diangkat sedikit dari permukaan pernis (clear coat) sehingga kain microfiber bisa menyekanya dalam satu arah tanpa menimbulkan swirl mark.

## Kapan Sebaiknya Memilih Paket Waterless?

- Mobil berdebu tipis hingga sedang akibat pemakaian harian di dalam kota.
- Lokasi parkir tidak memiliki keran air atau saluran pembuangan (apartemen, ruko, kantor).
- Ingin efek kilap cepat karena cairan waterless umumnya sudah mengandung lapisan wax ringan.

## Kapan Harus Tetap Pakai Cuci Air Konvensional?

Jika kendaraan baru saja melewati jalanan berlumpur tebal, tanah liat, atau pasir pantai yang menempel keras di bodi bawah, metode semprot air bertekanan tetap wajib dipilih agar partikel kasar rontok lebih dulu. Di CarWashHub, Anda cukup menandai opsi "Ada sumber air" atau "Tidak ada sumber air" saat checkout agar tim mitra membawa perlengkapan yang tepat.`,
  },
  {
    slug: 'tips-merawat-cat-mobil-saat-musim-hujan',
    title: '5 Kebiasaan Wajib Agar Cat Mobil Tidak Berjamur dan Kusam di Musim Hujan',
    category: 'Musim Hujan',
    author: 'Nadia Kusuma',
    author_role: 'Editor Otomotif',
    read_time: '4 menit baca',
    image_url:
      'https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?auto=format&fit=crop&w=1000&q=80',
    excerpt:
      'Air hujan yang dibiarkan mengering di bawah terik matahari adalah penyebab utama water spot dan jamur kaca membandel. Simak langkah praktis mencegahnya.',
    is_featured: false,
    body: `Musim hujan sering membuat pemilik kendaraan malas mencuci mobil karena berpikir nanti juga kotor lagi. Padahal, air hujan perkotaan mengandung tingkat keasaman (pH rendah) dan partikel polutan yang dapat mengikis lapisan pelindung cat jika dibiarkan mengering berhari-hari.

## 1. Jangan Biarkan Air Hujan Mengering Sendiri

Begitu sampai di rumah setelah menerobos hujan, bilas cepat dengan air bersih atau segera jadwalkan cuci home service keesokan paginya sebelum mobil terjemur panas matahari. Panas akan mengunci mineral air ke dalam pori cat menjadi bercak putih (water spot).

## 2. Gunakan Lapisan Wax atau Ceramic Sealant

Efek hydrophobic (daun talas) dari sealant membuat air hujan langsung meluncur jatuh dari kaca dan bodi. Selain menjaga kejernihan pandangan saat berkendara malam hari, kotoran jalanan juga jauh lebih mudah dibersihkan.

## Hujan Turun Tepat Sebelum Jadwal Cuci Anda?

- Di CarWashHub, semua pesanan Home Service mendapatkan fasilitas Reschedule Gratis jika cuaca hujan.
- Cukup buka halaman Pelacakan Pesanan dan klik tombol "Jadwal Ulang Gratis (Cuaca Hujan)" tanpa potongan biaya apa pun.`,
  },
  {
    slug: 'panduan-cuci-motor-matic-dan-sport-agar-awet',
    title: 'Panduan Mencuci Motor Matic & Sport: Bagian Sensitif yang Wajib Diperhatikan',
    category: 'Perawatan Motor',
    author: 'Dimas Saputra',
    author_role: 'Lead Trainer Mitra CarWashHub',
    read_time: '6 menit baca',
    image_url:
      'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1000&q=80',
    excerpt:
      'Menyemprot motor dengan tekanan air terlalu kencang di area kelistrikan dan radiator bisa berakibat fatal. Ketahui SOP cuci motor yang aman dan benar.',
    is_featured: false,
    body: `Sepeda motor memiliki banyak komponen mekanis dan kelistrikan yang terbuka dibandingkan mobil. Karena itu, teknik penyemprotan air, pemilihan sampo, hingga proses pengeringan membutuhkan ketelitian ekstra.

## 4 Titik Rawan pada Sepeda Motor

- Kisi-kisi radiator: tekanan air tinggi dapat membengkokkan sirip aluminium pendingin.
- Panel instrumen / speedometer digital & sakelar stang: berisiko menyebabkan embun atau korsleting.
- Lubang knalpot & filter udara: selalu tutup atau arahkan semprotan menjauhi saluran masuk.
- Bantalan laher roda & rantai: gunakan degreaser khusus lalu lumasi ulang setelah kering.

## Pisahkan Kain untuk Bodi dan Bagian Bawah

Pasir halus di area kolong spakbor dan standar samping bisa menggores bodi glossy atau doff jika menggunakan spons yang sama. Semua mitra terverifikasi CarWashHub menerapkan sistem kode warna kain microfiber terpisah antara bodi atas, velg, dan area mesin.`,
  },
  {
    slug: 'bedanya-cuci-standar-deep-cleaning-dan-detailing',
    title: 'Kenali Perbedaan Cuci Standar, Deep Cleaning, dan Detailing Sebelum Memesan',
    category: 'Detailing',
    author: 'Raka Pratama',
    author_role: 'Spesialis Detailing CarWashHub',
    read_time: '5 menit baca',
    image_url:
      'https://images.unsplash.com/photo-1507136566006-cfc505b114fc?auto=format&fit=crop&w=1000&q=80',
    excerpt:
      'Masih bingung memilih paket cuci yang pas untuk kondisi kendaraan Anda saat ini? Simak perbandingan lengkap durasi, proses, dan hasil akhirnya.',
    is_featured: false,
    body: `Setiap kendaraan memiliki kebutuhan perawatan yang berbeda tergantung intensitas pemakaian dan tempat parkir sehari-hari. Memilih paket yang tepat membuat biaya perawatan lebih efisien dan cat kendaraan awet seperti baru.

## Cuci Standar Salju (Rutin 1–2 Minggu Sekali)

Fokus utamanya adalah mengangkat debu jalanan harian, lumpur ringan, serta membersihkan debu kabin dengan vakum. Durasi pengerjaan sekitar 45–60 menit dan paling ekonomis untuk perawatan mingguan.

## Deep Cleaning (Setiap 1–2 Bulan Sekali)

Menyasar kotoran tersembunyi yang tidak tersentuh cuci biasa: kerak hitam di engsel pintu, sela emblem, jamur kaca, hingga pembersihan trim dan velg bagian dalam menggunakan kuas detailing lembut.

## Detailing & Ceramic Sealant (Setiap 3–6 Bulan Sekali)

Memberikan proteksi tambahan jangka menengah untuk warna cat, melindungi dasbor dari retak akibat sinar UV, serta menjaga kabin tetap higienis dan bebas bau apek.`,
  },
  {
    slug: 'kenapa-home-service-butuh-minimal-2-pegawai',
    title: 'Kenapa Layanan Home Service CarWashHub Mewajibkan Minimal 2 Pegawai?',
    category: 'Perawatan Mobil',
    author: 'Tim Operasional CarWashHub',
    author_role: 'Quality & Safety Standard',
    read_time: '3 menit baca',
    image_url:
      'https://images.unsplash.com/photo-1552930294-6b595f4c2974?auto=format&fit=crop&w=1000&q=80',
    excerpt:
      'Bukan sekadar lebih cepat selesai, standar penugasan minimal 2 pegawai di setiap pesanan home service dirancang untuk kualitas hasil dan rasa aman pelanggan.',
    is_featured: false,
    body: `Saat memesan layanan panggilan ke rumah, kecepatan dan rasa aman adalah dua hal utama yang diharapkan pelanggan. Di CarWashHub, sistem secara otomatis mewajibkan pemilik toko menugaskan minimal 2 pegawai untuk setiap pesanan Home Service.

## Manfaat Sistem Tim 2 Pegawai

- Waktu pengerjaan jauh lebih efisien — satu pegawai fokus eksterior, satu lagi menangani pengeringan & interior vakum.
- Mencegah air sabun mengering di satu sisi bodi sebelum sempat dibilas (penyebab utama bercak jamur).
- Transparansi & keamanan lebih terjaga karena nama dan foto kedua pegawai tertera jelas di halaman pelacakan pesanan Anda.

Selain itu, pelanggan dapat memantau langsung kedatangan tim lewat peta GPS real-time dan melihat foto kondisi sebelum serta sesudah pencucian sebelum menekan tombol Konfirmasi Selesai.`,
  },
  {
    slug: 'tips-menjaga-interior-mobil-tetap-wangi-dan-higienis',
    title: '7 Trik Sederhana Menjaga Kabin Mobil Bebas Bau Apek dan Debu Alergen',
    category: 'Perawatan Mobil',
    author: 'Nadia Kusuma',
    author_role: 'Editor Otomotif',
    read_time: '4 menit baca',
    image_url:
      'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1000&q=80',
    excerpt:
      'Kabin yang lembap bisa memicu pertumbuhan jamur dan bakteri di filter AC maupun karpet dasar. Terapkan kebiasaan simpel berikut agar berkendara makin nyaman.',
    is_featured: false,
    body: `Rata-rata pengendara menghabiskan 1 hingga 3 jam setiap hari di dalam kabin mobil. Namun sering kali kita hanya memperhatikan kilap bagian luar, sementara karpet dan sela jok menyimpan debu halus serta kelembapan.

## Rutinitas Kabin Bersih

- Vakum karpet dan celah rel kursi minimal 2 minggu sekali.
- Hindari meninggalkan handuk basah, payung lembap, atau sisa makanan di dalam mobil semalaman.
- Gunakan parfum kabin berbahan dasar natural atau penyerap bau arang aktif alih-alih gel beralkohol pekat.
- Lakukan pembersihan dasbor dan jok secara rutin dengan cairan interior cleaner non-silikon agar tidak licin.`,
  },
];

const INITIAL_FAQS = [
  {
    category: 'Pemesanan & Pembayaran',
    question: 'Bagaimana cara memesan cuci kendaraan di CarWashHub?',
    answer:
      'Daftar akun pelanggan, tambahkan data kendaraan dan titik alamat di peta pada menu Profil, lalu pilih toko terdekat di Beranda. Pilih paket cuci, metode layanan (Home Service, Jemput-Antar, atau Antar Sendiri), tanggal serta slot 2 jam, kemudian selesaikan pembayaran online via QRIS, e-wallet, atau transfer bank.',
    sort_order: 1,
  },
  {
    category: 'Pemesanan & Pembayaran',
    question: 'Kapan dana pembayaran saya diteruskan ke toko?',
    answer:
      'Dana Anda aman ditahan oleh platform selama pengerjaan berlangsung. Setelah pegawai mengunggah foto hasil sesudah cuci dan menyelesaikan pekerjaan, Anda bisa menekan "Konfirmasi Selesai" (atau otomatis terkonfirmasi setelah 24 jam jika tidak ada komplain), barulah saldo masuk ke dompet toko.',
    sort_order: 2,
  },
  {
    category: 'Home Service & Air',
    question: 'Bagaimana jika di rumah/apartemen saya tidak ada keran air?',
    answer:
      'Saat checkout Home Service, cukup pilih "Tidak Ada" pada kolom ketersediaan sumber air, dan pilih paket Eco Waterless atau toko yang membawa tangki air mandiri. Pegawai akan menerima informasi sumber air tersebut secara otomatis sebelum berangkat.',
    sort_order: 3,
  },
  {
    category: 'Home Service & Air',
    question: 'Kenapa Home Service selalu didatangi minimal 2 pegawai?',
    answer:
      'Aturan bisnis CarWashHub mewajibkan minimal 2 pegawai per pesanan Home Service agar durasi cuci lebih cepat (sesuai slot 2 jam), busa sampo tidak sempat mengering di bodi, serta menjamin standar keselamatan kerja di lokasi pelanggan.',
    sort_order: 4,
  },
  {
    category: 'Hujan, Batal & Refund',
    question: 'Bagaimana jika tiba-tiba hujan saat jadwal Home Service?',
    answer:
      'Tenang! CarWashHub menyediakan fitur Jadwal Ulang (Reschedule) Gratis jika terjadi hujan. Anda cukup memilih tanggal atau slot 2 jam baru melalui halaman Pelacakan Pesanan tanpa dikenakan biaya tambahan.',
    sort_order: 5,
  },
  {
    category: 'Hujan, Batal & Refund',
    question: 'Apakah saya mendapat refund penuh jika membatalkan pesanan?',
    answer:
      'Ya, pembatalan yang dilakukan sebelum toko menugaskan pegawai mendapatkan pengembalian dana penuh (100% refund). Selain itu, jika toko tidak merespons pesanan dalam batas waktu konfirmasi, sistem akan otomatis membatalkan pesanan dan mengembalikan dana Anda.',
    sort_order: 6,
  },
  {
    category: 'Privasi GPS & Chat',
    question: 'Apakah lokasi GPS pegawai terus terlacak setelah cuci selesai?',
    answer:
      'Tidak. Demi privasi pegawai, pelacakan GPS di peta hanya aktif saat status pesanan "Menuju Lokasi" atau "Sedang Dicuci", dan otomatis dimatikan begitu pekerjaan selesai.',
    sort_order: 7,
  },
  {
    category: 'Privasi GPS & Chat',
    question: 'Kenapa komunikasi dilakukan lewat ruang chat platform?',
    answer:
      'Setiap pesanan memiliki satu ruang chat khusus antara pelanggan, pemilik toko, dan pegawai yang ditugaskan. Anda bisa mengirim teks dan foto tanpa perlu membagikan nomor HP pribadi. Setelah pesanan selesai, chat otomatis menjadi arsip sebagai bukti bila terjadi komplain.',
    sort_order: 8,
  },
  {
    category: 'Mitra Toko',
    question: 'Berapa komisi platform untuk pemilik toko mitra?',
    answer:
      'Komisi default platform hanya 10% dari harga paket cuci saja. Ongkos datang atau jemput-antar (per km) 100% menjadi hak milik toko tanpa potongan komisi.',
    sort_order: 9,
  },
  {
    category: 'Mitra Toko',
    question: 'Bagaimana cara mendaftarkan usaha car wash saya menjadi mitra?',
    answer:
      'Klik menu "Jadi Mitra" atau daftar akun dengan memilih peran Pemilik Toko. Setelah masuk ke Dashboard Toko, ikuti panduan pendaftaran toko lalu tunggu verifikasi dari tim Admin.',
    sort_order: 10,
  },
];

async function seedContent() {
  console.log('🌱 Mengisi data awal Layanan, Blog, dan FAQ...');
  try {
    for (const s of INITIAL_SERVICES) {
      await pool.query(
        `INSERT INTO service_categories
          (slug, name, tag, is_waterless, car_price, moto_price, duration, summary, includes, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10)
         ON CONFLICT (slug) DO NOTHING`,
        [
          s.slug,
          s.name,
          s.tag,
          s.is_waterless,
          s.car_price,
          s.moto_price,
          s.duration,
          s.summary,
          JSON.stringify(s.includes),
          s.sort_order,
        ]
      );
    }

    for (const b of INITIAL_BLOGS) {
      await pool.query(
        `INSERT INTO blog_posts
          (slug, title, category, author, author_role, read_time, image_url, excerpt, body, is_featured, is_published)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, true)
         ON CONFLICT (slug) DO NOTHING`,
        [
          b.slug,
          b.title,
          b.category,
          b.author,
          b.author_role,
          b.read_time,
          b.image_url,
          b.excerpt,
          b.body,
          b.is_featured,
        ]
      );
    }

    const { rows: faqCount } = await pool.query('SELECT COUNT(*)::int AS total FROM faqs');
    if (faqCount[0].total === 0) {
      for (const f of INITIAL_FAQS) {
        await pool.query(
          `INSERT INTO faqs (category, question, answer, sort_order)
           VALUES ($1, $2, $3, $4)`,
          [f.category, f.question, f.answer, f.sort_order]
        );
      }
    }

    console.log('✅ Data awal konten website siap di database!');
  } catch (err) {
    console.error('❌ Gagal seed konten:', err);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

seedContent();
