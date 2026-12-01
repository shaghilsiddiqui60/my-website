import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import {
  hashPassword,
  requireAdmin,
  safeEqualStrings,
  signToken,
  verifyPassword,
} from '../auth.ts';
import { db } from '../db.ts';
import { getSettingsMap, serializeProduct, slugify, type ProductRow } from '../helpers.ts';

export const adminRouter = express.Router();

const uploadsDir = path.resolve(process.cwd(), 'uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

adminRouter.get('/auth/status', (_req, res) => {
  const envConfigured = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
  const adminRow = db.prepare('SELECT id, email, name FROM admin_credentials WHERE id = 1').get() as
    | { id: number; email: string; name: string }
    | undefined;

  res.json({
    envConfigured,
    hasAdminRecord: Boolean(adminRow),
    needsSetup: !envConfigured && !adminRow,
  });
});

adminRouter.post('/auth/claim', (req, res) => {
  const envConfigured = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
  if (envConfigured) {
    res.status(403).json({ error: 'Admin passcode is managed via server environment configuration.' });
    return;
  }

  const existing = db.prepare('SELECT id FROM admin_credentials WHERE id = 1').get();
  if (existing) {
    res.status(409).json({ error: 'Admin account has already been claimed. Please sign in.' });
    return;
  }

  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : 'Atelier Administrator';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: 'Please provide a valid admin email address.' });
    return;
  }
  if (password.length < 8) {
    res.status(400).json({ error: 'Admin password must be at least 8 characters long.' });
    return;
  }

  const passwordHash = hashPassword(password);
  try {
    db.prepare('INSERT INTO admin_credentials (id, email, name, password_hash) VALUES (1, ?, ?, ?)').run(
      email,
      name || 'Atelier Administrator',
      passwordHash
    );
  } catch {
    res.status(409).json({ error: 'Admin account has already been claimed.' });
    return;
  }

  const token = signToken({ id: 0, email, name: name || 'Atelier Administrator', role: 'admin' });
  res.status(201).json({
    token,
    user: { id: 0, email, name: name || 'Atelier Administrator', role: 'admin' },
  });
});

adminRouter.post('/auth/login', (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!password) {
    res.status(400).json({ error: 'Password or admin passcode is required.' });
    return;
  }

  const envPasscode = process.env.ADMIN_PASSCODE?.trim();
  if (envPasscode) {
    if (!safeEqualStrings(password, envPasscode)) {
      res.status(401).json({ error: 'Invalid admin credentials.' });
      return;
    }
    const adminEmail = email || 'admin@nahidfashiondesigner.com';
    const token = signToken({ id: 0, email: adminEmail, name: 'Atelier Administrator', role: 'admin' });
    res.json({
      token,
      user: { id: 0, email: adminEmail, name: 'Atelier Administrator', role: 'admin' },
    });
    return;
  }

  const adminRow = db
    .prepare('SELECT email, name, password_hash FROM admin_credentials WHERE id = 1')
    .get() as { email: string; name: string; password_hash: string } | undefined;

  if (!adminRow) {
    res.status(400).json({ error: 'Admin account has not been set up yet.' });
    return;
  }

  if (email && email !== adminRow.email.toLowerCase()) {
    res.status(401).json({ error: 'Invalid admin email or password.' });
    return;
  }

  if (!verifyPassword(password, adminRow.password_hash)) {
    res.status(401).json({ error: 'Invalid admin email or password.' });
    return;
  }

  const token = signToken({ id: 0, email: adminRow.email, name: adminRow.name, role: 'admin' });
  res.json({
    token,
    user: { id: 0, email: adminRow.email, name: adminRow.name, role: 'admin' },
  });
});

// Protected Admin Routes
adminRouter.use(requireAdmin);

