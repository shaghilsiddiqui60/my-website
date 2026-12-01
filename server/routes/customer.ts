import express from 'express';
import {
  hashPassword,
  requireAuth,
  signToken,
  verifyPassword,
  type AuthenticatedRequest,
} from '../auth.ts';
import { db } from '../db.ts';
import { normalizePhoneDigits, serializeProduct, type ProductRow } from '../helpers.ts';

export const customerRouter = express.Router();

customerRouter.post('/auth/register', (req, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (name.length < 2) {
    res.status(400).json({ error: 'Please enter your full name.' });
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  if (normalizePhoneDigits(phone).length < 10) {
    res.status(400).json({ error: 'Please enter a valid 10-digit phone number.' });
    return;
  }
  if (password.length < 8) {
    res.status(400).json({ error: 'Password must be at least 8 characters long.' });
    return;
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }

  const passwordHash = hashPassword(password);
  const result = db
    .prepare('INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, ?)')
    .run(name, email, phone, passwordHash, 'customer');

  const userId = Number(result.lastInsertRowid);
  const token = signToken({ id: userId, email, name, role: 'customer' });

  res.status(201).json({
    token,
    user: { id: userId, name, email, phone, role: 'customer' },
  });
});

customerRouter.post('/auth/login', (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }

  const user = db
    .prepare('SELECT id, name, email, phone, password_hash, role FROM users WHERE email = ?')
    .get(email) as
    | { id: number; name: string; email: string; phone: string; password_hash: string; role: 'customer' | 'admin' }
    | undefined;

  if (!user || !verifyPassword(password, user.password_hash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const token = signToken({ id: user.id, email: user.email, name: user.name, role: user.role });
  res.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    },
  });
});

customerRouter.post('/auth/reset-password', (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const phone = typeof req.body?.phone === 'string' ? normalizePhoneDigits(req.body.phone) : '';
  const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

  if (!email || phone.length < 10) {
    res.status(400).json({ error: 'Please provide your registered email and 10-digit phone number.' });
    return;
  }
  if (newPassword.length < 8) {
    res.status(400).json({ error: 'New password must be at least 8 characters long.' });
    return;
  }

  const user = db
    .prepare('SELECT id, phone FROM users WHERE email = ?')
    .get(email) as { id: number; phone: string } | undefined;

  if (!user || normalizePhoneDigits(user.phone) !== phone) {
    res.status(400).json({ error: 'Account verification failed. Email and registered phone do not match.' });
    return;
  }

  const newHash = hashPassword(newPassword);
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(newHash, user.id);

  res.json({ ok: true, message: 'Password updated successfully. You may now sign in.' });
});

customerRouter.get('/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
  if (req.user?.role === 'admin') {
    res.json({ user: req.user });
    return;
  }
  const user = db
    .prepare('SELECT id, name, email, phone, role, created_at FROM users WHERE id = ?')
    .get(req.user!.id);
  if (!user) {
    res.status(404).json({ error: 'Account not found.' });
    return;
  }
  res.json({ user });
});

customerRouter.patch('/auth/profile', requireAuth, (req: AuthenticatedRequest, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';

  if (name.length < 2 || normalizePhoneDigits(phone).length < 10) {
    res.status(400).json({ error: 'Valid name and 10-digit phone number are required.' });
    return;
  }

  db.prepare('UPDATE users SET name = ?, phone = ? WHERE id = ?').run(name, phone, req.user!.id);
  const updated = db
    .prepare('SELECT id, name, email, phone, role FROM users WHERE id = ?')
    .get(req.user!.id);
  res.json({ user: updated });
});

customerRouter.get('/account/addresses', requireAuth, (req: AuthenticatedRequest, res) => {
  const addresses = db
    .prepare('SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC')
    .all(req.user!.id);
  res.json({ addresses });
});

