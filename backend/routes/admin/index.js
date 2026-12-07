import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { pool } from '../../db.js';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import contentCrudRoutes from './content.js';
import {
  SERVICE_METHODS,
  getGlobalPlatformFees,
  resolveStoreFeeConfig,
  enrichPackageWithPricing,
  normalizeCustomPlatformFees,
} from '../../utils/pricing.js';

const router = Router();

// Semua rute di file ini butuh role admin
router.use(requireAuth, requireRole('admin'));

// Sub-rute CRUD Konten Web (Blog, Layanan, FAQ, Pesan Kontak)
router.use('/', contentCrudRoutes);

// 1. Verifikasi, Nonaktifkan & Daftar Toko beserta Email Pemilik, Ringkasan Harga & Komisi Efektif
router.get('/stores', async (req, res) => {
  const [storesRes, globalFees] = await Promise.all([
    pool.query(`
      SELECT s.*, 
             u.id as owner_user_id,
             u.name as owner_name, 
             u.email as owner_email, 
             u.phone as owner_phone,
             (SELECT COUNT(*) FROM packages WHERE store_id = s.id) as total_packages,
             (SELECT COUNT(*) FROM packages WHERE store_id = s.id AND is_active = true) as active_packages,
             (SELECT MIN(LEAST(
                COALESCE(price_car_home_service, price_car),
                COALESCE(price_car_pickup_delivery, price_car),
                COALESCE(price_car_self_service, price_car)
              )) FROM packages WHERE store_id = s.id AND is_active = true) as min_car_price,
             (SELECT MIN(LEAST(
                COALESCE(price_motorcycle_home_service, price_motorcycle),
                COALESCE(price_motorcycle_pickup_delivery, price_motorcycle),
                COALESCE(price_motorcycle_self_service, price_motorcycle)
              )) FROM packages WHERE store_id = s.id AND is_active = true) as min_moto_price,
             (SELECT COUNT(*) FROM store_employees WHERE store_id = s.id) as total_employees
      FROM stores s
      JOIN users u ON s.owner_id = u.id
      ORDER BY s.id DESC
    `),
    getGlobalPlatformFees(pool),
  ]);

  const stores = storesRes.rows.map((s) => ({
    ...s,
    effective_platform_fees: resolveStoreFeeConfig(s, globalFees),
  }));

  res.json({ stores, global_fees: globalFees });
});

// 1a. Pengaturan Komisi Markup Global Platform per Metode Layanan
router.get('/platform-fees', async (_req, res) => {
  try {
    const globalFees = await getGlobalPlatformFees(pool);
    res.json({ global_fees: globalFees });
  } catch (err) {
    console.error('Gagal mengambil komisi platform:', err);
    res.status(500).json({ message: 'Gagal mengambil pengaturan komisi platform' });
  }
});

router.put('/platform-fees', async (req, res) => {
  const body = req.body || {};
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    for (const method of SERVICE_METHODS) {
      const rule = body[method];
      if (!rule || typeof rule !== 'object') continue;

      const pct = Number(rule.percent ?? 0);
      const flat = Number(rule.flat ?? 0);

      if (!Number.isFinite(pct) || pct < 0 || pct > 100) {
        await client.query('ROLLBACK');
        return res
          .status(400)
          .json({ message: `Persentase komisi untuk ${method} harus antara 0% sampai 100%` });
      }
      if (!Number.isFinite(flat) || flat < 0) {
        await client.query('ROLLBACK');
        return res
          .status(400)
          .json({ message: `Nominal komisi tetap untuk ${method} tidak boleh negatif` });
      }

      await client.query(
        `INSERT INTO system_settings (key, value) VALUES ($1, $2)
         ON CONFLICT (key) DO UPDATE SET value = $2`,
        [`platform_fee_${method}_pct`, String(pct)]
      );
      await client.query(
        `INSERT INTO system_settings (key, value) VALUES ($1, $2)
         ON CONFLICT (key) DO UPDATE SET value = $2`,
        [`platform_fee_${method}_flat`, String(Math.round(flat))]
      );

      if (method === 'home_service') {
        await client.query(
          `INSERT INTO system_settings (key, value) VALUES ('default_commission_rate', $1)
           ON CONFLICT (key) DO UPDATE SET value = $1`,
          [String(pct)]
        );
      }
    }

    await client.query('COMMIT');
    const updated = await getGlobalPlatformFees(pool);
    res.json({
      message: 'Komisi markup platform global berhasil disimpan!',
      global_fees: updated,
    });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Gagal menyimpan komisi global:', err);
    res.status(500).json({ message: 'Gagal menyimpan komisi platform' });
  } finally {
    client.release();
  }
});

