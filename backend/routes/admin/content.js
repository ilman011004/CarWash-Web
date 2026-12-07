import { Router } from 'express';
import { pool } from '../../db.js';
import { upload } from '../../middleware/upload.js';

const router = Router();

function toSlug(text = '') {
  const base = String(text)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
  return base || `item-${Date.now()}`;
}

// ==================== UPLOAD GAMBAR KONTEN ====================
router.post('/upload-image', upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'File gambar wajib dipilih' });
  }
  res.status(201).json({
    message: 'Gambar berhasil diunggah',
    image_url: `/uploads/${req.file.filename}`,
  });
});

// ==================== CRUD KATEGORI LAYANAN ====================
router.get('/services', async (_req, res) => {
  const { rows } = await pool.query(
    'SELECT * FROM service_categories ORDER BY sort_order ASC, id ASC'
  );
  res.json({ services: rows });
});

router.post('/services', async (req, res) => {
  const {
    name,
    slug,
    tag,
    is_waterless = false,
    car_price = 0,
    moto_price = 0,
    duration = '45 – 60 menit',
    summary = '',
    includes = [],
    sort_order = 0,
    is_active = true,
  } = req.body || {};

  if (!name || String(name).trim().length < 2) {
    return res.status(400).json({ message: 'Nama layanan minimal 2 karakter' });
  }

  const finalSlug = slug ? toSlug(slug) : `${toSlug(name)}-${Date.now().toString().slice(-4)}`;
  const cleanIncludes = Array.isArray(includes)
    ? includes.map((x) => String(x).trim()).filter(Boolean)
    : String(includes || '')
        .split('\n')
        .map((x) => x.trim())
        .filter(Boolean);

  try {
    const { rows } = await pool.query(
      `INSERT INTO service_categories
        (slug, name, tag, is_waterless, car_price, moto_price, duration, summary, includes, sort_order, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10, $11)
       RETURNING *`,
      [
        finalSlug,
        String(name).trim(),
        tag || null,
        Boolean(is_waterless),
        Number(car_price) || 0,
        Number(moto_price) || 0,
        duration || '45 – 60 menit',
        summary || '',
        JSON.stringify(cleanIncludes),
        Number(sort_order) || 0,
        Boolean(is_active),
      ]
    );
    res.status(201).json({ message: 'Kategori layanan ditambahkan', service: rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ message: 'Slug layanan sudah digunakan' });
    }
    throw err;
  }
});

router.put('/services/:id', async (req, res) => {
  const {
    name,
    tag,
    is_waterless,
    car_price,
    moto_price,
    duration,
    summary,
    includes,
    sort_order,
    is_active,
  } = req.body || {};

  if (!name || String(name).trim().length < 2) {
    return res.status(400).json({ message: 'Nama layanan minimal 2 karakter' });
  }

  const cleanIncludes = Array.isArray(includes)
    ? includes.map((x) => String(x).trim()).filter(Boolean)
    : String(includes || '')
        .split('\n')
        .map((x) => x.trim())
        .filter(Boolean);

  const { rows } = await pool.query(
    `UPDATE service_categories
     SET name = $1,
         tag = $2,
         is_waterless = $3,
         car_price = $4,
         moto_price = $5,
         duration = $6,
         summary = $7,
         includes = $8::jsonb,
         sort_order = $9,
         is_active = $10,
         updated_at = NOW()
     WHERE id = $11
     RETURNING *`,
    [
      String(name).trim(),
      tag || null,
      Boolean(is_waterless),
      Number(car_price) || 0,
      Number(moto_price) || 0,
      duration || '45 – 60 menit',
      summary || '',
      JSON.stringify(cleanIncludes),
      Number(sort_order) || 0,
      is_active === undefined ? true : Boolean(is_active),
      req.params.id,
    ]
  );

  if (!rows[0]) return res.status(404).json({ message: 'Layanan tidak ditemukan' });
  res.json({ message: 'Kategori layanan diperbarui', service: rows[0] });
});