customerRouter.post('/account/addresses', requireAuth, (req: AuthenticatedRequest, res) => {
  const { label, full_name, phone, address_line, city, district, state, pin_code, is_default } = req.body as Record<string, unknown>;
  const fullNameStr = typeof full_name === 'string' ? full_name.trim() : '';
  const phoneStr = typeof phone === 'string' ? phone.trim() : '';
  const addrStr = typeof address_line === 'string' ? address_line.trim() : '';
  const cityStr = typeof city === 'string' ? city.trim() : '';
  const distStr = typeof district === 'string' ? district.trim() : '';
  const stateStr = typeof state === 'string' ? state.trim() : '';
  const pinStr = typeof pin_code === 'string' ? pin_code.trim() : '';

  if (!fullNameStr || normalizePhoneDigits(phoneStr).length < 10 || !addrStr || !cityStr || !distStr || !stateStr || !/^\d{6}$/.test(pinStr)) {
    res.status(400).json({ error: 'Please complete all address fields including a valid 6-digit PIN code.' });
    return;
  }

  if (is_default) {
    db.prepare('UPDATE addresses SET is_default = 0 WHERE user_id = ?').run(req.user!.id);
  }

  const result = db
    .prepare(
      `INSERT INTO addresses (user_id, label, full_name, phone, address_line, city, district, state, pin_code, is_default)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      req.user!.id,
      typeof label === 'string' && label.trim() ? label.trim() : 'Home',
      fullNameStr,
      phoneStr,
      addrStr,
      cityStr,
      distStr,
      stateStr,
      pinStr,
      is_default ? 1 : 0
    );

  const created = db.prepare('SELECT * FROM addresses WHERE id = ?').get(Number(result.lastInsertRowid));
  res.status(201).json({ address: created });
});

customerRouter.delete('/account/addresses/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT id FROM addresses WHERE id = ? AND user_id = ?').get(id, req.user!.id);
  if (!existing) {
    res.status(404).json({ error: 'Address not found.' });
    return;
  }
  db.prepare('DELETE FROM addresses WHERE id = ? AND user_id = ?').run(id, req.user!.id);
  res.json({ ok: true });
});

customerRouter.get('/account/orders', requireAuth, (req: AuthenticatedRequest, res) => {
  const rows = db
    .prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC')
    .all(req.user!.id) as Array<Record<string, unknown>>;

  const orders = rows.map((r) => ({
    ...r,
    items: JSON.parse(String(r.items_json || '[]')),
  }));

  res.json({ orders });
});

customerRouter.get('/account/wishlist', requireAuth, (req: AuthenticatedRequest, res) => {
  const rows = db
    .prepare(
      `SELECT p.* FROM wishlist w
       JOIN products p ON p.id = w.product_id
       WHERE w.user_id = ? AND p.is_active = 1
       ORDER BY w.created_at DESC`
    )
    .all(req.user!.id) as unknown as ProductRow[];

  res.json({
    products: rows.map(serializeProduct),
    productIds: rows.map((r) => r.id),
  });
});

customerRouter.post('/account/wishlist', requireAuth, (req: AuthenticatedRequest, res) => {
  const productId = Number(req.body?.productId);
  if (!productId) {
    res.status(400).json({ error: 'Product ID required.' });
    return;
  }
  const prod = db.prepare('SELECT id FROM products WHERE id = ? AND is_active = 1').get(productId);
  if (!prod) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }

  const existing = db
    .prepare('SELECT id FROM wishlist WHERE user_id = ? AND product_id = ?')
    .get(req.user!.id, productId);

  if (existing) {
    db.prepare('DELETE FROM wishlist WHERE user_id = ? AND product_id = ?').run(req.user!.id, productId);
    res.json({ saved: false });
  } else {
    db.prepare('INSERT INTO wishlist (user_id, product_id) VALUES (?, ?)').run(req.user!.id, productId);
    res.json({ saved: true });
  }
});

customerRouter.post('/products/:id/reviews', requireAuth, (req: AuthenticatedRequest, res) => {
  const productId = Number(req.params.id);
  const rating = Number(req.body?.rating);
  const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
  const comment = typeof req.body?.comment === 'string' ? req.body.comment.trim() : '';
  const city = typeof req.body?.city === 'string' ? req.body.city.trim() : '';

  if (!productId || !(rating >= 1 && rating <= 5) || comment.length < 6) {
    res.status(400).json({ error: 'Please select a star rating (1–5) and write a review.' });
    return;
  }

  const prod = db.prepare('SELECT id FROM products WHERE id = ? AND is_active = 1').get(productId);
  if (!prod) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }

  const userOrders = db
    .prepare("SELECT items_json FROM orders WHERE user_id = ? AND order_status != 'Cancelled'")
    .all(req.user!.id) as Array<{ items_json: string }>;

  let isVerifiedPurchase = 0;
  for (const o of userOrders) {
    try {
      const items = JSON.parse(o.items_json) as Array<{ productId: number }>;
      if (items.some((i) => Number(i.productId) === productId)) {
        isVerifiedPurchase = 1;
        break;
      }
    } catch {
      // ignore parse errors
    }
  }

  const result = db
    .prepare(
      `INSERT INTO reviews (product_id, user_id, author_name, author_city, rating, title, comment, is_verified_purchase, is_approved)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`
    )
    .run(productId, req.user!.id, req.user!.name, city, Math.round(rating), title, comment, isVerifiedPurchase);

  const created = db.prepare('SELECT * FROM reviews WHERE id = ?').get(Number(result.lastInsertRowid));
  res.status(201).json({ review: created });
});
