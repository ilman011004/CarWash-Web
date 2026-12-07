// Data konten publik untuk CarWashHub (Layanan, Blog, Testimoni, FAQ, Statistik)

export const SERVICE_METHODS = [
  {
    id: 'home_service',
    name: 'Home Service',
    badge: 'Paling Diminati',
    tagline: 'Teknisi datang langsung ke garasi rumah, apartemen, atau parkiran kantor Anda.',
    description:
      'Tidak perlu macet atau antre di tempat cuci. Minimal 2 pegawai terlatih datang membawa peralatan lengkap, sampo pH netral, lap microfiber, hingga opsi tangki air atau waterless bila tidak ada keran air.',
    highlights: [
      'Wajib minimal 2 pegawai per pesanan agar cepat & aman',
      'Pilihan "Ada sumber air / Tanpa air (Waterless)" saat checkout',
      'Pelacakan posisi GPS pegawai secara real-time di peta',
      'Foto bukti kondisi sebelum & sesudah cuci',
    ],
    feeInfo: 'Ongkos datang dihitung per km (100% untuk toko)',
    duration: '45 – 90 menit',
    accent: 'from-blue-600 to-indigo-600',
    pillBg: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  {
    id: 'pickup_delivery',
    name: 'Jemput-Antar',
    badge: 'Praktis & Hemat Waktu',
    tagline: 'Kendaraan dijemput ke workshop mitra, dicuci menyeluruh, lalu diantar kembali.',
    description:
      'Cocok untuk layanan deep cleaning, poles jamur kaca, atau cuci kolong hidrolik yang membutuhkan fasilitas lengkap di workshop. Kondisi kendaraan didokumentasikan sebelum dijemput dan setelah selesai.',
    highlights: [
      'Serah terima aman dengan foto kondisi awal & akhir',
      'Live tracking saat pegawai menjemput & mengantar balik',
      'Akses fasilitas hidrolik & vakum industri di workshop',
      'Komunikasi langsung via ruang chat pesanan',
    ],
    feeInfo: 'Ongkos jemput-antar sesuai jarak radius toko',
    duration: '60 – 120 menit',
    accent: 'from-purple-600 to-indigo-600',
    pillBg: 'bg-purple-50 text-purple-700 border-purple-200',
  },
  {
    id: 'self_service',
    name: 'Antar Sendiri',
    badge: 'Bebas Ongkir',
    tagline: 'Pesan slot waktu 2 jam secara online, datang ke toko tanpa perlu menunggu lama.',
    description:
      'Amankan antrean Anda dari rumah sebelum berangkat. Begitu tiba di lokasi mitra sesuai slot yang dipesan, kendaraan langsung ditangani tim tanpa harus menunggu giliran berjam-jam.',
    highlights: [
      'Bebas biaya ongkos kirim (Rp 0 ongkir)',
      'Kepastian slot waktu 2 jam tanpa antre panjang',
      'Pembayaran non-tunai praktis (QRIS, E-Wallet, VA)',
      'Tetap mendapat dokumentasi & garansi layanan platform',
    ],
    feeInfo: 'Rp 0 ongkos kirim — bayar harga paket saja',
    duration: '35 – 75 menit',
    accent: 'from-emerald-600 to-teal-600',
    pillBg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
];

export const SERVICE_PACKAGES_GUIDE = [
  {
    id: 'snow-wash',
    name: 'Cuci Salju & Vakum Interior',
    tag: 'Favorit Harian',
    isWaterless: false,
    carPrice: 65000,
    motoPrice: 30000,
    duration: '45 – 60 menit',
    summary: 'Pembersihan eksterior busa salju pH-neutral, semir ban, dan vakum karpet serta jok interior.',
    includes: ['Cuci bodi snow foam pH netral', 'Pembersihan velg & semir ban', 'Vakum jok, karpet, dan bagasi', 'Lap kaca bening & parfum kabin'],
  },
  {
    id: 'waterless-eco',
    name: 'Eco Waterless Express',
    tag: 'Tanpa Selang Air',
    isWaterless: true,
    carPrice: 80000,
    motoPrice: 40000,
    duration: '40 – 50 menit',
    summary: 'Formula nano-polimer ramah lingkungan tanpa membasahi lantai. Ideal untuk parkiran apartemen & perkantoran.',
    includes: ['Cairan nano-polimer anti-baret', 'Tanpa genangan & hemat hingga 150L air', 'Efek kilap instan (quick wax finish)', 'Pembersihan interior ringan & dasbor'],
  },
  {
    id: 'deep-clean',
    name: 'Deep Cleaning & Jamur Kaca',
    tag: 'Perawatan Berkala',
    isWaterless: false,
    carPrice: 135000,
    motoPrice: 65000,
    duration: '75 – 90 menit',
    summary: 'Pembersihan menyeluruh sela pintu, kerak emblem, penghilangan jamur kaca, serta pembersihan ruang mesin ringan.',
    includes: ['Semua layanan Cuci Salju & Vakum', 'Penghilang jamur kaca depan & samping', 'Pembersihan kerak sela pintu & velg dalam', 'Dressing trim plastik & dasbor UV-protect'],
  },
  {
    id: 'ceramic-shield',
    name: 'Premium Detailing & Ceramic Sealant',
    tag: 'Kilap Maksimal',
    isWaterless: false,
    carPrice: 185000,
    motoPrice: 85000,
    duration: '90 – 120 menit',
    summary: 'Perlindungan cat dengan lapisan hydrophobic ceramic sealant agar air hujan & kotoran tidak mudah menempel.',
    includes: ['Cuci detail multi-tahap + dekotaminasi bodi', 'Aplikasi sealant hydrophobic efek daun talas', 'Interior sanitizing & perawatan jok kulit', 'Poles kaca & semir ban tahan lama'],
  },
];

export const BLOG_CATEGORIES = [
  'Semua',
  'Perawatan Mobil',
  'Perawatan Motor',
  'Tips Waterless',
  'Musim Hujan',
  'Detailing',
];

export const BLOG_POSTS = [
  {
    slug: 'cara-kerja-cuci-mobil-waterless-aman-untuk-cat',
    title: 'Benarkah Cuci Mobil Waterless Aman untuk Cat? Ini Fakta dan Cara Kerjanya',
    category: 'Tips Waterless',
    author: 'Raka Pratama',
    authorRole: 'Spesialis Detailing CarWashHub',
    date: '2 Desember 2026',
    readTime: '5 menit baca',
    image: 'https://images.unsplash.com/photo-1601362840469-51e4d8d58785?auto=format&fit=crop&w=1000&q=80',
    excerpt:
      'Banyak pemilik mobil di apartemen ragu mencoba cuci waterless karena takut bodi baret halus. Kenali teknologi polimer pelumas yang membuatnya aman sekaligus hemat ratusan liter air.',
    featured: true,
    content: [
      {
        type: 'p',
        text: 'Bagi penghuni apartemen atau pekerja kantoran yang memarkir kendaraan di basement, mencuci mobil dengan selang air bertekanan tinggi hampir mustahil dilakukan. Di sinilah metode Eco Waterless Wash hadir sebagai solusi cerdas tanpa membuat area parkir basah dan becek.',
      },
      {
        type: 'h2',
        text: 'Bagaimana Cairan Waterless Melindungi Cat?',
      },
      {
        type: 'p',
        text: 'Berbeda dengan air biasa yang hanya membilas permukaan, cairan waterless mengandung surfaktan pelumas tinggi dan polimer khusus (encapsulating polymers). Saat disemprotkan ke panel bodi, partikel debu dan kotoran langsung diikat dan diangkat sedikit dari permukaan pernis (clear coat) sehingga kain microfiber bisa menyekanya dalam satu arah tanpa menimbulkan swirl mark.',
      },
      {
        type: 'tip',
        title: 'Kapan Sebaiknya Memilih Paket Waterless?',
        items: [
          'Mobil berdebu tipis hingga sedang akibat pemakaian harian di dalam kota.',
          'Lokasi parkir tidak memiliki keran air atau saluran pembuangan (apartemen, ruko, kantor).',
          'Ingin efek kilap cepat karena cairan waterless umumnya sudah mengandung lapisan wax ringan.',
        ],
      },
      {
        type: 'h2',
        text: 'Kapan Harus Tetap Pakai Cuci Air Konvensional?',
      },
      {
        type: 'p',
        text: 'Jika kendaraan baru saja melewati jalanan berlumpur tebal, tanah liat, atau pasir pantai yang menempel keras di bodi bawah, metode semprot air bertekanan tetap wajib dipilih agar partikel kasar rontok lebih dulu. Di CarWashHub, Anda cukup menandai opsi "Ada sumber air" atau "Tidak ada sumber air" saat checkout agar tim mitra membawa perlengkapan yang tepat.',
      },
    ],
  },
  {
    slug: 'tips-merawat-cat-mobil-saat-musim-hujan',
    title: '5 Kebiasaan Wajib Agar Cat Mobil Tidak Berjamur dan Kusam di Musim Hujan',
    category: 'Musim Hujan',
    author: 'Nadia Kusuma',
    authorRole: 'Editor Otomotif',
    date: '28 November 2026',
    readTime: '4 menit baca',
    image: 'https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?auto=format&fit=crop&w=1000&q=80',
    excerpt:
      'Air hujan yang dibiarkan mengering di bawah terik matahari adalah penyebab utama water spot dan jamur kaca membandel. Simak langkah praktis mencegahnya.',
    featured: false,
    content: [
      {
        type: 'p',
        text: 'Musim hujan sering membuat pemilik kendaraan malas mencuci mobil karena berpikir "nanti juga kotor lagi". Padahal, air hujan perkotaan mengandung tingkat keasaman (pH rendah) dan partikel polutan yang dapat mengikis lapisan pelindung cat jika dibiarkan mengering berhari-hari.',
      },
      {
        type: 'h2',
        text: '1. Jangan Biarkan Air Hujan Mengering Sendiri',
      },
      {
        type: 'p',
        text: 'Begitu sampai di rumah setelah menerobos hujan, bilas cepat dengan air bersih atau segera jadwalkan cuci home service keesokan paginya sebelum mobil terjemur panas matahari. Panas akan mengunci mineral air ke dalam pori cat menjadi bercak putih (water spot).',
      },
      {
        type: 'h2',
        text: '2. Gunakan Lapisan Wax atau Ceramic Sealant',
      },
      {
        type: 'p',
        text: 'Efek hydrophobic (daun talas) dari sealant membuat air hujan langsung meluncur jatuh dari kaca dan bodi. Selain menjaga kejernihan pandangan saat berkendara malam hari, kotoran jalanan juga jauh lebih mudah dibersihkan.',
      },
      {
        type: 'tip',
        title: 'Hujan Turun Tepat Sebelum Jadwal Cuci Anda?',
        items: [
          'Di CarWashHub, semua pesanan Home Service mendapatkan fasilitas Reschedule Gratis jika cuaca hujan.',
          'Cukup buka halaman Pelacakan Pesanan dan klik tombol "Jadwal Ulang Gratis (Cuaca Hujan)" tanpa potongan biaya apa pun.',
        ],
      },
    ],
  },
  {
    slug: 'panduan-cuci-motor-matic-dan-sport-agar-awet',
    title: 'Panduan Mencuci Motor Matic & Sport: Bagian Sensitif yang Wajib Diperhatikan',
    category: 'Perawatan Motor',
    author: 'Dimas Saputra',
    authorRole: 'Lead Trainer Mitra CarWashHub',
    date: '21 November 2026',
    readTime: '6 menit baca',
    image: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1000&q=80',
    excerpt:
      'Menyemprot motor dengan tekanan air terlalu kencang di area kelistrikan dan radiator bisa berakibat fatal. Ketahui SOP cuci motor yang aman dan benar.',
    featured: false,
    content: [
      {
        type: 'p',
        text: 'Sepeda motor memiliki banyak komponen mekanis dan kelistrikan yang terbuka dibandingkan mobil. Karena itu, teknik penyemprotan air, pemilihan sampo, hingga proses pengeringan membutuhkan ketelitian ekstra.',
      },
      {
        type: 'h2',
        text: 'Hindari Semprotan Tekanan Tinggi di Area Ini',
      },
      {
        type: 'tip',
        title: '4 Titik Rawan pada Sepeda Motor',
        items: [
          'Kisi-kisi radiator: tekanan air tinggi dapat membengkokkan sirip aluminium pendingin.',
          'Panel instrumen / speedometer digital & sakelar stang: berisiko menyebabkan embun atau korsleting.',
          'Lubang knalpot & filter udara: selalu tutup atau arahkan semprotan menjauhi saluran masuk.',
          'Bantalan laher roda & rantai: gunakan degreaser khusus lalu lumasi ulang setelah kering.',
        ],
      },
      {
        type: 'h2',
        text: 'Pisahkan Kain untuk Bodi dan Bagian Bawah',
      },
      {
        type: 'p',
        text: 'Pasir halus di area kolong spakbor dan standar samping bisa menggores bodi glossy atau doff jika menggunakan spons yang sama. Semua mitra terverifikasi CarWashHub menerapkan sistem kode warna kain microfiber terpisah antara bodi atas, velg, dan area mesin.',
      },
    ],
  },
  {
    slug: 'bedanya-cuci-standar-deep-cleaning-dan-detailing',
    title: 'Kenali Perbedaan Cuci Standar, Deep Cleaning, dan Detailing Sebelum Memesan',
    category: 'Detailing',
    author: 'Raka Pratama',
    authorRole: 'Spesialis Detailing CarWashHub',
    date: '15 November 2026',
    readTime: '5 menit baca',
    image: 'https://images.unsplash.com/photo-1507136566006-cfc505b114fc?auto=format&fit=crop&w=1000&q=80',
    excerpt:
      'Masih bingung memilih paket cuci yang pas untuk kondisi kendaraan Anda saat ini? Simak perbandingan lengkap durasi, proses, dan hasil akhirnya.',
    featured: false,
    content: [
      {
        type: 'p',
        text: 'Setiap kendaraan memiliki kebutuhan perawatan yang berbeda tergantung intensitas pemakaian dan tempat parkir sehari-hari. Memilih paket yang tepat membuat biaya perawatan lebih efisien dan cat kendaraan awet seperti baru.',
      },
      {
        type: 'h2',
        text: 'Cuci Standar Salju (Rutin 1–2 Minggu Sekali)',
      },
      {
        type: 'p',
        text: 'Fokus utamanya adalah mengangkat debu jalanan harian, lumpur ringan, serta membersihkan debu kabin dengan vakum. Durasi pengerjaan sekitar 45–60 menit dan paling ekonomis untuk perawatan mingguan.',
      },
      {
        type: 'h2',
        text: 'Deep Cleaning (Setiap 1–2 Bulan Sekali)',
      },
      {
        type: 'p',
        text: 'Menyasar kotoran tersembunyi yang tidak tersentuh cuci biasa: kerak hitam di engsel pintu, sela emblem, jamur kaca, hingga pembersihan trim dan velg bagian dalam menggunakan kuas detailing lembut.',
      },
      {
        type: 'h2',
        text: 'Detailing & Ceramic Sealant (Setiap 3–6 Bulan Sekali)',
      },
      {
        type: 'p',
        text: 'Memberikan proteksi tambahan jangka menengah untuk warna cat, melindungi dasbor dari retak akibat sinar UV, serta menjaga kabin tetap higienis dan bebas bau apek.',
      },
    ],
  },
  {
    slug: 'kenapa-home-service-butuh-minimal-2-pegawai',
    title: 'Kenapa Layanan Home Service CarWashHub Mewajibkan Minimal 2 Pegawai?',
    category: 'Perawatan Mobil',
    author: 'Tim Operasional CarWashHub',
    authorRole: 'Quality & Safety Standard',
    date: '9 November 2026',
    readTime: '3 menit baca',
    image: 'https://images.unsplash.com/photo-1552930294-6b595f4c2974?auto=format&fit=crop&w=1000&q=80',
    excerpt:
      'Bukan sekadar lebih cepat selesai, standar penugasan minimal 2 pegawai di setiap pesanan home service dirancang untuk kualitas hasil dan rasa aman pelanggan.',
    featured: false,
    content: [
      {
        type: 'p',
        text: 'Saat memesan layanan panggilan ke rumah, kecepatan dan rasa aman adalah dua hal utama yang diharapkan pelanggan. Di CarWashHub, sistem secara otomatis mewajibkan pemilik toko menugaskan minimal 2 pegawai untuk setiap pesanan Home Service.',
      },
      {
        type: 'tip',
        title: 'Manfaat Sistem Tim 2 Pegawai',
        items: [
          'Waktu pengerjaan jauh lebih efisien — satu pegawai fokus eksterior, satu lagi menangani pengeringan & interior vakum.',
          'Mencegah air sabun mengering di satu sisi bodi sebelum sempat dibilas (penyebab utama bercak jamur).',
          'Transparansi & keamanan lebih terjaga karena nama dan foto kedua pegawai tertera jelas di halaman pelacakan pesanan Anda.',
        ],
      },
      {
        type: 'p',
        text: 'Selain itu, pelanggan dapat memantau langsung kedatangan tim lewat peta GPS real-time dan melihat foto kondisi sebelum serta sesudah pencucian sebelum menekan tombol Konfirmasi Selesai.',
      },
    ],
  },
  {
    slug: 'tips-menjaga-interior-mobil-tetap-wangi-dan-higienis',
    title: '7 Trik Sederhana Menjaga Kabin Mobil Bebas Bau Apek dan Debu Alergen',
    category: 'Perawatan Mobil',
    author: 'Nadia Kusuma',
    authorRole: 'Editor Otomotif',
    date: '1 November 2026',
    readTime: '4 menit baca',
    image: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1000&q=80',
    excerpt:
      'Kabin yang lembap bisa memicu pertumbuhan jamur dan bakteri di filter AC maupun karpet dasar. Terapkan kebiasaan simpel berikut agar berkendara makin nyaman.',
    featured: false,
    content: [
      {
        type: 'p',
        text: 'Rata-rata pengendara menghabiskan 1 hingga 3 jam setiap hari di dalam kabin mobil. Namun sering kali kita hanya memperhatikan kilap bagian luar, sementara karpet dan sela jok menyimpan debu halus serta kelembapan.',
      },
      {
        type: 'tip',
        title: 'Rutinitas Kabin Bersih',
        items: [
          'Vakum karpet dan celah rel kursi minimal 2 minggu sekali.',
          'Hindari meninggalkan handuk basah, payung lembap, atau sisa makanan di dalam mobil semalaman.',
          'Gunakan parfum kabin berbahan dasar natural atau penyerap bau arang aktif alih-alih gel beralkohol pekat yang bisa menempel di evaporator AC.',
          'Lakukan pembersihan dasbor dan jok secara rutin dengan cairan interior cleaner non-silikon agar tidak licin.',
        ],
      },
    ],
  },
];

export const TESTIMONIALS = [
  {
    id: 1,
    name: 'Andi Wijaya',
    vehicle: 'Honda HR-V Prestige',
    city: 'Jakarta Selatan',
    service: 'Home Service · Eco Waterless',
    rating: 5,
    comment:
      'Tinggal di apartemen susah cari tempat cuci. Pakai fitur waterless di CarWashHub, 2 pegawai datang tepat waktu, bisa pantau GPS-nya, hasilnya kinclong tanpa bikin parkiran basah!',
  },
  {
    id: 2,
    name: 'Rina Permata',
    vehicle: 'Toyota Innova Zenix',
    city: 'Tangerang Selatan',
    service: 'Home Service · Cuci Salju + Vakum',
    rating: 5,
    comment:
      'Minggu lalu pas mau jadwal jam 1 siang tiba-tiba hujan deras. Enak banget bisa langsung reschedule gratis lewat aplikasi tanpa ribet hubungi nomor pribadi.',
  },
  {
    id: 3,
    name: 'Fajar Nugroho',
    vehicle: 'Yamaha NMAX & Civic Turbo',
    city: 'Depok',
    service: 'Jemput-Antar · Deep Cleaning',
    rating: 5,
    comment:
      'Suka banget sama fitur foto sebelum dan sesudah cuci. Semuanya transparan, ruang chat langsung sama pemilik dan pegawainya juga rapi jadi merasa tenang.',
  },
];

export const PLATFORM_STATS = [
  { label: 'Mitra Toko Terverifikasi', value: '120+' },
  { label: 'Kendaraan Telah Dicuci', value: '18.500+' },
  { label: 'Rating Kepuasan Pelanggan', value: '4.9 / 5' },
  { label: 'Penghematan Air (Waterless)', value: '1,2 Jt Liter' },
];

export const FAQ_CATEGORIES = [
  'Semua',
  'Pemesanan & Pembayaran',
  'Home Service & Air',
  'Hujan, Batal & Refund',
  'Privasi GPS & Chat',
  'Mitra Toko',
];

export const FAQ_ITEMS = [
  {
    category: 'Pemesanan & Pembayaran',
    question: 'Bagaimana cara memesan cuci kendaraan di CarWashHub?',
    answer:
      'Daftar akun pelanggan, tambahkan data kendaraan dan titik alamat di peta pada menu Profil, lalu pilih toko terdekat di Beranda. Pilih paket cuci, metode layanan (Home Service, Jemput-Antar, atau Antar Sendiri), tanggal serta slot 2 jam, kemudian selesaikan pembayaran online via QRIS, e-wallet, atau transfer bank.',
  },
  {
    category: 'Pemesanan & Pembayaran',
    question: 'Kapan dana pembayaran saya diteruskan ke toko?',
    answer:
      'Dana Anda aman ditahan oleh platform selama pengerjaan berlangsung. Setelah pegawai mengunggah foto hasil sesudah cuci dan menyelesaikan pekerjaan, Anda bisa menekan "Konfirmasi Selesai" (atau otomatis terkonfirmasi setelah 24 jam jika tidak ada komplain), barulah saldo masuk ke dompet toko.',
  },
  {
    category: 'Home Service & Air',
    question: 'Bagaimana jika di rumah/apartemen saya tidak ada keran air?',
    answer:
      'Saat checkout Home Service, cukup pilih "Tidak Ada" pada kolom ketersediaan sumber air, dan pilih paket Eco Waterless atau toko yang membawa tangki air mandiri. Pegawai akan menerima informasi sumber air tersebut secara otomatis sebelum berangkat.',
  },
  {
    category: 'Home Service & Air',
    question: 'Kenapa Home Service selalu didatangi minimal 2 pegawai?',
    answer:
      'Aturan bisnis CarWashHub mewajibkan minimal 2 pegawai per pesanan Home Service agar durasi cuci lebih cepat (sesuai slot 2 jam), busa sampo tidak sempat mengering di bodi, serta menjamin standar keselamatan kerja di lokasi pelanggan.',
  },
  {
    category: 'Hujan, Batal & Refund',
    question: 'Bagaimana jika tiba-tiba hujan saat jadwal Home Service?',
    answer:
      'Tenang! CarWashHub menyediakan fitur Jadwal Ulang (Reschedule) Gratis jika terjadi hujan. Anda cukup memilih tanggal atau slot 2 jam baru melalui halaman Pelacakan Pesanan tanpa dikenakan biaya tambahan.',
  },
  {
    category: 'Hujan, Batal & Refund',
    question: 'Apakah saya mendapat refund penuh jika membatalkan pesanan?',
    answer:
      'Ya, pembatalan yang dilakukan sebelum toko menugaskan pegawai mendapatkan pengembalian dana penuh (100% refund). Selain itu, jika toko tidak merespons pesanan dalam batas waktu konfirmasi, sistem akan otomatis membatalkan pesanan dan mengembalikan dana Anda.',
  },
  {
    category: 'Privasi GPS & Chat',
    question: 'Apakah lokasi GPS pegawai terus terlacak setelah cuci selesai?',
    answer:
      'Tidak. Demi privasi pegawai, pelacakan GPS di peta hanya aktif saat status pesanan "Menuju Lokasi" atau "Sedang Dicuci", dan otomatis dimatikan begitu pekerjaan selesai.',
  },
  {
    category: 'Privasi GPS & Chat',
    question: 'Kenapa komunikasi dilakukan lewat ruang chat platform?',
    answer:
      'Setiap pesanan memiliki satu ruang chat khusus antara pelanggan, pemilik toko, dan pegawai yang ditugaskan. Anda bisa mengirim teks dan foto (misalnya foto titik noda atau posisi parkir) tanpa perlu membagikan nomor HP pribadi. Setelah pesanan selesai, chat otomatis menjadi arsip sebagai bukti bila terjadi komplain.',
  },
  {
    category: 'Mitra Toko',
    question: 'Berapa komisi platform untuk pemilik toko mitra?',
    answer:
      'Komisi default platform hanya 10% dari harga paket cuci saja. Ongkos datang atau jemput-antar (per km) 100% menjadi hak milik toko tanpa potongan komisi.',
  },
  {
    category: 'Mitra Toko',
    question: 'Bagaimana cara mendaftarkan usaha car wash saya menjadi mitra?',
    answer:
      'Klik menu "Jadi Mitra" atau daftar akun dengan memilih peran Pemilik Toko. Setelah masuk ke Dashboard Toko, ikuti panduan pendaftaran toko (nama, titik peta, metode layanan, ongkos per km, paket mobil/motor) lalu tunggu verifikasi dari tim Admin.',
  },
];