// 1aa. Atur Komisi Markup Khusus Per Toko (per metode % dan/atau Rp)
router.put('/stores/:id/platform-fees', async (req, res) => {
  const storeId = Number(req.params.id);
  if (!Number.isInteger(storeId) || storeId <= 0) {
    return res.status(400).json({ message: 'ID toko tidak valid' });
  }

  let normalized;
  try {
    normalized = normalizeCustomPlatformFees(req.body.custom_platform_fees);
  } catch (validationErr) {
    return res.status(400).json({ message: validationErr.message });
  }

  try {
    const { rows } = await pool.query(
      `UPDATE stores
       SET custom_platform_fees = $1::jsonb,
           custom_commission_rate = NULL
       WHERE id = $2
       RETURNING *`,
      [normalized ? JSON.stringify(normalized) : null, storeId]
    );
    if (!rows[0]) return res.status(404).json({ message: 'Toko tidak ditemukan' });

    const globalFees = await getGlobalPlatformFees(pool);
    res.json({
      message: normalized
        ? 'Komisi khusus toko berhasil disimpan!'
        : 'Komisi toko dikembalikan ke pengaturan global.',
      store: {
        ...rows[0],
        effective_platform_fees: resolveStoreFeeConfig(rows[0], globalFees),
      },
    });
  } catch (err) {
    console.error('Gagal menyimpan komisi toko:', err);
    res.status(500).json({ message: 'Gagal menyimpan komisi khusus toko' });
  }
});

// 1b. Ambil Detail Toko & Breakdown Harga (harga bersih toko vs markup platform vs harga pelanggan)
router.get('/stores/:id/config', async (req, res) => {
  const storeId = Number(req.params.id);
  if (!Number.isInteger(storeId) || storeId <= 0) {
    return res.status(400).json({ message: 'ID toko tidak valid' });
  }

  try {
    const [storeRes, pkgRes, methodRes, globalFees] = await Promise.all([
      pool.query('SELECT * FROM stores WHERE id = $1', [storeId]),
      pool.query('SELECT * FROM packages WHERE store_id = $1 ORDER BY id ASC', [storeId]),
      pool.query('SELECT method, is_enabled FROM store_service_methods WHERE store_id = $1', [storeId]),
      getGlobalPlatformFees(pool),
    ]);

    if (!storeRes.rows[0]) {
      return res.status(404).json({ message: 'Toko tidak ditemukan' });
    }

    const effectiveFees = resolveStoreFeeConfig(storeRes.rows[0], globalFees);
    const enrichedPackages = pkgRes.rows.map((pkg) =>
      enrichPackageWithPricing(pkg, effectiveFees, { includeBreakdown: true })
    );

    res.json({
      store: storeRes.rows[0],
      packages: enrichedPackages,
      service_methods: methodRes.rows,
      global_fees: globalFees,
      effective_platform_fees: effectiveFees,
    });
  } catch (err) {
    console.error('Gagal mengambil konfigurasi toko:', err);
    res.status(500).json({ message: 'Gagal mengambil konfigurasi toko' });
  }
});