adminRouter.get('/dashboard', (_req, res) => {
  const orderStats = db
    .prepare(
      `SELECT
         COUNT(*) as total_orders,
         COALESCE(SUM(CASE WHEN order_status != 'Cancelled' THEN total_amount ELSE 0 END), 0) as total_revenue,
         SUM(CASE WHEN order_status = 'Pending' THEN 1 ELSE 0 END) as pending_orders,
         SUM(CASE WHEN order_status = 'Delivered' THEN 1 ELSE 0 END) as delivered_orders
       FROM orders`
    )
    .get() as Record<string, number>;

  const productStats = db
    .prepare(
      `SELECT
         COUNT(*) as total_products,
         SUM(CASE WHEN stock <= 3 AND is_active = 1 THEN 1 ELSE 0 END) as low_stock_count
       FROM products`
    )
    .get() as Record<string, number>;

  const customerCount = (db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number }).count;
  const newsletterCount = (
    db.prepare('SELECT COUNT(*) as count FROM newsletter_subscribers').get() as { count: number }
  ).count;
  const activeOffers = db
    .prepare("SELECT COUNT(*) as count FROM offers WHERE is_active = 1 AND datetime(expires_at) > datetime('now')")
    .get() as { count: number };

  const recentOrders = (
    db.prepare('SELECT * FROM orders ORDER BY created_at DESC LIMIT 8').all() as Array<Record<string, unknown>>
  ).map((o) => ({
    ...o,
    items: JSON.parse(String(o.items_json || '[]')),
  }));

  const statusBreakdown = db
    .prepare('SELECT order_status as status, COUNT(*) as count, COALESCE(SUM(total_amount), 0) as value FROM orders GROUP BY order_status')
    .all();

  res.json({
    analytics: {
      totalRevenue: orderStats.total_revenue || 0,
      totalOrders: orderStats.total_orders || 0,
      pendingOrders: orderStats.pending_orders || 0,
      deliveredOrders: orderStats.delivered_orders || 0,
      totalProducts: productStats.total_products || 0,
      lowStockCount: productStats.low_stock_count || 0,
      customerCount,
      newsletterCount,
      activeOffersCount: activeOffers.count || 0,
    },
    statusBreakdown,
    recentOrders,
  });
});

adminRouter.post('/upload', (req, res) => {
  const { dataUrl, filename } = req.body as { dataUrl?: string; filename?: string };
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
    res.status(400).json({ error: 'Valid image file data is required.' });
    return;
  }

  const match = /^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!match) {
    res.status(400).json({ error: 'Only JPG, PNG, and WEBP images are supported.' });
    return;
  }

  const mime = match[1];
  const base64Data = match[2];
  const buffer = Buffer.from(base64Data, 'base64');

  if (buffer.length > 5 * 1024 * 1024) {
    res.status(400).json({ error: 'Image size must be 5MB or less.' });
    return;
  }

  const ext = mime === 'image/png' ? '.png' : mime === 'image/webp' ? '.webp' : '.jpg';
  const safeBase = slugify((filename || 'atelier-image').replace(/\.[^.]+$/, '')) || 'atelier-image';
  const outName = `${safeBase}-${crypto.randomBytes(6).toString('hex')}${ext}`;
  const resolvedOut = path.resolve(uploadsDir, outName);

  if (!resolvedOut.startsWith(uploadsDir + path.sep)) {
    res.status(400).json({ error: 'Invalid upload path.' });
    return;
  }

  fs.writeFileSync(resolvedOut, buffer);
  res.status(201).json({ url: `/uploads/${outName}` });
});

// Products CRUD
adminRouter.get('/products', (_req, res) => {
  const rows = db.prepare('SELECT * FROM products ORDER BY id DESC').all() as unknown as ProductRow[];
  res.json({ products: rows.map(serializeProduct) });
});

adminRouter.post('/products', (req, res) => {
  const body = req.body as Record<string, unknown>;
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const sku = typeof body.sku === 'string' && body.sku.trim() ? body.sku.trim() : `NFD-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
  const categorySlug = typeof body.category_slug === 'string' ? body.category_slug.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const fabricCare = typeof body.fabric_care === 'string' ? body.fabric_care.trim() : '';
  const regularPrice = Number(body.regular_price);
  const discountedPrice = body.discounted_price !== undefined && body.discounted_price !== '' && body.discounted_price !== null ? Number(body.discounted_price) : null;
  const stock = Math.max(0, Math.floor(Number(body.stock) || 0));

  if (name.length < 2 || !categorySlug || !(regularPrice > 0)) {
    res.status(400).json({ error: 'Product name, category, and positive regular price are required.' });
    return;
  }
  if (discountedPrice !== null && (discountedPrice <= 0 || discountedPrice >= regularPrice)) {
    res.status(400).json({ error: 'Discounted price must be positive and lower than regular price.' });
    return;
  }

  let slug = slugify(typeof body.slug === 'string' && body.slug.trim() ? body.slug : name);
  const existingSlug = db.prepare('SELECT id FROM products WHERE slug = ?').get(slug);
  if (existingSlug) {
    slug = `${slug}-${crypto.randomBytes(2).toString('hex')}`;
  }

  const categories = Array.isArray(body.categories) ? body.categories : [categorySlug];
  const sizes = Array.isArray(body.sizes) ? body.sizes : ['S', 'M', 'L', 'XL'];
  const colors = Array.isArray(body.colors) ? body.colors : ['Ivory Gold'];
  const images = Array.isArray(body.images) ? body.images : [];

  const result = db
    .prepare(
      `INSERT INTO products (
        name, slug, sku, category_slug, categories_json, description, fabric_care,
        regular_price, discounted_price, sizes_json, colors_json, images_json,
        stock, is_new_arrival, is_trending, is_best_seller, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      name,
      slug,
      sku,
      categorySlug,
      JSON.stringify(categories),
      description,
      fabricCare,
      regularPrice,
      discountedPrice,
      JSON.stringify(sizes),
      JSON.stringify(colors),
      JSON.stringify(images),
      stock,
      body.is_new_arrival ? 1 : 0,
      body.is_trending ? 1 : 0,
      body.is_best_seller ? 1 : 0,
      body.is_active === false ? 0 : 1
    );

  const created = db.prepare('SELECT * FROM products WHERE id = ?').get(Number(result.lastInsertRowid)) as unknown as ProductRow;
  res.status(201).json({ product: serializeProduct(created) });
});

