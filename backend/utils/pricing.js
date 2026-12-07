import { pool } from '../db.js';

export const SERVICE_METHODS = ['home_service', 'pickup_delivery', 'self_service'];

const DEFAULT_FEES = {
  home_service: { percent: 10, flat: 0 },
  pickup_delivery: { percent: 10, flat: 0 },
  self_service: { percent: 5, flat: 0 },
};

const toNum = (val, fallback = 0) => {
  if (val === null || val === undefined || val === '') return fallback;
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
};

/**
 * Ambil pengaturan komisi markup global platform per metode layanan dari system_settings.
 */
export async function getGlobalPlatformFees(db = pool) {
  const { rows } = await db.query(
    `SELECT key, value FROM system_settings
     WHERE key LIKE 'platform_fee_%' OR key = 'default_commission_rate'`
  );
  const map = {};
  rows.forEach((r) => {
    map[r.key] = r.value;
  });

  const legacyDefaultPct = toNum(map.default_commission_rate, 10);

  const fees = {};
  for (const method of SERVICE_METHODS) {
    const pctKey = `platform_fee_${method}_pct`;
    const flatKey = `platform_fee_${method}_flat`;
    fees[method] = {
      percent:
        map[pctKey] !== undefined
          ? Math.max(0, toNum(map[pctKey], DEFAULT_FEES[method].percent))
          : method === 'self_service'
          ? DEFAULT_FEES.self_service.percent
          : legacyDefaultPct,
      flat: Math.max(0, Math.round(toNum(map[flatKey], DEFAULT_FEES[method].flat))),
    };
  }
  return fees;
}

/**
 * Resolusi aturan komisi markup efektif untuk sebuah toko (custom per toko -> legacy -> global).
 */
export function resolveStoreFeeConfig(store, globalFees) {
  const custom =
    store?.custom_platform_fees && typeof store.custom_platform_fees === 'object'
      ? store.custom_platform_fees
      : null;

  const hasLegacyCustom =
    store?.custom_commission_rate !== null &&
    store?.custom_commission_rate !== undefined &&
    store?.custom_commission_rate !== '';

  const resolved = {};
  for (const method of SERVICE_METHODS) {
    const g = globalFees?.[method] || DEFAULT_FEES[method];
    const cm = custom?.[method];
    const hasCustomPct = cm && cm.percent !== null && cm.percent !== undefined && cm.percent !== '';
    const hasCustomFlat = cm && cm.flat !== null && cm.flat !== undefined && cm.flat !== '';

    if (hasCustomPct || hasCustomFlat) {
      resolved[method] = {
        percent: hasCustomPct ? Math.max(0, toNum(cm.percent, g.percent)) : g.percent,
        flat: hasCustomFlat ? Math.max(0, Math.round(toNum(cm.flat, g.flat))) : g.flat,
        is_custom: true,
      };
    } else if (hasLegacyCustom) {
      resolved[method] = {
        percent: Math.max(0, toNum(store.custom_commission_rate, g.percent)),
        flat: 0,
        is_custom: true,
      };
    } else {
      resolved[method] = {
        percent: g.percent,
        flat: g.flat,
        is_custom: false,
      };
    }
  }
  return resolved;
}

/**
 * Ambil harga bersih yang diatur toko untuk paket, metode, dan jenis kendaraan tertentu.
 */
export function getPackageBasePrice(pkg, method, vehicleType) {
  const m = SERVICE_METHODS.includes(method) ? method : 'home_service';
  const isMoto = vehicleType === 'motor';
  const methodCol = isMoto ? `price_motorcycle_${m}` : `price_car_${m}`;
  const fallbackCol = isMoto ? 'price_motorcycle' : 'price_car';

  const raw = pkg?.[methodCol] ?? pkg?.[fallbackCol] ?? 0;
  return Math.max(0, Math.round(toNum(raw, 0)));
}

/**
 * Hitung markup komisi platform di atas harga bersih toko.
 * Toko tetap menerima 100% harga bersih; pelanggan membayar harga bersih + markup platform.
 */