router.delete('/services/:id', async (req, res) => {
  const { rows } = await pool.query(
    'DELETE FROM service_categories WHERE id = $1 RETURNING id, name',
    [req.params.id]
  );
  if (!rows[0]) return res.status(404).json({ message: 'Layanan tidak ditemukan' });
  res.json({ message: `Layanan "${rows[0].name}" dihapus` });
});

// ==================== CRUD ARTIKEL BLOG ====================
router.get('/blogs', async (_req, res) => {
  const { rows } = await pool.query(
    'SELECT * FROM blog_posts ORDER BY is_featured DESC, created_at DESC, id DESC'
  );
  res.json({ posts: rows });
});

router.post('/blogs', async (req, res) => {
  const {
    title,
    slug,
    category = 'Perawatan Mobil',
    author = 'Tim CarWashHub',
    author_role = 'Editor CarWashHub',
    read_time = '4 menit baca',
    image_url = '',
    excerpt = '',
    body = '',
    is_featured = false,
    is_published = true,
  } = req.body || {};

  if (!title || String(title).trim().length < 4) {
    return res.status(400).json({ message: 'Judul artikel minimal 4 karakter' });
  }
  if (!body || String(body).trim().length < 10) {
    return res.status(400).json({ message: 'Isi artikel minimal 10 karakter' });
  }

  const finalSlug = slug ? toSlug(slug) : `${toSlug(title)}-${Date.now().toString().slice(-4)}`;
  const finalExcerpt =
    String(excerpt || '').trim() ||
    String(body)
      .replace(/^#+\s*/gm, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 180);

  if (is_featured) {
    await pool.query('UPDATE blog_posts SET is_featured = false');
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO blog_posts
        (slug, title, category, author, author_role, read_time, image_url, excerpt, body, is_featured, is_published)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING *`,
      [
        finalSlug,
        String(title).trim(),
        category || 'Perawatan Mobil',
        author || 'Tim CarWashHub',
        author_role || 'Editor CarWashHub',
        read_time || '4 menit baca',
        image_url || null,
        finalExcerpt,
        String(body).trim(),
        Boolean(is_featured),
        Boolean(is_published),
      ]
    );
    res.status(201).json({ message: 'Artikel blog berhasil dibuat', post: rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ message: 'Slug artikel sudah dipakai, ubah slug atau judul' });
    }
    throw err;
  }
});

router.put('/blogs/:id', async (req, res) => {
  const {
    title,
    slug,
    category,
    author,
    author_role,
    read_time,
    image_url,
    excerpt,
    body,
    is_featured,
    is_published,
  } = req.body || {};

  if (!title || String(title).trim().length < 4) {
    return res.status(400).json({ message: 'Judul artikel minimal 4 karakter' });
  }
  if (!body || String(body).trim().length < 10) {
    return res.status(400).json({ message: 'Isi artikel minimal 10 karakter' });
  }

  if (is_featured) {
    await pool.query('UPDATE blog_posts SET is_featured = false WHERE id <> $1', [req.params.id]);
  }

  const finalExcerpt =
    String(excerpt || '').trim() ||
    String(body)
      .replace(/^#+\s*/gm, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 180);

  try {
    const { rows } = await pool.query(
      `UPDATE blog_posts
       SET slug = COALESCE($1, slug),
           title = $2,
           category = $3,
           author = $4,
           author_role = $5,
           read_time = $6,
           image_url = $7,
           excerpt = $8,
           body = $9,
           is_featured = $10,
           is_published = $11,
           updated_at = NOW()
       WHERE id = $12
       RETURNING *`,
      [
        slug ? toSlug(slug) : null,
        String(title).trim(),
        category || 'Perawatan Mobil',
        author || 'Tim CarWashHub',
        author_role || 'Editor CarWashHub',
        read_time || '4 menit baca',
        image_url || null,
        finalExcerpt,
        String(body).trim(),
        Boolean(is_featured),
        is_published === undefined ? true : Boolean(is_published),
        req.params.id,
      ]
    );
    if (!rows[0]) return res.status(404).json({ message: 'Artikel tidak ditemukan' });
    res.json({ message: 'Artikel blog diperbarui', post: rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ message: 'Slug artikel sudah dipakai artikel lain' });
    }
    throw err;
  }
});

router.delete('/blogs/:id', async (req, res) => {
  const { rows } = await pool.query(
    'DELETE FROM blog_posts WHERE id = $1 RETURNING id, title',
    [req.params.id]
  );
  if (!rows[0]) return res.status(404).json({ message: 'Artikel tidak ditemukan' });
  res.json({ message: `Artikel "${rows[0].title}" dihapus` });
});

// ==================== CRUD FAQ ====================
router.get('/faqs', async (_req, res) => {
  const { rows } = await pool.query('SELECT * FROM faqs ORDER BY sort_order ASC, id ASC');
  res.json({ faqs: rows });
});

router.post('/faqs', async (req, res) => {
  const {
    category = 'Pemesanan & Pembayaran',
    question = '',
    answer = '',
    sort_order = 0,
    is_active = true,
  } = req.body || {};

  if (String(question).trim().length < 5 || String(answer).trim().length < 5) {
    return res.status(400).json({ message: 'Pertanyaan dan jawaban minimal 5 karakter' });
  }

  const { rows } = await pool.query(
    `INSERT INTO faqs (category, question, answer, sort_order, is_active)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [
      String(category).trim(),
      String(question).trim(),
      String(answer).trim(),
      Number(sort_order) || 0,
      Boolean(is_active),
    ]
  );
  res.status(201).json({ message: 'FAQ berhasil ditambahkan', faq: rows[0] });
});

router.put('/faqs/:id', async (req, res) => {
  const { category, question, answer, sort_order, is_active } = req.body || {};
  if (!question || !answer) {
    return res.status(400).json({ message: 'Pertanyaan dan jawaban wajib diisi' });
  }

  const { rows } = await pool.query(
    `UPDATE faqs
     SET category = $1, question = $2, answer = $3, sort_order = $4, is_active = $5, updated_at = NOW()
     WHERE id = $6
     RETURNING *`,
    [
      String(category || 'Umum').trim(),
      String(question).trim(),
      String(answer).trim(),
      Number(sort_order) || 0,
      is_active === undefined ? true : Boolean(is_active),
      req.params.id,
    ]
  );
  if (!rows[0]) return res.status(404).json({ message: 'FAQ tidak ditemukan' });
  res.json({ message: 'FAQ diperbarui', faq: rows[0] });
});

router.delete('/faqs/:id', async (req, res) => {
  const { rows } = await pool.query('DELETE FROM faqs WHERE id = $1 RETURNING id', [req.params.id]);
  if (!rows[0]) return res.status(404).json({ message: 'FAQ tidak ditemukan' });
  res.json({ message: 'FAQ berhasil dihapus' });
});

// ==================== KELOLA PESAN KONTAK MASUK ====================
router.get('/contacts', async (_req, res) => {
  const { rows } = await pool.query(
    `SELECT * FROM contact_messages
     ORDER BY (status = 'unread') DESC, created_at DESC`
  );
  res.json({ contacts: rows });
});

router.patch('/contacts/:id', async (req, res) => {
  const { status, admin_notes } = req.body || {};
  if (status && !['unread', 'read', 'replied'].includes(status)) {
    return res.status(400).json({ message: 'Status pesan tidak valid' });
  }

  const { rows } = await pool.query(
    `UPDATE contact_messages
     SET status = COALESCE($1, status),
         admin_notes = COALESCE($2, admin_notes)
     WHERE id = $3
     RETURNING *`,
    [status || null, admin_notes !== undefined ? admin_notes : null, req.params.id]
  );
  if (!rows[0]) return res.status(404).json({ message: 'Pesan tidak ditemukan' });
  res.json({ message: 'Status pesan diperbarui', contact: rows[0] });
});

router.delete('/contacts/:id', async (req, res) => {
  const { rows } = await pool.query('DELETE FROM contact_messages WHERE id = $1 RETURNING id', [
    req.params.id,
  ]);
  if (!rows[0]) return res.status(404).json({ message: 'Pesan tidak ditemukan' });
  res.json({ message: 'Pesan kontak dihapus' });
});

export default router;