adminRouter.put('/products/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as ProductRow | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }

  const body = req.body as Record<string, unknown>;
  const name = typeof body.name === 'string' && body.name.trim() ? body.name.trim() : existing.name;
  const sku = typeof body.sku === 'string' && body.sku.trim() ? body.sku.trim() : existing.sku;
  const categorySlug = typeof body.category_slug === 'string' && body.category_slug.trim() ? body.category_slug.trim() : existing.category_slug;
  const description = typeof body.description === 'string' ? body.description.trim() : existing.description;
  const fabricCare = typeof body.fabric_care === 'string' ? body.fabric_care.trim() : existing.fabric_care;
  const regularPrice = body.regular_price !== undefined ? Number(body.regular_price) : existing.regular_price;
  const discountedPrice =
    body.discounted_price === null || body.discounted_price === ''
      ? null
      : body.discounted_price !== undefined
        ? Number(body.discounted_price)
        : existing.discounted_price;
  const stock = body.stock !== undefined ? Math.max(0, Math.floor(Number(body.stock))) : existing.stock;

  const categoriesJson = Array.isArray(body.categories) ? JSON.stringify(body.categories) : existing.categories_json;
  const sizesJson = Array.isArray(body.sizes) ? JSON.stringify(body.sizes) : existing.sizes_json;
  const colorsJson = Array.isArray(body.colors) ? JSON.stringify(body.colors) : existing.colors_json;
  const imagesJson = Array.isArray(body.images) ? JSON.stringify(body.images) : existing.images_json;

  db.prepare(
    `UPDATE products SET
       name = ?, sku = ?, category_slug = ?, categories_json = ?, description = ?,
       fabric_care = ?, regular_price = ?, discounted_price = ?, sizes_json = ?,
       colors_json = ?, images_json = ?, stock = ?, is_new_arrival = ?,
       is_trending = ?, is_best_seller = ?, is_active = ?
     WHERE id = ?`
  ).run(
    name,
    sku,
    categorySlug,
    categoriesJson,
    description,
    fabricCare,
    regularPrice,
    discountedPrice,
    sizesJson,
    colorsJson,
    imagesJson,
    stock,
    body.is_new_arrival !== undefined ? (body.is_new_arrival ? 1 : 0) : existing.is_new_arrival,
    body.is_trending !== undefined ? (body.is_trending ? 1 : 0) : existing.is_trending,
    body.is_best_seller !== undefined ? (body.is_best_seller ? 1 : 0) : existing.is_best_seller,
    body.is_active !== undefined ? (body.is_active ? 1 : 0) : existing.is_active,
    id
  );

  const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as unknown as ProductRow;
  res.json({ product: serializeProduct(updated) });
});

adminRouter.delete('/products/:id', (req, res) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM products WHERE id = ?').run(id);
  res.json({ ok: true });
});

// Categories CRUD
adminRouter.get('/categories', (_req, res) => {
  const categories = db.prepare('SELECT * FROM categories ORDER BY sort_order ASC, id ASC').all();
  res.json({ categories });
});