// 1c. Perbarui Aturan Harga, Batas Jarak, Tarif Ongkir, Komisi & Metode Layanan per Toko
router.put('/stores/:id/config', async (req, res) => {
  const storeId = Number(req.params.id);
  if (!Number.isInteger(storeId) || storeId <= 0) {
    return res.status(400).json({ message: 'ID toko tidak valid' });
  }

  const {
    max_service_distance_km,
    delivery_fee_per_km,
    custom_commission_rate,
    name,
    phone,
    address_text,
    service_methods,
  } = req.body;

  const dist =
    max_service_distance_km !== undefined && max_service_distance_km !== ''
      ? Number(max_service_distance_km)
      : null;
  const fee =
    delivery_fee_per_km !== undefined && delivery_fee_per_km !== ''
      ? Number(delivery_fee_per_km)
      : null;
  const comm =
    custom_commission_rate === '' || custom_commission_rate === null
      ? null
      : custom_commission_rate !== undefined
      ? Number(custom_commission_rate)
      : undefined;

  if (dist !== null && (!Number.isFinite(dist) || dist < 1 || dist > 200)) {
    return res.status(400).json({ message: 'Batas jarak layanan harus antara 1 sampai 200 km' });
  }
  if (fee !== null && (!Number.isFinite(fee) || fee < 0)) {
    return res.status(400).json({ message: 'Tarif ongkir per km tidak boleh bernilai negatif' });
  }
  if (comm !== undefined && comm !== null && (!Number.isFinite(comm) || comm < 0 || comm > 50)) {
    return res.status(400).json({ message: 'Komisi khusus harus antara 0% sampai 50%' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { rows } = await client.query(
      `UPDATE stores
       SET max_service_distance_km = COALESCE($1, max_service_distance_km),
           delivery_fee_per_km = COALESCE($2, delivery_fee_per_km),
           custom_commission_rate = CASE WHEN $3::boolean THEN $4::numeric ELSE custom_commission_rate END,
           name = COALESCE(NULLIF($5, ''), name),
           phone = COALESCE(NULLIF($6, ''), phone),
           address_text = COALESCE(NULLIF($7, ''), address_text)
       WHERE id = $8
       RETURNING *`,
      [
        dist,
        fee,
        comm !== undefined,
        comm === undefined ? null : comm,
        name ? String(name).trim() : null,
        phone ? String(phone).trim() : null,
        address_text ? String(address_text).trim() : null,
        storeId,
      ]
    );

    if (!rows[0]) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Toko tidak ditemukan' });
    }

    if (service_methods && typeof service_methods === 'object') {
      const allowedMethods = ['home_service', 'pickup_delivery', 'self_service'];
      for (const method of allowedMethods) {
        if (typeof service_methods[method] === 'boolean') {
          await client.query(
            `INSERT INTO store_service_methods (store_id, method, is_enabled)
             VALUES ($1, $2, $3)
             ON CONFLICT (store_id, method) DO UPDATE SET is_enabled = $3`,
            [storeId, method, service_methods[method]]
          );
        }
      }
    }

    const { rows: methods } = await client.query(
      'SELECT method, is_enabled FROM store_service_methods WHERE store_id = $1',
      [storeId]
    );

    await client.query('COMMIT');
    res.json({
      message: 'Pengaturan jarak, ongkir, dan layanan toko berhasil disimpan!',
      store: rows[0],
      service_methods: methods,
    });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Gagal menyimpan konfigurasi toko:', err);
    res.status(500).json({ message: 'Gagal menyimpan konfigurasi toko' });
  } finally {
    client.release();
  }
});

// 1d. Tambah Paket Harga Baru untuk Toko Tertentu
router.post('/stores/:id/packages', async (req, res) => {
  const storeId = Number(req.params.id);
  if (!Number.isInteger(storeId) || storeId <= 0) {
    return res.status(400).json({ message: 'ID toko tidak valid' });
  }

  const name = String(req.body.name || '').trim();
  const description = String(req.body.description || '').trim();
  const priceCar = Number(req.body.price_car);
  const priceMoto = Number(req.body.price_motorcycle);
  const duration = Number(req.body.estimated_duration_minutes || 60);
  const isWaterless = Boolean(req.body.is_waterless);
  const isActive = req.body.is_active !== undefined ? Boolean(req.body.is_active) : true;

  if (name.length < 2) {
    return res.status(400).json({ message: 'Nama paket minimal 2 karakter' });
  }
  if (!Number.isFinite(priceCar) || priceCar < 0 || !Number.isFinite(priceMoto) || priceMoto < 0) {
    return res.status(400).json({ message: 'Harga mobil dan motor harus berupa angka >= 0' });
  }
  if (!Number.isFinite(duration) || duration < 10 || duration > 600) {
    return res.status(400).json({ message: 'Estimasi durasi harus antara 10 sampai 600 menit' });
  }

  try {
    const { rows: storeChk } = await pool.query('SELECT id FROM stores WHERE id = $1', [storeId]);
    if (!storeChk[0]) return res.status(404).json({ message: 'Toko tidak ditemukan' });

    const { rows } = await pool.query(
      `INSERT INTO packages
        (store_id, name, description, is_waterless, price_car, price_motorcycle, estimated_duration_minutes, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [storeId, name, description || null, isWaterless, priceCar, priceMoto, Math.round(duration), isActive]
    );

    res.status(201).json({ message: 'Paket cuci berhasil ditambahkan ke toko', package: rows[0] });
  } catch (err) {
    console.error('Gagal menambah paket toko:', err);
    res.status(500).json({ message: 'Gagal menambah paket cuci' });
  }
});

// 1e. Ubah Paket Harga Milik Toko Tertentu
router.put('/stores/:id/packages/:packageId', async (req, res) => {
  const storeId = Number(req.params.id);
  const packageId = Number(req.params.packageId);
  if (!Number.isInteger(storeId) || !Number.isInteger(packageId)) {
    return res.status(400).json({ message: 'ID toko atau paket tidak valid' });
  }

  const {
    name,
    description,
    is_waterless,
    price_car,
    price_motorcycle,
    estimated_duration_minutes,
    is_active,
  } = req.body;

  const pCar = price_car !== undefined ? Number(price_car) : null;
  const pMoto = price_motorcycle !== undefined ? Number(price_motorcycle) : null;
  const dur = estimated_duration_minutes !== undefined ? Number(estimated_duration_minutes) : null;

  if (pCar !== null && (!Number.isFinite(pCar) || pCar < 0)) {
    return res.status(400).json({ message: 'Harga mobil tidak valid' });
  }
  if (pMoto !== null && (!Number.isFinite(pMoto) || pMoto < 0)) {
    return res.status(400).json({ message: 'Harga motor tidak valid' });
  }
  if (dur !== null && (!Number.isFinite(dur) || dur < 10 || dur > 600)) {
    return res.status(400).json({ message: 'Estimasi durasi harus antara 10 sampai 600 menit' });
  }

  try {
    const { rows } = await pool.query(
      `UPDATE packages
       SET name = COALESCE(NULLIF($1, ''), name),
           description = CASE WHEN $2::boolean THEN $3 ELSE description END,
           is_waterless = COALESCE($4, is_waterless),
           price_car = COALESCE($5, price_car),
           price_motorcycle = COALESCE($6, price_motorcycle),
           estimated_duration_minutes = COALESCE($7, estimated_duration_minutes),
           is_active = COALESCE($8, is_active)
       WHERE id = $9 AND store_id = $10
       RETURNING *`,
      [
        name !== undefined ? String(name).trim() : null,
        description !== undefined,
        description !== undefined ? String(description).trim() || null : null,
        is_waterless !== undefined ? Boolean(is_waterless) : null,
        pCar,
        pMoto,
        dur !== null ? Math.round(dur) : null,
        is_active !== undefined ? Boolean(is_active) : null,
        packageId,
        storeId,
      ]
    );

    if (!rows[0]) {
      return res.status(404).json({ message: 'Paket tidak ditemukan pada toko ini' });
    }

    res.json({ message: 'Paket cuci berhasil diperbarui', package: rows[0] });
  } catch (err) {
    console.error('Gagal mengubah paket toko:', err);
    res.status(500).json({ message: 'Gagal memperbarui paket cuci' });
  }
});

// 1f. Hapus (atau Nonaktifkan jika sudah dipakai pesanan) Paket Toko
router.delete('/stores/:id/packages/:packageId', async (req, res) => {
  const storeId = Number(req.params.id);
  const packageId = Number(req.params.packageId);
  if (!Number.isInteger(storeId) || !Number.isInteger(packageId)) {
    return res.status(400).json({ message: 'ID toko atau paket tidak valid' });
  }

  try {
    const { rows: usedRows } = await pool.query(
      'SELECT COUNT(*)::int AS cnt FROM orders WHERE package_id = $1',
      [packageId]
    );

    if ((usedRows[0]?.cnt || 0) > 0) {
      const { rows } = await pool.query(
        'UPDATE packages SET is_active = false WHERE id = $1 AND store_id = $2 RETURNING *',
        [packageId, storeId]
      );
      if (!rows[0]) return res.status(404).json({ message: 'Paket tidak ditemukan' });
      return res.json({
        archived: true,
        message: 'Paket ini sudah memiliki riwayat pesanan, sehingga dinonaktifkan agar data transaksi tetap aman.',
        package: rows[0],
      });
    }

    const { rows } = await pool.query(
      'DELETE FROM packages WHERE id = $1 AND store_id = $2 RETURNING id, name',
      [packageId, storeId]
    );
    if (!rows[0]) return res.status(404).json({ message: 'Paket tidak ditemukan' });

    res.json({ deleted: true, message: `Paket "${rows[0].name}" berhasil dihapus.` });
  } catch (err) {
    console.error('Gagal menghapus paket toko:', err);
    res.status(500).json({ message: 'Gagal menghapus paket cuci' });
  }
});

// Admin Reset / Ganti Password Pemilik Toko
router.patch('/owners/:userId/reset-password', async (req, res) => {
  const { new_password } = req.body;
  if (!new_password || new_password.length < 6) {
    return res.status(400).json({ message: 'Password baru minimal 6 karakter' });
  }

  const hash = await bcrypt.hash(new_password, 10);
  const { rows } = await pool.query(
    'UPDATE users SET password_hash = $1 WHERE id = $2 AND role = $3 RETURNING id, name, email',
    [hash, req.params.userId, 'owner']
  );

  if (!rows[0]) {
    return res.status(404).json({ message: 'Pemilik toko tidak ditemukan' });
  }

  res.json({
    message: `Password pemilik toko ${rows[0].email} berhasil direset!`,
    user: rows[0],
  });
});

router.patch('/stores/:id/status', async (req, res) => {
  const { is_verified, is_active } = req.body;
  const { rows } = await pool.query(
    `UPDATE stores 
     SET is_verified = COALESCE($1, is_verified),
         is_active = COALESCE($2, is_active)
     WHERE id = $3 RETURNING *`,
    [is_verified, is_active, req.params.id]
  );
  res.json({ message: 'Status toko berhasil diperbarui', store: rows[0] });
});

// 2. Atur Komisi Default & Komisi Khusus Toko
router.patch('/stores/:id/commission', async (req, res) => {
  const { custom_commission_rate } = req.body;
  const { rows } = await pool.query(
    'UPDATE stores SET custom_commission_rate = $1 WHERE id = $2 RETURNING *',
    [custom_commission_rate, req.params.id]
  );
  res.json({ message: 'Komisi khusus toko berhasil diatur', store: rows[0] });
});

// Hapus toko permanen beserta seluruh data turunannya.
// Akun pemilik & pegawai (tabel users) tetap ada; hanya relasi store_employees yang dihapus.
router.delete('/stores/:id', async (req, res) => {
  const storeId = Number(req.params.id);
  if (!Number.isInteger(storeId) || storeId <= 0) {
    return res.status(400).json({ message: 'ID toko tidak valid' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { rows } = await client.query('SELECT id, name FROM stores WHERE id = $1', [storeId]);
    if (!rows[0]) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Toko tidak ditemukan' });
    }

    // Urutan penting: hapus tabel yang merujuk tabel lain lebih dulu.
    // Tabel yang tidak ada di database dilewati (delIfExists), jadi tidak error "relation does not exist".
    const orderIds = 'SELECT id FROM orders WHERE store_id = $1';

    const delIfExists = async (table, sql) => {
      const { rows: chk } = await client.query('SELECT to_regclass($1) AS t', [`public.${table}`]);
      if (chk[0].t) await client.query(sql, [storeId]);
    };

    // Data turunan pesanan
    await delIfExists('order_chats', `DELETE FROM order_chats WHERE order_id IN (${orderIds})`);
    await delIfExists('order_proof_photos', `DELETE FROM order_proof_photos WHERE order_id IN (${orderIds})`);
    await delIfExists('order_assignments', `DELETE FROM order_assignments WHERE order_id IN (${orderIds})`);
    await delIfExists('complaints', `DELETE FROM complaints WHERE order_id IN (${orderIds})`);
    await delIfExists('reviews', `DELETE FROM reviews WHERE store_id = $1 OR order_id IN (${orderIds})`);
    await delIfExists('orders', 'DELETE FROM orders WHERE store_id = $1');

    // Data turunan toko
    await delIfExists('withdrawals', 'DELETE FROM withdrawals WHERE store_id = $1');
    await delIfExists('store_employees', 'DELETE FROM store_employees WHERE store_id = $1');
    await delIfExists('packages', 'DELETE FROM packages WHERE store_id = $1');
    await delIfExists('store_schedules', 'DELETE FROM store_schedules WHERE store_id = $1');
    await delIfExists('store_service_methods', 'DELETE FROM store_service_methods WHERE store_id = $1');

    await client.query('DELETE FROM stores WHERE id = $1', [storeId]);

    await client.query('COMMIT');
    res.json({ message: `Toko ${rows[0].name} berhasil dihapus permanen` });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error(error);
    res.status(500).json({ message: 'Gagal menghapus toko' });
  } finally {
    client.release();
  }
});

router.get('/settings', async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM system_settings');
  res.json({ settings: rows });
});

router.put('/settings', async (req, res) => {
  const { key, value } = req.body;
  const { rows } = await pool.query(
    `INSERT INTO system_settings (key, value) VALUES ($1, $2)
     ON CONFLICT (key) DO UPDATE SET value = $2 RETURNING *`,
    [key, value]
  );
  res.json({ message: 'Pengaturan sistem berhasil disimpan', setting: rows[0] });
});

// 3. Proses Penarikan Saldo Toko (Withdrawal)
router.get('/withdrawals', async (req, res) => {
  const { rows } = await pool.query(`
    SELECT w.*, s.name as store_name, u.name as owner_name, u.email as owner_email
    FROM withdrawals w
    JOIN stores s ON w.store_id = s.id
    JOIN users u ON s.owner_id = u.id
    ORDER BY w.id DESC
  `);
  res.json({ withdrawals: rows });
});

router.patch('/withdrawals/:id', async (req, res) => {
  const { status, admin_notes } = req.body;
  if (!['approved', 'rejected'].includes(status)) {
    return res.status(400).json({ message: 'Status tidak valid' });
  }

  const { rows: wRows } = await pool.query('SELECT * FROM withdrawals WHERE id = $1', [req.params.id]);
  if (!wRows[0]) return res.status(404).json({ message: 'Pengajuan tidak ditemukan' });
  const withdrawal = wRows[0];

  if (status === 'rejected' && withdrawal.status === 'pending') {
    await pool.query('UPDATE stores SET balance = balance + $1 WHERE id = $2', [
      withdrawal.amount,
      withdrawal.store_id,
    ]);
  }

  const { rows } = await pool.query(
    `UPDATE withdrawals 
     SET status = $1, admin_notes = $2, processed_by_admin_id = $3, processed_at = NOW()
     WHERE id = $4 RETURNING *`,
    [status, admin_notes || null, req.user.id, req.params.id]
  );

  res.json({ message: `Penarikan saldo ${status}`, withdrawal: rows[0] });
});

// 4. Komplain & Refund
router.get('/complaints', async (req, res) => {
  const { rows } = await pool.query(`
    SELECT c.*, o.order_code, o.total_amount, u.name as customer_name, s.name as store_name
    FROM complaints c
    JOIN orders o ON c.order_id = o.id
    JOIN users u ON c.customer_id = u.id
    JOIN stores s ON o.store_id = s.id
    ORDER BY c.id DESC
  `);
  res.json({ complaints: rows });
});

router.patch('/complaints/:id/resolve', async (req, res) => {
  const { status, refund_amount, admin_notes } = req.body;

  const { rows: cRows } = await pool.query('SELECT * FROM complaints WHERE id = $1', [req.params.id]);
  if (!cRows[0]) return res.status(404).json({ message: 'Komplain tidak ditemukan' });
  const complaint = cRows[0];

  if (status === 'refunded' && parseFloat(refund_amount) > 0) {
    await pool.query("UPDATE orders SET payment_status = 'refunded', order_status = 'refunded' WHERE id = $1", [
      complaint.order_id,
    ]);
  }

  const { rows } = await pool.query(
    `UPDATE complaints 
     SET status = $1, refund_amount = COALESCE($2, refund_amount), admin_notes = $3, resolved_by_admin_id = $4, resolved_at = NOW()
     WHERE id = $5 RETURNING *`,
    [status, refund_amount || 0, admin_notes || null, req.user.id, req.params.id]
  );

  res.json({ message: 'Komplain berhasil diselesaikan', complaint: rows[0] });
});

// 5. Laporan Platform: Pendapatan, Jumlah Pesanan, Toko Teratas
router.get('/reports/dashboard', async (req, res) => {
  const { rows: stats } = await pool.query(`
    SELECT 
      COUNT(*) as total_orders,
      COALESCE(SUM(total_amount), 0) as total_gross_gmv,
      COALESCE(SUM(platform_fee), 0) as total_platform_revenue
    FROM orders
    WHERE payment_status = 'paid'
  `);

  const { rows: topStores } = await pool.query(`
    SELECT s.id, s.name, COUNT(o.id) as total_orders, COALESCE(AVG(r.rating), 0) as avg_rating
    FROM stores s
    LEFT JOIN orders o ON s.id = o.store_id AND o.payment_status = 'paid'
    LEFT JOIN reviews r ON s.id = r.store_id
    GROUP BY s.id
    ORDER BY total_orders DESC, avg_rating DESC
    LIMIT 5
  `);

  res.json({
    summary: stats[0],
    top_stores: topStores,
  });
});

export default router;