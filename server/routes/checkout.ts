import crypto from 'node:crypto';
import express from 'express';
import { attachUser, safeEqualStrings, type AuthenticatedRequest } from '../auth.ts';
import { db } from '../db.ts';
import {
  evaluateCouponOnItems,
  getSettingsMap,
  normalizePhoneDigits,
  type ProductRow,
} from '../helpers.ts';

export const checkoutRouter = express.Router();

checkoutRouter.get('/checkout/config', (_req, res) => {
  const settings = getSettingsMap();
  const razorpayConfigured = Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
  const stripeConfigured = Boolean(process.env.STRIPE_SECRET_KEY);

  res.json({
    codEnabled: settings.cod_enabled !== 'false',
    codMaxAmount: Number(settings.cod_max_amount || 50000),
    freeShippingThreshold: Number(settings.free_shipping_threshold || 4999),
    standardDeliveryFee: Number(settings.standard_delivery_fee || 199),
    razorpayConfigured,
    razorpayKeyId: razorpayConfigured ? process.env.RAZORPAY_KEY_ID : null,
    stripeConfigured,
  });
});

interface CheckoutItemInput {
  productId: number;
  quantity: number;
  size?: string;
  color?: string;
}

checkoutRouter.post('/checkout/create-order', attachUser, async (req: AuthenticatedRequest, res) => {
  const {
    customerName,
    customerEmail,
    customerPhone,
    addressLine,
    city,
    district,
    state,
    pinCode,
    paymentMethod,
    couponCode,
    notes,
    items,
  } = req.body as {
    customerName?: string;
    customerEmail?: string;
    customerPhone?: string;
    addressLine?: string;
    city?: string;
    district?: string;
    state?: string;
    pinCode?: string;
    paymentMethod?: string;
    couponCode?: string;
    notes?: string;
    items?: CheckoutItemInput[];
  };

  const name = (customerName || '').trim();
  const email = (customerEmail || '').trim();
  const phone = (customerPhone || '').trim();
  const address = (addressLine || '').trim();
  const cityVal = (city || '').trim();
  const districtVal = (district || '').trim();
  const stateVal = (state || '').trim();
  const pin = (pinCode || '').trim();
  const method = (paymentMethod || '').trim().toLowerCase();

  if (name.length < 2 || normalizePhoneDigits(phone).length < 10) {
    res.status(400).json({ error: 'Please provide a valid full name and 10-digit mobile number.' });
    return;
  }
  if (!address || !cityVal || !districtVal || !stateVal || !/^\d{6}$/.test(pin)) {
    res.status(400).json({ error: 'Please complete delivery address, city, district, state, and 6-digit PIN code.' });
    return;
  }
  if (!['cod', 'razorpay', 'stripe'].includes(method)) {
    res.status(400).json({ error: 'Unsupported payment method selected.' });
    return;
  }
  if (!Array.isArray(items) || items.length === 0) {
    res.status(400).json({ error: 'Your shopping bag is empty.' });
    return;
  }

  const settings = getSettingsMap();
  const codEnabled = settings.cod_enabled !== 'false';
  const codMaxAmount = Number(settings.cod_max_amount || 50000);
  const freeShippingThreshold = Number(settings.free_shipping_threshold || 4999);
  const standardDeliveryFee = Number(settings.standard_delivery_fee || 199);

  if (method === 'razorpay' && (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET)) {
    res.status(400).json({
      error:
        'Online payment via Razorpay is not configured yet. Please configure RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in server environment secrets, or choose Cash on Delivery.',
    });
    return;
  }

  if (method === 'stripe' && !process.env.STRIPE_SECRET_KEY) {
    res.status(400).json({
      error:
        'Online card payment via Stripe is not configured yet. Please configure STRIPE_SECRET_KEY in server environment secrets, or choose Cash on Delivery.',
    });
    return;
  }

  let orderRecord: Record<string, unknown> | null = null;
  let validatedItemsForGateway: Array<{
    productId: number;
    name: string;
    sku: string;
    image: string;
    size: string;
    color: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }> = [];

  try {
    db.exec('BEGIN IMMEDIATE');

    const resolvedForCoupon: Array<{ product: ProductRow; quantity: number; unitPrice: number }> = [];
    for (const input of items) {
      const prodId = Number(input.productId);
      const qty = Math.floor(Number(input.quantity));
      if (!prodId || qty < 1 || qty > 50) {
        throw new Error('Invalid product quantity in bag.');
      }

      const prod = db
        .prepare('SELECT * FROM products WHERE id = ? AND is_active = 1')
        .get(prodId) as ProductRow | undefined;

      if (!prod) {
        throw new Error('One or more products in your bag are no longer available.');
      }
      if (prod.stock < qty) {
        throw new Error(`Insufficient stock for "${prod.name}". Only ${prod.stock} left.`);
      }

      const unitPrice = prod.discounted_price ?? prod.regular_price;
      const images = JSON.parse(prod.images_json || '[]') as string[];

      resolvedForCoupon.push({ product: prod, quantity: qty, unitPrice });
      validatedItemsForGateway.push({
        productId: prod.id,
        name: prod.name,
        sku: prod.sku,
        image: images[0] || '',
        size: (input.size || 'Standard').slice(0, 60),
        color: (input.color || 'Original').slice(0, 60),
        quantity: qty,
        unitPrice,
        lineTotal: unitPrice * qty,
      });
    }

    const subtotal = validatedItemsForGateway.reduce((sum, item) => sum + item.lineTotal, 0);
    let discountAmount = 0;
    let appliedCoupon = '';

    if (couponCode && couponCode.trim()) {
      const evalRes = evaluateCouponOnItems(couponCode, resolvedForCoupon);
      if (!evalRes.valid) {
        throw new Error(evalRes.reason || 'Coupon code is invalid.');
      }
      discountAmount = evalRes.discountAmount;
      appliedCoupon = evalRes.offer?.coupon_code || couponCode.trim().toUpperCase();
    }

    const netMerchandise = Math.max(0, subtotal - discountAmount);
    const deliveryFee = netMerchandise >= freeShippingThreshold ? 0 : standardDeliveryFee;
    const totalAmount = netMerchandise + deliveryFee;

    if (method === 'cod') {
      if (!codEnabled) {
        throw new Error('Cash on Delivery is currently disabled.');
      }
      if (totalAmount > codMaxAmount) {
        throw new Error(
          `Cash on Delivery is available up to ₹${codMaxAmount.toLocaleString('en-IN')}. Please use online payment or WhatsApp concierge.`
        );
      }
    }

    const updateStockStmt = db.prepare('UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?');
    for (const item of validatedItemsForGateway) {
      const updateRes = updateStockStmt.run(item.quantity, item.productId, item.quantity);
      if (updateRes.changes === 0) {
        throw new Error(`Stock changed for "${item.name}". Please review your bag.`);
      }
    }

    const randomCode = crypto.randomBytes(2).toString('hex').toUpperCase();
    const year = new Date().getFullYear();
    const orderCode = `NFD-${year}-${randomCode}${Math.floor(10 + Math.random() * 89)}`;

    const paymentStatus = method === 'cod' ? 'pending' : 'awaiting_payment';
    const orderStatus = 'Pending';

    const insertRes = db
      .prepare(
        `INSERT INTO orders (
          order_code, user_id, customer_name, customer_email, customer_phone,
          address_line, city, district, state, pin_code, items_json,
          subtotal, discount_amount, coupon_code, delivery_fee, total_amount,
          payment_method, payment_status, order_status, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        orderCode,
        req.user?.role === 'customer' ? req.user.id : null,
        name,
        email,
        phone,
        address,
        cityVal,
        districtVal,
        stateVal,
        pin,
        JSON.stringify(validatedItemsForGateway),
        subtotal,
        discountAmount,
        appliedCoupon,
        deliveryFee,
        totalAmount,
        method,
        paymentStatus,
        orderStatus,
        (notes || '').trim().slice(0, 500)
      );

    orderRecord = db
      .prepare('SELECT * FROM orders WHERE id = ?')
      .get(Number(insertRes.lastInsertRowid)) as Record<string, unknown>;

    db.exec('COMMIT');
  } catch (err) {
    try {
      db.exec('ROLLBACK');
    } catch {
      // ignore rollback if not in transaction
    }
    const msg = err instanceof Error ? err.message : 'Unable to create order.';
    res.status(400).json({ error: msg });
    return;
  }

  const orderId = Number(orderRecord.id);
  const orderCode = String(orderRecord.order_code);
  const totalAmount = Number(orderRecord.total_amount);

  if (method === 'cod') {
    res.status(201).json({
      order: {
        ...orderRecord,
        items: validatedItemsForGateway,
      },
    });
    return;
  }

  if (method === 'razorpay') {
    try {
      const keyId = process.env.RAZORPAY_KEY_ID!;
      const keySecret = process.env.RAZORPAY_KEY_SECRET!;
      const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');

      const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${authHeader}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: Math.round(totalAmount * 100),
          currency: 'INR',
          receipt: orderCode,
          notes: { order_code: orderCode, customer_phone: phone },
        }),
      });

      const rzpJson = (await rzpRes.json()) as { id?: string; error?: { description?: string } };
      if (!rzpRes.ok || !rzpJson.id) {
        throw new Error(rzpJson.error?.description || 'Razorpay order initialization failed.');
      }

      db.prepare('UPDATE orders SET gateway_order_id = ? WHERE id = ?').run(rzpJson.id, orderId);

      res.status(201).json({
        order: { ...orderRecord, gateway_order_id: rzpJson.id, items: validatedItemsForGateway },
        razorpay: {
          keyId,
          orderId: rzpJson.id,
          amountPaise: Math.round(totalAmount * 100),
          currency: 'INR',
        },
      });
    } catch (err) {
      db.prepare("UPDATE orders SET payment_status = 'failed', order_status = 'Cancelled' WHERE id = ?").run(orderId);
      // Restore stock on gateway creation failure
      for (const item of validatedItemsForGateway) {
        db.prepare('UPDATE products SET stock = stock + ? WHERE id = ?').run(item.quantity, item.productId);
      }
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Unable to initiate Razorpay checkout.',
      });
    }
    return;
  }

  if (method === 'stripe') {
    try {
      const stripeKey = process.env.STRIPE_SECRET_KEY!;
      const appUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
      const params = new URLSearchParams();
      params.append('mode', 'payment');
      params.append('success_url', `${appUrl}/checkout?stripe_session_id={CHECKOUT_SESSION_ID}&order_code=${orderCode}`);
      params.append('cancel_url', `${appUrl}/checkout?cancelled=1&order_code=${orderCode}`);
      params.append('client_reference_id', orderCode);
      params.append('line_items[0][price_data][currency]', 'inr');
      params.append('line_items[0][price_data][product_data][name]', `Nahid Fashion Designer Order ${orderCode}`);
      params.append('line_items[0][price_data][unit_amount]', String(Math.round(totalAmount * 100)));
      params.append('line_items[0][quantity]', '1');

      const stripeRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${stripeKey}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: params.toString(),
      });

      const stripeJson = (await stripeRes.json()) as { id?: string; url?: string; error?: { message?: string } };
      if (!stripeRes.ok || !stripeJson.id || !stripeJson.url) {
        throw new Error(stripeJson.error?.message || 'Stripe checkout initialization failed.');
      }

      db.prepare('UPDATE orders SET gateway_order_id = ? WHERE id = ?').run(stripeJson.id, orderId);

      res.status(201).json({
        order: { ...orderRecord, gateway_order_id: stripeJson.id, items: validatedItemsForGateway },
        stripeCheckoutUrl: stripeJson.url,
      });
    } catch (err) {
      db.prepare("UPDATE orders SET payment_status = 'failed', order_status = 'Cancelled' WHERE id = ?").run(orderId);
      for (const item of validatedItemsForGateway) {
        db.prepare('UPDATE products SET stock = stock + ? WHERE id = ?').run(item.quantity, item.productId);
      }
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Unable to initiate Stripe checkout.',
      });
    }
  }
});

checkoutRouter.post('/checkout/verify-razorpay', (req, res) => {
  const { orderCode, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body as Record<string, string>;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) {
    res.status(400).json({ error: 'Razorpay is not configured on this server.' });
    return;
  }

  if (!orderCode || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    res.status(400).json({ error: 'Incomplete payment verification payload.' });
    return;
  }

  const expected = crypto
    .createHmac('sha256', keySecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  if (!safeEqualStrings(expected, razorpay_signature)) {
    res.status(400).json({ error: 'Payment signature verification failed.' });
    return;
  }

  db.prepare(
    `UPDATE orders
     SET payment_status = 'paid', order_status = 'Confirmed', gateway_payment_id = ?, updated_at = datetime('now')
     WHERE order_code = ? AND gateway_order_id = ?`
  ).run(razorpay_payment_id, orderCode, razorpay_order_id);

  const updated = db.prepare('SELECT * FROM orders WHERE order_code = ?').get(orderCode) as Record<string, unknown>;
  res.json({
    verified: true,
    order: { ...updated, items: JSON.parse(String(updated.items_json || '[]')) },
  });
});

checkoutRouter.post('/checkout/verify-stripe', async (req, res) => {
  const { sessionId, orderCode } = req.body as { sessionId?: string; orderCode?: string };
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeKey || !sessionId || !orderCode) {
    res.status(400).json({ error: 'Unable to verify Stripe session.' });
    return;
  }

  const stripeRes = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`, {
    headers: { Authorization: `Bearer ${stripeKey}` },
  });
  const session = (await stripeRes.json()) as {
    payment_status?: string;
    payment_intent?: string;
    client_reference_id?: string;
  };

  if (!stripeRes.ok || session.payment_status !== 'paid' || session.client_reference_id !== orderCode) {
    res.status(400).json({ error: 'Stripe payment has not been completed.' });
    return;
  }

  db.prepare(
    `UPDATE orders
     SET payment_status = 'paid', order_status = 'Confirmed', gateway_payment_id = ?, updated_at = datetime('now')
     WHERE order_code = ? AND gateway_order_id = ?`
  ).run(session.payment_intent || sessionId, orderCode, sessionId);

  const updated = db.prepare('SELECT * FROM orders WHERE order_code = ?').get(orderCode) as Record<string, unknown>;
  res.json({
    verified: true,
    order: { ...updated, items: JSON.parse(String(updated.items_json || '[]')) },
  });
});