adminRouter.post('/categories', (req, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const description = typeof req.body?.description === 'string' ? req.body.description.trim() : '';
  const sortOrder = Number(req.body?.sort_order) || 10;
  if (!name) {
    res.status(400).json({ error: 'Category name is required.' });
    return;
  }
  let slug = slugify(typeof req.body?.slug === 'string' && req.body.slug.trim() ? req.body.slug : name);
  if (db.prepare('SELECT id FROM categories WHERE slug = ?').get(slug)) {
    slug = `${slug}-${crypto.randomBytes(2).toString('hex')}`;
  }
  const result = db
    .prepare('INSERT INTO categories (name, slug, description, sort_order, is_active) VALUES (?, ?, ?, ?, 1)')
    .run(name, slug, description, sortOrder);
  const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(Number(result.lastInsertRowid));
  res.status(201).json({ category });
});

adminRouter.put('/categories/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM categories WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Category not found.' });
    return;
  }
  const name = typeof req.body?.name === 'string' && req.body.name.trim() ? req.body.name.trim() : String(existing.name);
  const description = typeof req.body?.description === 'string' ? req.body.description.trim() : String(existing.description || '');
  const sortOrder = req.body?.sort_order !== undefined ? Number(req.body.sort_order) : Number(existing.sort_order);
  const isActive = req.body?.is_active !== undefined ? (req.body.is_active ? 1 : 0) : Number(existing.is_active);

  db.prepare('UPDATE categories SET name = ?, description = ?, sort_order = ?, is_active = ? WHERE id = ?').run(
    name,
    description,
    sortOrder,
    isActive,
    id
  );
  res.json({ category: db.prepare('SELECT * FROM categories WHERE id = ?').get(id) });
});

