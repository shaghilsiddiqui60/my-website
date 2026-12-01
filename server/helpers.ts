import { db } from './db.ts';

export interface OfferRow {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  offer_type: string;
  discount_type: string;
  discount_value: number;
  min_order_amount: number;
  coupon_code: string | null;
  applicable_category: string | null;
  banner_image: string | null;
  starts_at: string;
  expires_at: string;
  is_active: number;
  created_at: string;
}

export interface ProductRow {
  id: number;
  name: string;
  slug: string;
  sku: string;
  category_slug: string;
  categories_json: string;
  description: string;
  fabric_care: string;
  regular_price: number;
  discounted_price: number | null;
  sizes_json: string;
  colors_json: string;
  images_json: string;
  stock: number;
  is_new_arrival: number;
  is_trending: number;
  is_best_seller: number;
  is_active: number;
  created_at: string;
}

export function serializeProduct(row: ProductRow) {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    sku: row.sku,
    category_slug: row.category_slug,
    categories: safeJsonArray(row.categories_json),
    description: row.description,
    fabric_care: row.fabric_care,
    regular_price: row.regular_price,
    discounted_price: row.discounted_price,
    effective_price: row.discounted_price ?? row.regular_price,
    sizes: safeJsonArray(row.sizes_json),
    colors: safeJsonArray(row.colors_json),
    images: safeJsonArray(row.images_json),
    stock: row.stock,
    is_new_arrival: Boolean(row.is_new_arrival),
    is_trending: Boolean(row.is_trending),
    is_best_seller: Boolean(row.is_best_seller),
    is_active: Boolean(row.is_active),
    created_at: row.created_at,
  };
}

export function safeJsonArray(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export function getSettingsMap(): Record<string, string> {
  const rows = db.prepare('SELECT key, value FROM site_settings').all() as Array<{ key: string; value: string }>;
  const map: Record<string, string> = {};
  for (const r of rows) {
    map[r.key] = r.value;
  }
  return map;
}

export function getActiveOffers(): OfferRow[] {
  const rows = db.prepare('SELECT * FROM offers WHERE is_active = 1 ORDER BY expires_at ASC').all() as unknown as OfferRow[];
  const now = Date.now();
  return rows.filter((o) => {
    const start = Date.parse(o.starts_at);
    const end = Date.parse(o.expires_at);
    if (Number.isNaN(end)) return false;
    const started = Number.isNaN(start) ? true : start <= now;
    return started && end > now;
  });
}

export function normalizePhoneDigits(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  return digits.length > 10 ? digits.slice(-10) : digits;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/['"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export interface CartValidationItem {
  productId: number;
  quantity: number;
  size: string;
  color: string;
}

export function evaluateCouponOnItems(
  couponCode: string,
  resolvedItems: Array<{ product: ProductRow; quantity: number; unitPrice: number }>
): { valid: boolean; discountAmount: number; offer?: OfferRow; reason?: string } {
  const code = couponCode.trim().toUpperCase();
  if (!code) return { valid: false, discountAmount: 0, reason: 'Please enter a coupon code.' };

  const activeOffers = getActiveOffers();
  const offer = activeOffers.find((o) => (o.coupon_code || '').toUpperCase() === code);
  if (!offer) {
    return { valid: false, discountAmount: 0, reason: 'Coupon code is invalid or has expired.' };
  }

  const totalSubtotal = resolvedItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  if (totalSubtotal < offer.min_order_amount) {
    return {
      valid: false,
      discountAmount: 0,
      reason: `Minimum order of ₹${offer.min_order_amount.toLocaleString('en-IN')} required for ${code}.`,
    };
  }

  const catTarget = (offer.applicable_category || 'all').toLowerCase();
  const eligibleSubtotal =
    catTarget === 'all'
      ? totalSubtotal
      : resolvedItems
          .filter((item) => {
            const cats = safeJsonArray(item.product.categories_json).map((c) => c.toLowerCase());
            return item.product.category_slug.toLowerCase() === catTarget || cats.includes(catTarget);
          })
          .reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  if (eligibleSubtotal <= 0) {
    return {
      valid: false,
      discountAmount: 0,
      reason: `Coupon ${code} applies only to ${catTarget.replace(/-/g, ' ')} items.`,
    };
  }

  let discountAmount = 0;
  if (offer.discount_type === 'percentage') {
    discountAmount = Math.round((eligibleSubtotal * offer.discount_value) / 100);
  } else {
    discountAmount = Math.min(eligibleSubtotal, Math.round(offer.discount_value));
  }

  return { valid: true, discountAmount, offer };
}
