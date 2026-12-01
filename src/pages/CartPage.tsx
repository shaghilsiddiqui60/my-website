import React, { useEffect, useState } from 'react';
import { MessageCircle, Minus, Plus, ShoppingBag, Tag, Trash2 } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppCartUrl, formatINR } from '../lib/format';

export function CartPage() {
  const {
    cart,
    updateCartQty,
    removeFromCart,
    cartSubtotal,
    appliedCoupon,
    setAppliedCoupon,
    navigate,
    storefront,
    showToast,
  } = useStore();
  const [couponCode, setCouponCode] = useState(appliedCoupon?.code || '');
  const [validating, setValidating] = useState(false);

  useEffect(() => {
    document.title = 'Shopping Bag — NAHID FASHION DESIGNER';
  }, []);

  const threshold = Number(storefront?.settings?.free_shipping_threshold || 4999);
  const standardFee = Number(storefront?.settings?.standard_delivery_fee || 199);
  const discount = appliedCoupon?.discountAmount || 0;
  const netSubtotal = Math.max(0, cartSubtotal - discount);
  const deliveryFee = cart.length === 0 ? 0 : netSubtotal >= threshold ? 0 : standardFee;
  const total = netSubtotal + deliveryFee;

  const whatsappUrl = buildWhatsAppCartUrl({
    whatsappNumber: storefront?.settings?.whatsapp_number,
    items: cart,
    couponCode: appliedCoupon?.code,
    discountAmount: discount,
  });

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim() || cart.length === 0) return;
    setValidating(true);
    try {
      const res = await fetch('/api/offers/validate-coupon', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          couponCode: couponCode.trim(),
          items: cart.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        }),
      });
      const data = (await res.json()) as {
        valid?: boolean;
        couponCode?: string;
        discountAmount?: number;
        offerTitle?: string;
        error?: string;
      };
      if (!res.ok || !data.valid) {
        showToast(data.error || 'Coupon code cannot be applied.', 'error');
        return;
      }
      setAppliedCoupon({
        code: data.couponCode || couponCode.toUpperCase(),
        discountAmount: data.discountAmount || 0,
        offerTitle: data.offerTitle,
      });
      showToast(`Coupon ${data.couponCode} applied.`);
    } catch {
      showToast('Unable to verify coupon right now.', 'error');
    } finally {
      setValidating(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-serif text-4xl font-semibold text-[#0F172A]">Shopping Bag</h1>

      {cart.length === 0 ? (
        <div className="mt-8 rounded-xl border border-[#E2E8F0] bg-[#F4F8FF] px-6 py-16 text-center">
          <ShoppingBag className="mx-auto mb-4 h-10 w-10 text-[#1D4ED8]" />
          <p className="font-serif text-2xl font-semibold text-[#0F172A]">Your shopping bag is empty</p>
          <p className="mt-2 text-sm text-[#334E68]">
            Discover our bridal couture, Banarasi silk sarees, and mens sherwanis.
          </p>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="mt-6 rounded-lg bg-[#1D4ED8] px-7 py-3 text-xs font-semibold text-white hover:bg-[#1E40AF]"
          >
            Explore Collections
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {cart.map((item) => (
              <div
                key={`${item.productId}-${item.size}-${item.color}`}
                className="flex flex-col gap-4 rounded-xl border border-[#E2E8F0] bg-white p-5 sm:flex-row sm:items-center"
              >
                <div className="h-28 w-24 shrink-0 overflow-hidden rounded-lg bg-[#F4F8FF]">
                  <SafeImage src={item.image} alt={item.name} className="h-full w-full object-cover object-top" />
                </div>

                <div className="flex-1">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <a
                        href={`/product/${item.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate(`/product/${item.slug}`);
                        }}
                        className="font-serif text-xl font-semibold text-[#0F172A] hover:text-[#1D4ED8]"
                      >
                        {item.name}
                      </a>
                      <p className="mt-1 text-xs text-[#64748B]">
                        Size: {item.size} · Color: {item.color} · SKU: {item.sku}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.productId, item.size, item.color)}
                      aria-label={`Remove ${item.name}`}
                      className="p-1 text-[#94A3B8] hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-lg border border-[#CBD5E1] bg-[#F4F8FF]">
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQty(item.productId, item.size, item.color, item.quantity - 1)
                        }
                        aria-label="Decrease quantity"
                        className="flex h-9 w-9 items-center justify-center hover:bg-white"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-9 text-center text-xs font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQty(item.productId, item.size, item.color, item.quantity + 1)
                        }
                        aria-label="Increase quantity"
                        className="flex h-9 w-9 items-center justify-center hover:bg-white"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="text-right tabular-nums">
                      <p className="text-base font-bold text-[#0F172A]">
                        {formatINR(item.price * item.quantity)}
                      </p>
                      <p className="text-xs text-[#64748B]">{formatINR(item.price)} each</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4">
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F4F8FF] p-6">
              <h2 className="font-serif text-2xl font-semibold text-[#0F172A]">Order Summary</h2>

              <form onSubmit={handleApplyCoupon} className="mt-5 flex gap-2">
                <div className="relative flex-1">
                  <Tag className="absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="Coupon code"
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white py-2.5 pr-3 pl-8 text-xs uppercase placeholder:normal-case focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={validating}
                  className="rounded-lg border border-[#1D4ED8] bg-white px-4 py-2 text-xs font-semibold text-[#1D4ED8] hover:bg-[#EFF5FF]"
                >
                  {validating ? 'Checking' : 'Apply'}
                </button>
              </form>

              {appliedCoupon && (
                <div className="mt-3 flex items-center justify-between rounded-lg border border-[#BFDBFE] bg-white px-3 py-2 text-xs">
                  <span className="font-mono font-semibold text-[#1D4ED8]">
                    {appliedCoupon.code} (-{formatINR(appliedCoupon.discountAmount)})
                  </span>
                  <button
                    type="button"
                    onClick={() => setAppliedCoupon(null)}
                    className="text-[#64748B] hover:text-[#0F172A]"
                  >
                    Remove
                  </button>
                </div>
              )}

              <div className="mt-6 space-y-2.5 border-t border-[#E2E8F0] pt-5 text-sm">
                <div className="flex justify-between text-[#334E68]">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatINR(cartSubtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-[#1D4ED8]">
                    <span>Offer Discount</span>
                    <span className="tabular-nums">-{formatINR(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#334E68]">
                  <span>Delivery</span>
                  <span className="tabular-nums">
                    {deliveryFee === 0 ? 'Complimentary' : formatINR(deliveryFee)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#E2E8F0] pt-3 text-base font-bold text-[#0F172A]">
                  <span>Total</span>
                  <span className="tabular-nums">{formatINR(total)}</span>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <button
                  type="button"
                  onClick={() => navigate('/checkout')}
                  className="w-full rounded-lg bg-[#1D4ED8] py-3.5 text-xs font-semibold text-white hover:bg-[#1E40AF]"
                >
                  Proceed to Checkout
                </button>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#1D4ED8] bg-white py-3 text-xs font-semibold text-[#1D4ED8] hover:bg-[#EFF5FF]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Order Bag on WhatsApp</span>
                </a>
                <p className="text-[11px] leading-relaxed text-[#64748B]">
                  WhatsApp inquiries send your itemized bag directly to our atelier (+91 7500491429). Orders are confirmed once verified by our team.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
