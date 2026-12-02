import React, { useEffect, useState } from 'react';
import { CheckCircle2, MessageCircle, ShieldCheck, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppCartUrl, formatINR } from '../lib/format';
import { validateFallbackCoupon } from '../data/fallbackCatalog';
import type { Address, Order } from '../types';

export function CheckoutPage() {
  const {
    cart,
    cartSubtotal,
    appliedCoupon,
    setAppliedCoupon,
    clearCart,
    profile,
    addresses,
    saveOrder,
    navigate,
    storefront,
    showToast,
  } = useStore();

  const defaultAddr = addresses.find((a) => a.is_default) || addresses[0];

  const [customerName, setCustomerName] = useState(defaultAddr?.full_name || profile.name || '');
  const [customerEmail, setCustomerEmail] = useState(profile.email || '');
  const [customerPhone, setCustomerPhone] = useState(defaultAddr?.phone || profile.phone || '');
  const [addressLine, setAddressLine] = useState(defaultAddr?.address_line || '');
  const [city, setCity] = useState(defaultAddr?.city || '');
  const [district, setDistrict] = useState(defaultAddr?.district || '');
  const [stateVal, setStateVal] = useState(defaultAddr?.state || 'Uttar Pradesh');
  const [pinCode, setPinCode] = useState(defaultAddr?.pin_code || '');
  const [notes, setNotes] = useState('');
  const [couponInput, setCouponInput] = useState(appliedCoupon?.code || '');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'whatsapp'>('cod');

  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  useEffect(() => {
    document.title = 'Checkout — NAHID FASHION DESIGNER';
  }, []);

  const applySavedAddress = (addr: Address) => {
    setCustomerName(addr.full_name);
    setCustomerPhone(addr.phone);
    setAddressLine(addr.address_line);
    setCity(addr.city);
    setDistrict(addr.district);
    setStateVal(addr.state);
    setPinCode(addr.pin_code);
  };

  const handleApplyCoupon = () => {
    if (!couponInput.trim() || cart.length === 0) return;
    const data = validateFallbackCoupon(
      couponInput.trim(),
      cart.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      storefront.offers,
      storefront.products
    );

    if (!data.valid) {
      showToast(data.error || 'Coupon cannot be applied.', 'error');
      return;
    }
    setAppliedCoupon({
      code: data.couponCode || couponInput.toUpperCase(),
      discountAmount: data.discountAmount || 0,
      offerTitle: data.offerTitle,
    });
    showToast(`Coupon ${data.couponCode} applied.`);
  };

  const discount = appliedCoupon?.discountAmount || 0;
  const threshold = Number(storefront?.settings?.free_shipping_threshold || 4999);
  const standardFee = Number(storefront?.settings?.standard_delivery_fee || 199);
  const codMax = Number(storefront?.settings?.cod_max_amount || 50000);
  const netMerchandise = Math.max(0, cartSubtotal - discount);
  const deliveryFee = cart.length === 0 ? 0 : netMerchandise >= threshold ? 0 : standardFee;
  const totalAmount = netMerchandise + deliveryFee;

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      showToast('Your shopping bag is empty.', 'error');
      return;
    }

    setSubmitting(true);
    const now = new Date().toISOString();
    const randomSuffix = Math.random().toString(36).slice(2, 6).toUpperCase();
    const orderCode = `NFD-${new Date().getFullYear()}-${randomSuffix}`;

    const order: Order = {
      id: Date.now(),
      order_code: orderCode,
      customer_name: customerName.trim(),
      customer_email: customerEmail.trim(),
      customer_phone: customerPhone.trim(),
      address_line: addressLine.trim(),
      city: city.trim(),
      district: district.trim(),
      state: stateVal.trim(),
      pin_code: pinCode.trim(),
      items: cart.map((i) => ({
        productId: i.productId,
        name: i.name,
        sku: i.sku,
        image: i.image,
        size: i.size,
        color: i.color,
        quantity: i.quantity,
        unitPrice: i.price,
        lineTotal: i.price * i.quantity,
      })),
      subtotal: cartSubtotal,
      discount_amount: discount,
      coupon_code: appliedCoupon?.code || '',
      delivery_fee: deliveryFee,
      total_amount: totalAmount,
      payment_method: paymentMethod,
      payment_status: paymentMethod === 'cod' ? 'cash_on_delivery' : 'whatsapp_confirmation',
      order_status: 'Pending',
      notes: notes.trim(),
      created_at: now,
      updated_at: now,
    };

    saveOrder(order);
    setConfirmedOrder(order);
    clearCart();
    setSubmitting(false);
    showToast(`Order ${order.order_code} recorded.`);
  };

  if (confirmedOrder) {
    const whatsappConfirmUrl = buildWhatsAppCartUrl({
      whatsappNumber: storefront?.settings?.whatsapp_number,
      items: confirmedOrder.items.map((item) => ({
        productId: item.productId,
        slug: '',
        name: item.name,
        sku: item.sku,
        image: item.image,
        price: item.unitPrice,
        regularPrice: item.unitPrice,
        size: item.size,
        color: item.color,
        quantity: item.quantity,
        maxStock: 99,
      })),
      couponCode: confirmedOrder.coupon_code || undefined,
      discountAmount: confirmedOrder.discount_amount,
    });

    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-8 sm:p-10">
          <div className="flex items-center gap-2.5 text-[#15803D]">
            <CheckCircle2 className="h-7 w-7" />
            <span className="text-xs font-semibold tracking-[0.14em] uppercase">
              Order Saved
            </span>
          </div>
          <h1 className="mt-3 font-serif text-3xl font-semibold text-[#0F172A] sm:text-4xl">
            Thank you, {confirmedOrder.customer_name}
          </h1>
          <p className="mt-2 text-sm text-[#334E68]">
            Your order <span className="font-mono font-semibold text-[#1D4ED8]">{confirmedOrder.order_code}</span> has been recorded. Confirm your fitting &amp; dispatch details with our Kasba Kandhala atelier on WhatsApp.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 border-y border-[#E2E8F0] py-5 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold text-[#64748B] uppercase">Delivery Address</p>
              <p className="mt-1 text-[#0F172A]">{confirmedOrder.address_line}</p>
              <p className="text-[#334E68]">
                {confirmedOrder.city}, {confirmedOrder.district}, {confirmedOrder.state} — {confirmedOrder.pin_code}
              </p>
              <p className="mt-1 text-xs text-[#64748B] tabular-nums">Phone: {confirmedOrder.customer_phone}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-[#64748B] uppercase">Payment &amp; Summary</p>
              <p className="mt-1 text-[#0F172A] uppercase">
                Method: {confirmedOrder.payment_method === 'cod' ? 'Cash on Delivery' : 'WhatsApp Order Concierge'}
              </p>
              <p className="text-[#334E68] capitalize">Status: {confirmedOrder.order_status}</p>
              <p className="mt-1 font-bold text-[#0F172A] tabular-nums">
                Total: {formatINR(confirmedOrder.total_amount)}
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-2">
            <p className="text-xs font-semibold text-[#64748B] uppercase">Items Ordered</p>
            {confirmedOrder.items.map((item, idx) => (
              <div key={idx} className="flex justify-between text-sm">
                <span className="text-[#334E68]">
                  {item.name} ({item.size}, {item.color}) × {item.quantity}
                </span>
                <span className="font-semibold text-[#0F172A] tabular-nums">{formatINR(item.lineTotal)}</span>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={whatsappConfirmUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-6 py-3 text-xs font-semibold text-white hover:bg-[#1E40AF]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Confirm Order on WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={() => navigate(`/track-order?orderCode=${encodeURIComponent(confirmedOrder.order_code)}`)}
              className="rounded-lg border border-[#1D4ED8] px-6 py-3 text-xs font-semibold text-[#1D4ED8] hover:bg-[#EFF5FF]"
            >
              Track Order Status
            </button>
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="rounded-lg border border-[#CBD5E1] px-6 py-3 text-xs font-semibold text-[#334E68] hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-serif text-4xl font-semibold text-[#0F172A]">Checkout &amp; Order Placement</h1>

      {cart.length === 0 ? (
        <div className="mt-8 rounded-xl border border-[#E2E8F0] bg-[#F4F8FF] p-10 text-center">
          <p className="font-serif text-2xl font-semibold text-[#0F172A]">Your bag is empty</p>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="mt-5 rounded-lg bg-[#1D4ED8] px-6 py-3 text-xs font-semibold text-white hover:bg-[#1E40AF]"
          >
            Browse Collections
          </button>
        </div>
      ) : (
        <form onSubmit={handlePlaceOrder} className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-7">
            {addresses.length > 0 && (
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-6">
                <h2 className="font-serif text-xl font-semibold text-[#0F172A]">Saved Addresses</h2>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {addresses.map((addr) => (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => applySavedAddress(addr)}
                      className="rounded-lg border border-[#CBD5E1] bg-[#F4F8FF] p-3.5 text-left text-xs hover:border-[#1D4ED8]"
                    >
                      <p className="font-semibold text-[#0F172A]">
                        {addr.label} — {addr.full_name}
                      </p>
                      <p className="mt-1 text-[#334E68]">
                        {addr.address_line}, {addr.city}, {addr.district}, {addr.state} - {addr.pin_code}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
              <h2 className="font-serif text-2xl font-semibold text-[#0F172A]">
                Delivery &amp; Contact Information
              </h2>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#334E68]">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Enter recipient full name"
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-[#F4F8FF]/40 px-3.5 py-2.5 text-sm focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#334E68]">Mobile Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-[#F4F8FF]/40 px-3.5 py-2.5 text-sm focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#334E68]">Email (optional)</label>
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-[#F4F8FF]/40 px-3.5 py-2.5 text-sm focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#334E68]">
                    Full Delivery Address (House / Street / Landmark) *
                  </label>
                  <input
                    type="text"
                    required
                    value={addressLine}
                    onChange={(e) => setAddressLine(e.target.value)}
                    placeholder="House no., street, mohalla or locality"
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-[#F4F8FF]/40 px-3.5 py-2.5 text-sm focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#334E68]">City / Town *</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Kandhala"
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-[#F4F8FF]/40 px-3.5 py-2.5 text-sm focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#334E68]">District *</label>
                  <input
                    type="text"
                    required
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    placeholder="e.g. Shamli"
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-[#F4F8FF]/40 px-3.5 py-2.5 text-sm focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#334E68]">State *</label>
                  <input
                    type="text"
                    required
                    value={stateVal}
                    onChange={(e) => setStateVal(e.target.value)}
                    placeholder="Uttar Pradesh"
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-[#F4F8FF]/40 px-3.5 py-2.5 text-sm focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#334E68]">PIN Code *</label>
                  <input
                    type="text"
                    required
                    pattern="\d{6}"
                    maxLength={6}
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="6-digit PIN"
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-[#F4F8FF]/40 px-3.5 py-2.5 text-sm tabular-nums focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#334E68]">
                    Tailoring or Delivery Notes (optional)
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Custom fit measurements or delivery preferences..."
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-[#F4F8FF]/40 px-3.5 py-2.5 text-sm focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
              <h2 className="font-serif text-2xl font-semibold text-[#0F172A]">Order Confirmation Mode</h2>

              <div className="mt-5 space-y-3">
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 ${
                    paymentMethod === 'cod' ? 'border-[#1D4ED8] bg-[#F4F8FF]' : 'border-[#E2E8F0]'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                    className="mt-1 accent-[#1D4ED8]"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
                      <Truck className="h-4 w-4 text-[#1D4ED8]" />
                      <span>Cash on Delivery (COD)</span>
                    </div>
                    <p className="mt-1 text-xs text-[#334E68]">
                      Pay upon doorstep delivery. Eligible up to {formatINR(codMax)}.
                    </p>
                  </div>
                </label>

                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 ${
                    paymentMethod === 'whatsapp' ? 'border-[#1D4ED8] bg-[#F4F8FF]' : 'border-[#E2E8F0]'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'whatsapp'}
                    onChange={() => setPaymentMethod('whatsapp')}
                    className="mt-1 accent-[#1D4ED8]"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
                      <MessageCircle className="h-4 w-4 text-[#1D4ED8]" />
                      <span>WhatsApp Atelier Concierge &amp; UPI Verification</span>
                    </div>
                    <p className="mt-1 text-xs text-[#334E68]">
                      Record your order and finalize custom fitting or UPI/bank payment directly on WhatsApp (+91 7500491429).
                    </p>
                  </div>
                </label>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F4F8FF] p-6 lg:sticky lg:top-24">
              <h2 className="font-serif text-2xl font-semibold text-[#0F172A]">Bag Review</h2>

              <div className="mt-5 max-h-64 space-y-3 overflow-y-auto border-b border-[#E2E8F0] pb-4">
                {cart.map((item) => (
                  <div
                    key={`${item.productId}-${item.size}-${item.color}`}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-[#0F172A]">{item.name}</p>
                      <p className="text-xs text-[#64748B]">
                        {item.size} · {item.color} · Qty {item.quantity}
                      </p>
                    </div>
                    <span className="shrink-0 font-semibold text-[#0F172A] tabular-nums">
                      {formatINR(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Promo / Coupon code"
                  className="flex-1 rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs uppercase placeholder:normal-case focus:border-[#1D4ED8] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="rounded-lg border border-[#1D4ED8] bg-white px-4 py-2 text-xs font-semibold text-[#1D4ED8] hover:bg-[#EFF5FF]"
                >
                  Apply
                </button>
              </div>

              <div className="mt-5 space-y-2 border-t border-[#E2E8F0] pt-4 text-sm">
                <div className="flex justify-between text-[#334E68]">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatINR(cartSubtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-[#1D4ED8]">
                    <span>Coupon ({appliedCoupon?.code})</span>
                    <span className="tabular-nums">-{formatINR(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#334E68]">
                  <span>Delivery</span>
                  <span className="tabular-nums">
                    {deliveryFee === 0 ? 'Complimentary' : formatINR(deliveryFee)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#E2E8F0] pt-3 text-lg font-bold text-[#0F172A]">
                  <span>Total Payable</span>
                  <span className="tabular-nums">{formatINR(totalAmount)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 w-full rounded-lg bg-[#1D4ED8] py-4 text-xs font-semibold text-white hover:bg-[#1E40AF] disabled:opacity-50"
              >
                {paymentMethod === 'cod'
                  ? 'Confirm Cash on Delivery Order'
                  : 'Save Order & Continue to WhatsApp'}
              </button>

              <a
                href={buildWhatsAppCartUrl({
                  whatsappNumber: storefront?.settings?.whatsapp_number,
                  items: cart,
                  couponCode: appliedCoupon?.code,
                  discountAmount: discount,
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#1D4ED8] bg-white py-3 text-xs font-semibold text-[#1D4ED8] hover:bg-[#EFF5FF]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Send Bag via WhatsApp Instead</span>
              </a>

              <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-[#64748B]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#1D4ED8]" />
                <span>Orders confirmed personally by our Kasba Kandhala atelier</span>
              </p>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