adminRouter.delete('/categories/:id', (req, res) => {
  db.prepare('DELETE FROM categories WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// Offers & Coupons CRUD
adminRouter.get('/offers', (_req, res) => {
  const offers = db.prepare('SELECT * FROM offers ORDER BY id DESC').all();
  res.json({ offers });
});

adminRouter.post('/offers', (req, res) => {
  const b = req.body as Record<string, unknown>;
  const title = typeof b.title === 'string' ? b.title.trim() : '';
  const subtitle = typeof b.subtitle === 'string' ? b.subtitle.trim() : '';
  const description = typeof b.description === 'string' ? b.description.trim() : '';
  const offerType = typeof b.offer_type === 'string' ? b.offer_type : 'special_discount';
  const discountType = typeof b.discount_type === 'string' ? b.discount_type : 'percentage';
  const discountValue = Number(b.discount_value) || 0;
  const minOrderAmount = Number(b.min_order_amount) || 0;
  const couponCode = typeof b.coupon_code === 'string' && b.coupon_code.trim() ? b.coupon_code.trim().toUpperCase() : null;
  const applicableCategory = typeof b.applicable_category === 'string' && b.applicable_category.trim() ? b.applicable_category.trim() : 'all';
  const bannerImage = typeof b.banner_image === 'string' ? b.banner_image.trim() : '';
  const startsAt = typeof b.starts_at === 'string' && b.starts_at ? b.starts_at : new Date().toISOString();
  const expiresAt = typeof b.expires_at === 'string' && b.expires_at ? b.expires_at : new Date(Date.now() + 14 * 86400000).toISOString();

  if (!title || !description) {
    res.status(400).json({ error: 'Offer title and description are required.' });
    return;
  }

  const result = db
    .prepare(
      `INSERT INTO offers (
        title, subtitle, description, offer_type, discount_type, discount_value,
        min_order_amount, coupon_code, applicable_category, banner_image,
        starts_at, expires_at, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      title,
      subtitle,
      description,
      offerType,
      discountType,
      discountValue,
      minOrderAmount,
      couponCode,
      applicableCategory,
      bannerImage,
      startsAt,
      expiresAt,
      b.is_active === false ? 0 : 1
    );

  res.status(201).json({ offer: db.prepare('SELECT * FROM offers WHERE id = ?').get(Number(result.lastInsertRowid)) });
});

adminRouter.put('/offers/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM offers WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Offer not found.' });
    return;
  }

  const b = req.body as Record<string, unknown>;
  db.prepare(
    `UPDATE offers SET
       title = ?, subtitle = ?, description = ?, offer_type = ?, discount_type = ?,
       discount_value = ?, min_order_amount = ?, coupon_code = ?, applicable_category = ?,
       banner_image = ?, starts_at = ?, expires_at = ?, is_active = ?
     WHERE id = ?`
  ).run(
    typeof b.title === 'string' ? b.title.trim() : String(existing.title),
    typeof b.subtitle === 'string' ? b.subtitle.trim() : String(existing.subtitle || ''),
    typeof b.description === 'string' ? b.description.trim() : String(existing.description),
    typeof b.offer_type === 'string' ? b.offer_type : String(existing.offer_type),
    typeof b.discount_type === 'string' ? b.discount_type : String(existing.discount_type),
    b.discount_value !== undefined ? Number(b.discount_value) : Number(existing.discount_value),
    b.min_order_amount !== undefined ? Number(b.min_order_amount) : Number(existing.min_order_amount),
    b.coupon_code !== undefined ? (String(b.coupon_code).trim().toUpperCase() || null) : (existing.coupon_code ? String(existing.coupon_code) : null),
    typeof b.applicable_category === 'string' ? b.applicable_category : String(existing.applicable_category || 'all'),
    typeof b.banner_image === 'string' ? b.banner_image : String(existing.banner_image || ''),
    typeof b.starts_at === 'string' && b.starts_at ? b.starts_at : String(existing.starts_at),
    typeof b.expires_at === 'string' && b.expires_at ? b.expires_at : String(existing.expires_at),
    b.is_active !== undefined ? (b.is_active ? 1 : 0) : Number(existing.is_active),
    id
  );

  res.json({ offer: db.prepare('SELECT * FROM offers WHERE id = ?').get(id) });
});

adminRouter.delete('/offers/:id', (req, res) => {
  db.prepare('DELETE FROM offers WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// Orders management
adminRouter.get('/orders', (_req, res) => {
  const rows = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all() as Array<Record<string, unknown>>;
  res.json({
    orders: rows.map((o) => ({ ...o, items: JSON.parse(String(o.items_json || '[]')) })),
  });
});

adminRouter.patch('/orders/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM orders WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }

  const allowedStatuses = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
  const nextStatus = typeof req.body?.order_status === 'string' ? req.body.order_status : String(existing.order_status);
  if (!allowedStatuses.includes(nextStatus)) {
    res.status(400).json({ error: 'Invalid order status.' });
    return;
  }

  const nextPaymentStatus =
    typeof req.body?.payment_status === 'string' ? req.body.payment_status : String(existing.payment_status);
  const nextNotes = typeof req.body?.notes === 'string' ? req.body.notes : String(existing.notes || '');

  db.prepare(
    `UPDATE orders SET order_status = ?, payment_status = ?, notes = ?, updated_at = datetime('now') WHERE id = ?`
  ).run(nextStatus, nextPaymentStatus, nextNotes, id);

  const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(id) as Record<string, unknown>;
  res.json({ order: { ...updated, items: JSON.parse(String(updated.items_json || '[]')) } });
});

// Customers overview (PII-safe: excludes password_hash)
adminRouter.get('/customers', (_req, res) => {
  const customers = db
    .prepare(
      `SELECT u.id, u.name, u.email, u.phone, u.created_at,
              COUNT(o.id) as order_count,
              COALESCE(SUM(CASE WHEN o.order_status != 'Cancelled' THEN o.total_amount ELSE 0 END), 0) as total_spent
       FROM users u
       LEFT JOIN orders o ON o.user_id = u.id
       GROUP BY u.id
       ORDER BY u.created_at DESC`
    )
    .all();

  res.json({ customers });
});

// Banners CRUD
adminRouter.get('/banners', (_req, res) => {
  res.json({ banners: db.prepare('SELECT * FROM banners ORDER BY sort_order ASC, id ASC').all() });
});

adminRouter.post('/banners', (req, res) => {
  const b = req.body as Record<string, unknown>;
  const title = typeof b.title === 'string' ? b.title.trim() : '';
  const imageUrl = typeof b.image_url === 'string' ? b.image_url.trim() : '';
  if (!title || !imageUrl) {
    res.status(400).json({ error: 'Banner title and image are required.' });
    return;
  }
  const result = db
    .prepare(
      'INSERT INTO banners (title, subtitle, cta_label, cta_link, image_url, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)'
    )
    .run(
      title,
      typeof b.subtitle === 'string' ? b.subtitle.trim() : '',
      typeof b.cta_label === 'string' && b.cta_label.trim() ? b.cta_label.trim() : 'Shop Now',
      typeof b.cta_link === 'string' && b.cta_link.trim() ? b.cta_link.trim() : '/shop',
      imageUrl,
      Number(b.sort_order) || 1,
      b.is_active === false ? 0 : 1
    );
  res.status(201).json({ banner: db.prepare('SELECT * FROM banners WHERE id = ?').get(Number(result.lastInsertRowid)) });
});

adminRouter.put('/banners/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM banners WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Banner not found.' });
    return;
  }
  const b = req.body as Record<string, unknown>;
  db.prepare(
    'UPDATE banners SET title = ?, subtitle = ?, cta_label = ?, cta_link = ?, image_url = ?, sort_order = ?, is_active = ? WHERE id = ?'
  ).run(
    typeof b.title === 'string' ? b.title.trim() : String(existing.title),
    typeof b.subtitle === 'string' ? b.subtitle.trim() : String(existing.subtitle || ''),
    typeof b.cta_label === 'string' ? b.cta_label.trim() : String(existing.cta_label || 'Shop Now'),
    typeof b.cta_link === 'string' ? b.cta_link.trim() : String(existing.cta_link || '/shop'),
    typeof b.image_url === 'string' ? b.image_url.trim() : String(existing.image_url),
    b.sort_order !== undefined ? Number(b.sort_order) : Number(existing.sort_order),
    b.is_active !== undefined ? (b.is_active ? 1 : 0) : Number(existing.is_active),
    id
  );
  res.json({ banner: db.prepare('SELECT * FROM banners WHERE id = ?').get(id) });
});

adminRouter.delete('/banners/:id', (req, res) => {
  db.prepare('DELETE FROM banners WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// Reviews management
adminRouter.get('/reviews', (_req, res) => {
  const reviews = db
    .prepare(
      `SELECT r.*, p.name as product_name
       FROM reviews r
       LEFT JOIN products p ON p.id = r.product_id
       ORDER BY r.created_at DESC`
    )
    .all();
  res.json({ reviews });
});

adminRouter.patch('/reviews/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM reviews WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Review not found.' });
    return;
  }
  const isApproved = req.body?.is_approved !== undefined ? (req.body.is_approved ? 1 : 0) : Number(existing.is_approved);
  const showOnHome = req.body?.show_on_home !== undefined ? (req.body.show_on_home ? 1 : 0) : Number(existing.show_on_home);
  db.prepare('UPDATE reviews SET is_approved = ?, show_on_home = ? WHERE id = ?').run(isApproved, showOnHome, id);
  res.json({ review: db.prepare('SELECT * FROM reviews WHERE id = ?').get(id) });
});

adminRouter.delete('/reviews/:id', (req, res) => {
  db.prepare('DELETE FROM reviews WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// Site settings & gateway config status
adminRouter.get('/settings', (_req, res) => {
  res.json({
    settings: getSettingsMap(),
    gatewayEnvStatus: {
      razorpayConfigured: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET),
      stripeConfigured: Boolean(process.env.STRIPE_SECRET_KEY),
      adminPasscodeEnvConfigured: Boolean(process.env.ADMIN_PASSCODE),
    },
  });
});

adminRouter.put('/settings', (req, res) => {
  const updates = req.body as Record<string, unknown>;
  if (!updates || typeof updates !== 'object') {
    res.status(400).json({ error: 'Invalid settings payload.' });
    return;
  }

  const allowedKeys = [
    'brand_name',
    'business_address',
    'whatsapp_number',
    'contact_email',
    'opening_hours',
    'announcement_text',
    'about_headline',
    'about_story',
    'instagram_handle',
    'map_embed_url',
    'map_lat',
    'map_lng',
    'free_shipping_threshold',
    'standard_delivery_fee',
    'cod_enabled',
    'cod_max_amount',
  ];

  const upsert = db.prepare('INSERT INTO site_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value');
  for (const key of allowedKeys) {
    if (updates[key] !== undefined) {
      upsert.run(key, String(updates[key]).trim());
    }
  }

  res.json({ settings: getSettingsMap() });
});

// Messages & subscribers
adminRouter.get('/messages', (_req, res) => {
  const messages = db.prepare('SELECT * FROM contact_messages ORDER BY created_at DESC').all();
  const subscribers = db.prepare('SELECT * FROM newsletter_subscribers ORDER BY created_at DESC').all();
  res.json({ messages, subscribers });
});

adminRouter.patch('/messages/:id', (req, res) => {
  const id = Number(req.params.id);
  const status = typeof req.body?.status === 'string' ? req.body.status : 'Reviewed';
  db.prepare('UPDATE contact_messages SET status = ? WHERE id = ?').run(status, id);
  res.json({ ok: true });
});
