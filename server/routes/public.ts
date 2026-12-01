import express from 'express';
import { db } from '../db.ts';
import {
  evaluateCouponOnItems,
  getActiveOffers,
  getSettingsMap,
  normalizePhoneDigits,
  serializeProduct,
  type ProductRow,
} from '../helpers.ts';

export const publicRouter = express.Router();

publicRouter.get('/health', (_req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

publicRouter.get('/storefront', (_req, res) => {
  const settings = getSettingsMap();
  const categories = db
    .prepare('SELECT * FROM categories WHERE is_active = 1 ORDER BY sort_order ASC, id ASC')
    .all();
  const banners = db
    .prepare('SELECT * FROM banners WHERE is_active = 1 ORDER BY sort_order ASC, id ASC')
    .all();
  const allProducts = (
    db.prepare('SELECT * FROM products WHERE is_active = 1 ORDER BY id DESC').all() as unknown as ProductRow[]
  ).map(serializeProduct);
  const activeOffers = getActiveOffers();
  const homeReviews = db
    .prepare(
      `SELECT r.*, p.name as product_name, p.slug as product_slug
       FROM reviews r
       JOIN products p ON p.id = r.product_id
       WHERE r.is_approved = 1 AND r.show_on_home = 1
       ORDER BY r.created_at DESC
       LIMIT 6`
    )
    .all();

  res.json({
    settings,
    categories,
    banners,
    offers: activeOffers,
    newArrivals: allProducts.filter((p) => p.is_new_arrival).slice(0, 6),
    trending: allProducts.filter((p) => p.is_trending).slice(0, 6),
    bestSellers: allProducts.filter((p) => p.is_best_seller).slice(0, 6),
    products: allProducts,
    reviews: homeReviews,
  });
});

publicRouter.get('/products', (req, res) => {
  const category = typeof req.query.category === 'string' ? req.query.category.trim().toLowerCase() : '';
  const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
  const sort = typeof req.query.sort === 'string' ? req.query.sort : 'featured';
  const tag = typeof req.query.tag === 'string' ? req.query.tag : '';
  const inStock = req.query.inStock === 'true';

  const rows = db.prepare('SELECT * FROM products WHERE is_active = 1 ORDER BY id DESC').all() as unknown as ProductRow[];
  let items = rows.map(serializeProduct);

  if (category && category !== 'all') {
    items = items.filter(
      (p) =>
        p.category_slug.toLowerCase() === category ||
        p.categories.some((c) => c.toLowerCase() === category)
    );
  }

  if (tag === 'new_arrival') items = items.filter((p) => p.is_new_arrival);
  if (tag === 'trending') items = items.filter((p) => p.is_trending);
  if (tag === 'best_seller') items = items.filter((p) => p.is_best_seller);
  if (inStock) items = items.filter((p) => p.stock > 0);

  if (search) {
    items = items.filter(
      (p) =>
        p.name.toLowerCase().includes(search) ||
        p.description.toLowerCase().includes(search) ||
        p.sku.toLowerCase().includes(search) ||
        p.category_slug.toLowerCase().includes(search)
    );
  }

  if (sort === 'price_asc') {
    items.sort((a, b) => a.effective_price - b.effective_price);
  } else if (sort === 'price_desc') {
    items.sort((a, b) => b.effective_price - a.effective_price);
  } else if (sort === 'newest') {
    items.sort((a, b) => b.id - a.id);
  }

  res.json({ products: items });
});

publicRouter.get('/products/:slug', (req, res) => {
  const slug = req.params.slug;
  const row = db
    .prepare('SELECT * FROM products WHERE slug = ? AND is_active = 1')
    .get(slug) as ProductRow | undefined;

  if (!row) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }

  const product = serializeProduct(row);
  const reviews = db
    .prepare(
      `SELECT id, product_id, author_name, author_city, rating, title, comment, is_verified_purchase, created_at
       FROM reviews
       WHERE product_id = ? AND is_approved = 1
       ORDER BY created_at DESC`
    )
    .all(row.id) as Array<{ rating: number }>;

  const avgRating =
    reviews.length > 0
      ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1))
      : 0;

  const relatedRows = db
    .prepare('SELECT * FROM products WHERE is_active = 1 AND id != ? ORDER BY is_best_seller DESC, id DESC LIMIT 12')
    .all(row.id) as unknown as ProductRow[];

  const related = relatedRows
    .map(serializeProduct)
    .filter(
      (p) =>
        p.category_slug === product.category_slug ||
        p.categories.some((c) => product.categories.includes(c))
    )
    .slice(0, 4);

  res.json({
    product,
    reviews,
    ratingSummary: { average: avgRating, count: reviews.length },
    related,
  });
});