export function calculateMarkup(basePrice, feeRule) {
  const base = Math.max(0, Math.round(toNum(basePrice, 0)));
  const percent = Math.max(0, toNum(feeRule?.percent, 0));
  const flat = Math.max(0, Math.round(toNum(feeRule?.flat, 0)));
  const platformFee = Math.round(base * (percent / 100)) + flat;
  const customerPrice = base + platformFee;

  return {
    base_price: base,
    percent,
    flat,
    platform_fee: platformFee,
    customer_price: customerPrice,
  };
}

/**
 * Bangun matriks harga per metode untuk sebuah paket.
 * - includeBreakdown = false (untuk pelanggan publik): hanya menampilkan harga final pelanggan.
 * - includeBreakdown = true (untuk pemilik toko & admin): menampilkan harga bersih toko, markup, dan harga tayang.
 */
export function enrichPackageWithPricing(pkg, feeConfig, { includeBreakdown = false } = {}) {
  const pricing = {};
  for (const method of SERVICE_METHODS) {
    const rule = feeConfig[method];
    const mobilCalc = calculateMarkup(getPackageBasePrice(pkg, method, 'mobil'), rule);
    const motorCalc = calculateMarkup(getPackageBasePrice(pkg, method, 'motor'), rule);

    pricing[method] = includeBreakdown
      ? { mobil: mobilCalc, motor: motorCalc }
      : {
          mobil: mobilCalc.customer_price,
          motor: motorCalc.customer_price,
        };
  }

  return {
    ...pkg,
    pricing,
  };
}

/**
 * Hitung angka finansial final untuk pembuatan pesanan (checkout).
 * Invariant: totalAmount === storeEarnings + platformFee
 */
export function calculateOrderFinancials({ pkg, store, method, vehicleType, distanceKm, globalFees }) {
  const m = SERVICE_METHODS.includes(method) ? method : 'home_service';
  const feeConfig = resolveStoreFeeConfig(store, globalFees);
  const feeRule = feeConfig[m];

  const basePrice = getPackageBasePrice(pkg, m, vehicleType);
  const markup = calculateMarkup(basePrice, feeRule);

  const deliveryFee =
    m === 'self_service' ? 0 : Math.round(toNum(distanceKm, 0) * toNum(store.delivery_fee_per_km, 0));

  const customerPackagePrice = markup.customer_price;
  const platformFee = markup.platform_fee;
  // Toko terima 100% harga bersih paket + 100% ongkir
  const storeEarnings = basePrice + deliveryFee;
  // Pelanggan bayar harga tayang paket (sudah termasuk markup) + ongkir
  const totalAmount = customerPackagePrice + deliveryFee;

  return {
    basePrice,
    commissionRate: markup.percent,
    flatFee: markup.flat,
    platformFee,
    customerPackagePrice,
    deliveryFee,
    storeEarnings,
    totalAmount,
  };
}

/**
 * Validasi & normalisasi payload custom_platform_fees dari Admin.
 * Mengembalikan null bila seluruh metode kosong (reset ke global).
 */
export function normalizeCustomPlatformFees(input) {
  if (!input || typeof input !== 'object') return null;
  const out = {};
  let hasAny = false;

  for (const method of SERVICE_METHODS) {
    const entry = input[method];
    if (!entry || typeof entry !== 'object') continue;

    const rawPct = entry.percent;
    const rawFlat = entry.flat;
    const pct = rawPct === '' || rawPct === null || rawPct === undefined ? null : Number(rawPct);
    const flat = rawFlat === '' || rawFlat === null || rawFlat === undefined ? null : Number(rawFlat);

    if (pct !== null && (!Number.isFinite(pct) || pct < 0 || pct > 100)) {
      throw new Error(`Komisi persentase untuk ${method} harus antara 0% sampai 100%`);
    }
    if (flat !== null && (!Number.isFinite(flat) || flat < 0)) {
      throw new Error(`Nominal komisi tetap untuk ${method} tidak boleh negatif`);
    }

    if (pct !== null || flat !== null) {
      out[method] = {
        percent: pct,
        flat: flat !== null ? Math.round(flat) : null,
      };
      hasAny = true;
    }
  }

  return hasAny ? out : null;
}
