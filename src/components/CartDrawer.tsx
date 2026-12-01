import React, { useState } from 'react';
import { MessageCircle, Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppCartUrl, formatINR } from '../lib/format';
import { SafeImage } from './SafeImage';

export function CartDrawer() {
  const {
    isCartOpen,
    setIsCartOpen,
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

  const [couponInput, setCouponInput] = useState('');
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  if (!isCartOpen) return null;

  const discountAmount = appliedCoupon?.discountAmount || 0;
  const estimatedTotal = Math.max(0, cartSubtotal - discountAmount);
  const whatsappUrl = buildWhatsAppCartUrl({
    whatsappNumber: storefront?.settings?.whatsapp_number,
    items: cart,
    couponCode: appliedCoupon?.code,
    discountAmount,
  });

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponInput.trim();
    if (!code || cart.length === 0) return;

    setValidatingCoupon(true);
    try {
      const res = await fetch('/api/offers/validate-coupon', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          couponCode: code,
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
        showToast(data.error || 'Coupon is not valid for these items.', 'error');
        return;
      }
      setAppliedCoupon({
        code: data.couponCode || code.toUpperCase(),
        discountAmount: data.discountAmount || 0,
        offerTitle: data.offerTitle,
      });
      setCouponInput('');
      showToast(`Coupon ${data.couponCode} applied.`);
    } catch {
      showToast('Unable to validate coupon right now.', 'error');
    } finally {
      setValidatingCoupon(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-[#0F172A]/45 backdrop-blur-[1px]" onClick={() => setIsCartOpen(false)} />

      <aside
        aria-label="Shopping Bag"
        className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#1D4ED8]" />
            <h2 className="font-serif text-xl font-semibold text-[#0F172A]">Your Shopping Bag</h2>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close bag"
            className="rounded-md p-2 text-[#64748B] hover:bg-[#F4F8FF] hover:text-[#0F172A]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="mb-4 h-10 w-10 text-[#1D4ED8]" />
              <p className="font-serif text-xl font-semibold text-[#0F172A]">Your bag is currently empty</p>
              <p className="mt-2 max-w-xs text-sm text-[#64748B]">
                Explore our bridal couture, designer sarees, and tailored menswear collections.
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate('/shop');
                }}
                className="mt-6 rounded-lg bg-[#1D4ED8] px-6 py-3 text-xs font-semibold text-white hover:bg-[#1E40AF]"
              >
                Explore Collections
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {cart.map((item) => (
                <div
                  key={`${item.productId}-${item.size}-${item.color}`}
                  className="flex gap-4 border-b border-[#E2E8F0] pb-5"
                >
                  <div className="h-24 w-20 shrink-0 overflow-hidden rounded-lg bg-[#F4F8FF]">
                    <SafeImage src={item.image} alt={item.name} className="h-full w-full object-cover object-top" />
                  </div>
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <a
                          href={`/product/${item.slug}`}
                          onClick={(e) => {
                            e.preventDefault();
                            setIsCartOpen(false);
                            navigate(`/product/${item.slug}`);
                          }}
                          className="font-serif text-base font-semibold text-[#0F172A] hover:text-[#1D4ED8]"
                        >
                          {item.name}
                        </a>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.productId, item.size, item.color)}
                          aria-label={`Remove ${item.name}`}
                          className="p-1 text-[#94A3B8] hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="mt-1 text-xs text-[#64748B]">
                        {item.size} · {item.color}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-md border border-[#CBD5E1] bg-[#F4F8FF]">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQty(item.productId, item.size, item.color, item.quantity - 1)
                          }
                          aria-label="Decrease quantity"
                          className="flex h-8 w-8 items-center justify-center text-[#0F172A] hover:bg-white"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-8 text-center text-xs font-medium tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQty(item.productId, item.size, item.color, item.quantity + 1)
                          }
                          aria-label="Increase quantity"
                          className="flex h-8 w-8 items-center justify-center text-[#0F172A] hover:bg-white"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <span className="text-sm font-bold text-[#0F172A] tabular-nums">
                        {formatINR(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-[#E2E8F0] bg-[#F4F8FF] px-6 py-5">
            <form onSubmit={handleApplyCoupon} className="mb-4 flex gap-2">
              <div className="relative flex-1">
                <Tag className="absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Coupon code (e.g. NAHID15)"
                  className="w-full rounded-md border border-[#CBD5E1] bg-white py-2 pr-3 pl-8 text-xs text-[#0F172A] uppercase placeholder:normal-case focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={validatingCoupon}
                className="rounded-md border border-[#1D4ED8] bg-white px-4 py-2 text-xs font-semibold text-[#1D4ED8] hover:bg-[#EFF5FF] disabled:opacity-50"
              >
                {validatingCoupon ? 'Checking' : 'Apply'}
              </button>
            </form>

            {appliedCoupon && (
              <div className="mb-3 flex items-center justify-between rounded-md border border-[#BFDBFE] bg-white px-3 py-2 text-xs">
                <span className="font-mono font-medium text-[#1D4ED8]">
                  {appliedCoupon.code} applied (-{formatINR(appliedCoupon.discountAmount)})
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

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#334E68]">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatINR(cartSubtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-[#1D4ED8]">
                  <span>Offer Savings</span>
                  <span className="tabular-nums">-{formatINR(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-[#E2E8F0] pt-2 text-base font-bold text-[#0F172A]">
                <span>Estimated Total</span>
                <span className="tabular-nums">{formatINR(estimatedTotal)}</span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate('/checkout');
                }}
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
                <span>Share Bag &amp; Order via WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate('/cart');
                }}
                className="text-center text-xs font-medium text-[#334E68] underline-offset-4 hover:text-[#1D4ED8] hover:underline"
              >
                View Full Bag Details
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
