import React, { useEffect, useState } from 'react';
import { MessageCircle, PackageCheck, Search } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppGeneralUrl, formatINR } from '../lib/format';
import type { Order } from '../types';

const STATUS_STEPS = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered'];

export function TrackOrderPage() {
  const { orders, storefront } = useStore();
  const initialCode = new URLSearchParams(window.location.search).get('orderCode') || '';
  const [orderCode, setOrderCode] = useState(initialCode);
  const [phone, setPhone] = useState('');
  const [order, setOrder] = useState<Order | null>(() =>
    initialCode ? orders.find((o) => o.order_code.toUpperCase() === initialCode.toUpperCase()) || null : null
  );
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Track Your Order — NAHID FASHION DESIGNER';
  }, []);

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const code = orderCode.trim().toUpperCase();
    const digits = phone.replace(/\D/g, '').slice(-10);
    const match = orders.find((o) => {
      const oDigits = o.customer_phone.replace(/\D/g, '').slice(-10);
      return o.order_code.toUpperCase() === code && (!digits || oDigits === digits);
    });
    if (!match) {
      setOrder(null);
      setError('No matching order found on this device. Please check your Order ID or confirm directly on WhatsApp.');
      return;
    }
    setOrder(match);
  };

  const currentIdx = order ? STATUS_STEPS.indexOf(order.order_status) : -1;

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <div className="text-center">
        <p className="text-xs font-semibold tracking-[0.16em] text-[#1D4ED8] uppercase">
          Client Concierge
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-[#0F172A]">Track Your Order</h1>
        <p className="mt-2 text-sm text-[#334E68]">
          Enter your unique Order ID and registered 10-digit mobile number to view live atelier progress.
        </p>
      </div>

      <form
        onSubmit={handleLookup}
        className="mt-8 grid grid-cols-1 gap-4 rounded-xl border border-[#E2E8F0] bg-[#F4F8FF] p-6 sm:grid-cols-12"
      >
        <div className="sm:col-span-5">
          <label className="block text-xs font-medium text-[#334E68]">Order ID</label>
          <input
            type="text"
            required
            value={orderCode}
            onChange={(e) => setOrderCode(e.target.value)}
            placeholder="e.g. NFD-2026-AB12"
            className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 font-mono text-sm uppercase focus:border-[#1D4ED8] focus:outline-none"
          />
        </div>
        <div className="sm:col-span-4">
          <label className="block text-xs font-medium text-[#334E68]">Mobile Phone</label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="10-digit mobile number"
            className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm focus:border-[#1D4ED8] focus:outline-none"
          />
        </div>
        <div className="flex items-end sm:col-span-3">
          <button
            type="submit"
            className="inline-flex h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] px-4 text-xs font-semibold text-white hover:bg-[#1E40AF]"
          >
            <Search className="h-3.5 w-3.5" />
            <span>Track</span>
          </button>
        </div>
      </form>

      {error && (
        <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-lg border border-[#CBD5E1] bg-[#F4F8FF] px-5 py-4 text-sm text-[#0F172A] sm:flex-row sm:items-center">
          <span>{error}</span>
          <a
            href={buildWhatsAppGeneralUrl(storefront?.settings?.whatsapp_number)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] shrink-0"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>Check via WhatsApp</span>
          </a>
        </div>
      )}

      {order && (
        <div className="mt-8 rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F0] pb-5">
            <div>
              <p className="font-mono text-sm font-semibold text-[#0F172A]">{order.order_code}</p>
              <p className="mt-1 text-xs text-[#64748B]">
                Placed on {new Date(order.created_at).toLocaleDateString('en-IN')} · Destination: {order.city}, {order.state}
              </p>
            </div>
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1D4ED8]">
              <PackageCheck className="h-4 w-4" />
              <span>{order.order_status}</span>
            </div>
          </div>

          {order.order_status === 'Cancelled' ? (
            <div className="my-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              This order was cancelled. Please contact our WhatsApp concierge (+91 7500491429) for assistance.
            </div>
          ) : (
            <div className="my-8 grid grid-cols-5 gap-2">
              {STATUS_STEPS.map((step, idx) => {
                const reached = idx <= currentIdx;
                return (
                  <div key={step} className="text-center">
                    <div
                      className={`mx-auto h-2 w-full rounded-full ${
                        reached ? 'bg-[#1D4ED8]' : 'bg-[#E2E8F0]'
                      }`}
                    />
                    <p
                      className={`mt-2 text-xs font-medium ${
                        reached ? 'text-[#0F172A]' : 'text-[#94A3B8]'
                      }`}
                    >
                      {step}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          <div className="space-y-2 border-t border-[#E2E8F0] pt-5 text-sm">
            {order.items.map((item, idx) => (
              <div key={idx} className="flex justify-between">
                <span className="text-[#334E68]">
                  {item.name} ({item.size}, {item.color}) × {item.quantity}
                </span>
                <span className="font-semibold text-[#0F172A] tabular-nums">{formatINR(item.lineTotal)}</span>
              </div>
            ))}
            <div className="flex justify-between border-t border-[#F1F5F9] pt-3 font-bold text-[#0F172A]">
              <span>
                {order.payment_method === 'whatsapp'
                  ? 'Estimated Total (WhatsApp Inquiry)'
                  : `Order Total (${order.payment_method.toUpperCase()})`}
              </span>
              <span className="tabular-nums">{formatINR(order.total_amount)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
