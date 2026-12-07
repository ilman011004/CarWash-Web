import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db.js';

const router = Router();

// 1. Kategori Layanan Aktif (untuk halaman /layanan & kalkulator)
router.get('/services', async (_req, res) => {
  const { rows } = await pool.query(
    `SELECT id, slug, name, tag, is_waterless, car_price, moto_price, duration, summary, includes, sort_order
     FROM service_categories
     WHERE is_active = true
     ORDER BY sort_order ASC, id ASC`
  );
  res.json({ services: rows });
});

// 2. Daftar Artikel Blog Terbit (untuk /blog dan Beranda)
router.get('/blogs', async (req, res) => {
  const { category, search } = req.query;
  const conditions = ['is_published = true'];
  const params = [];

  if (category && category !== 'Semua') {
    params.push(category);
    conditions.push(`category = $${params.length}`);
  }
  if (search && String(search).trim()) {
    params.push(`%${String(search).trim()}%`);
    conditions.push(`(title ILIKE $${params.length} OR excerpt ILIKE $${params.length})`);
  }

  const { rows } = await pool.query(
    `SELECT id, slug, title, category, author, author_role, read_time, image_url, excerpt,
            is_featured, published_at, created_at
     FROM blog_posts
     WHERE ${conditions.join(' AND ')}
     ORDER BY is_featured DESC, published_at DESC, id DESC`,
    params
  );
  res.json({ posts: rows });
});

// 3. Detail 1 Artikel Blog berdasarkan slug
router.get('/blogs/:slug', async (req, res) => {
  const { rows } = await pool.query(
    `SELECT * FROM blog_posts WHERE slug = $1 AND is_published = true`,
    [req.params.slug]
  );
  if (!rows[0]) {
    return res.status(404).json({ message: 'Artikel tidak ditemukan' });
  }

  const { rows: related } = await pool.query(
    `SELECT id, slug, title, category, author, read_time, image_url, excerpt, published_at
     FROM blog_posts
     WHERE is_published = true AND slug <> $1
     ORDER BY (category = $2) DESC, published_at DESC
     LIMIT 3`,
    [req.params.slug, rows[0].category]
  );

  res.json({ post: rows[0], related });
});

// 4. Daftar FAQ Aktif (untuk halaman /bantuan)
router.get('/faqs', async (_req, res) => {
  const { rows } = await pool.query(
    `SELECT id, category, question, answer, sort_order
     FROM faqs
     WHERE is_active = true
     ORDER BY sort_order ASC, id ASC`
  );
  res.json({ faqs: rows });
});

// 5. Kirim Pesan dari Formulir Hubungi Kami
const contactSchema = z.object({
  name: z.string().trim().min(2, 'Nama minimal 2 karakter'),
  email: z.string().trim().email('Format email tidak valid'),
  topic: z.string().trim().min(2).default('Bantuan Pesanan'),
  message: z.string().trim().min(5, 'Pesan minimal 5 karakter'),
});

router.post('/contact', async (req, res) => {
  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      message: 'Data formulir tidak valid',
      errors: z.flattenError(parsed.error).fieldErrors,
    });
  }

  const { name, email, topic, message } = parsed.data;
  const { rows } = await pool.query(
    `INSERT INTO contact_messages (name, email, topic, message)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, topic, status, created_at`,
    [name, email, topic, message]
  );

  res.status(201).json({
    message: 'Pesan Anda berhasil terkirim ke tim CarWashHub.',
    contact: rows[0],
  });
});

export default router;