publicRouter.get('/offers', (_req, res) => {
  const offers = getActiveOffers();
  res.json({ offers });
});

publicRouter.post('/offers/validate-coupon', (req, res) => {
  const { couponCode, items } = req.body as {
    couponCode?: string;
    items?: Array<{ productId: number; quantity: number }>;
  };

  if (!couponCode || !Array.isArray(items) || items.length === 0) {
    res.status(400).json({ error: 'Coupon code and cart items are required.' });
    return;
  }

  const resolved: Array<{ product: ProductRow; quantity: number; unitPrice: number }> = [];
  for (const entry of items) {
    const prod = db
      .prepare('SELECT * FROM products WHERE id = ? AND is_active = 1')
      .get(Number(entry.productId)) as ProductRow | undefined;
    if (!prod) continue;
    const qty = Math.max(1, Math.floor(Number(entry.quantity) || 1));
    resolved.push({
      product: prod,
      quantity: qty,
      unitPrice: prod.discounted_price ?? prod.regular_price,
    });
  }

  const result = evaluateCouponOnItems(couponCode, resolved);
  if (!result.valid) {
    res.status(400).json({ error: result.reason });
    return;
  }

  res.json({
    valid: true,
    couponCode: result.offer?.coupon_code,
    discountAmount: result.discountAmount,
    offerTitle: result.offer?.title,
  });
});

publicRouter.get('/orders/track', (req, res) => {
  const orderCode = typeof req.query.orderCode === 'string' ? req.query.orderCode.trim().toUpperCase() : '';
  const phone = typeof req.query.phone === 'string' ? normalizePhoneDigits(req.query.phone) : '';

  if (!orderCode || phone.length < 10) {
    res.status(400).json({ error: 'Please enter a valid Order ID and 10-digit phone number.' });
    return;
  }

  const order = db
    .prepare('SELECT * FROM orders WHERE UPPER(order_code) = ?')
    .get(orderCode) as Record<string, unknown> | undefined;

  if (!order || normalizePhoneDigits(String(order.customer_phone || '')) !== phone) {
    res.status(404).json({ error: 'No matching order found for the provided Order ID and phone number.' });
    return;
  }

  res.json({
    order: {
      order_code: order.order_code,
      customer_name: order.customer_name,
      city: order.city,
      state: order.state,
      items: JSON.parse(String(order.items_json || '[]')),
      subtotal: order.subtotal,
      discount_amount: order.discount_amount,
      delivery_fee: order.delivery_fee,
      total_amount: order.total_amount,
      payment_method: order.payment_method,
      payment_status: order.payment_status,
      order_status: order.order_status,
      created_at: order.created_at,
      updated_at: order.updated_at,
    },
  });
});

publicRouter.post('/newsletter', (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  try {
    db.prepare('INSERT OR IGNORE INTO newsletter_subscribers (email) VALUES (?)').run(email);
    res.json({ ok: true, message: 'Thank you for subscribing to Nahid Fashion Designer.' });
  } catch {
    res.status(500).json({ error: 'Unable to subscribe right now.' });
  }
});

publicRouter.post('/contact', (req, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
  const subject = typeof req.body?.subject === 'string' ? req.body.subject.trim() : 'Atelier Inquiry';
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

  if (name.length < 2 || normalizePhoneDigits(phone).length < 10 || message.length < 5) {
    res.status(400).json({ error: 'Please provide your name, a valid 10-digit phone number, and your message.' });
    return;
  }

  db.prepare(
    'INSERT INTO contact_messages (name, phone, email, subject, message) VALUES (?, ?, ?, ?, ?)'
  ).run(name, phone, email, subject, message);

  res.status(201).json({
    ok: true,
    message: 'Your inquiry has been received by our atelier in Kasba Kandhala. We will respond shortly.',
  });
});
