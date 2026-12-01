import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, Clock, Copy } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { formatINR, getCountdownParts, getOfferTypeLabel } from '../lib/format';
import type { Offer } from '../types';

function CountdownBlock({ expiresAt }: { expiresAt: string }) {
  const [parts, setParts] = useState(() => getCountdownParts(expiresAt));

  useEffect(() => {
    const id = window.setInterval(() => {
      setParts(getCountdownParts(expiresAt));
    }, 1000);
    return () => window.clearInterval(id);
  }, [expiresAt]);

  if (parts.expired) {
    return <span className="text-xs font-medium text-red-700">Offer Expired</span>;
  }

  return (
    <div className="flex items-center gap-2 text-xs font-medium text-[#334E68] tabular-nums">
      <Clock className="h-3.5 w-3.5 text-[#1D4ED8]" />
      <span>
        Ends in {parts.days}d : {String(parts.hours).padStart(2, '0')}h :{' '}
        {String(parts.minutes).padStart(2, '0')}m : {String(parts.seconds).padStart(2, '0')}s
      </span>
    </div>
  );
}

export function OffersPage() {
  const { navigate, setAppliedCoupon, showToast } = useStore();
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('all');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'EXCLUSIVE OFFERS — NAHID FASHION DESIGNER';
    fetch('/api/offers')
      .then((r) => r.json())
      .then((data: { offers?: Offer[] }) => setOffers(data.offers || []))
      .catch(() => setOffers([]))
      .finally(() => setLoading(false));
  }, []);

  const activeOffers = offers.filter((o) => !getCountdownParts(o.expires_at).expired);
  const filtered =
    filterType === 'all'
      ? activeOffers
      : activeOffers.filter((o) => o.offer_type === filterType);

  const offerTypes = [
    { key: 'all', label: 'All Exclusive Offers' },
    { key: 'flat_percentage', label: 'Flat Percentage' },
    { key: 'limited_time', label: 'Limited-Time Sales' },
    { key: 'bogo', label: 'Buy One Get One' },
    { key: 'festival', label: 'Festival Offers' },
    { key: 'combo', label: 'Combo Deals' },
    { key: 'special_discount', label: 'Special Discounts' },
  ];

  const handleCopy = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    showToast(`Coupon code ${code} copied to clipboard.`);
    window.setTimeout(() => setCopiedCode(null), 2200);
  };

  const handleShopOffer = (offer: Offer) => {
    if (offer.coupon_code) {
      setAppliedCoupon({
        code: offer.coupon_code,
        discountAmount: 0,
        offerTitle: offer.title,
      });
      showToast(`Code ${offer.coupon_code} selected for your shopping bag.`, 'info');
    }
    if (offer.applicable_category && offer.applicable_category !== 'all') {
      navigate(`/shop?category=${encodeURIComponent(offer.applicable_category)}`);
    } else {
      navigate('/shop');
    }
  };

  return (
    <div className="bg-white">
      {/* Light-Blue & Royal-Blue Editorial Header */}
      <section className="border-b border-[#E2E8F0] bg-[#F4F8FF]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <p className="text-xs font-semibold tracking-[0.18em] text-[#1D4ED8] uppercase">
            NAHID FASHION DESIGNER · Privileges
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight text-[#0F172A] sm:text-5xl">
            EXCLUSIVE OFFERS
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#334E68]">
            Discover festive privileges, bridal trousseau savings, Buy One Get One accessory pairings, and limited-time coupon codes managed directly by our atelier.
          </p>

          <div className="mt-7 flex gap-2 overflow-x-auto pb-2">
            {offerTypes.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilterType(tab.key)}
                className={`rounded-lg border px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  filterType === tab.key
                    ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                    : 'border-[#CBD5E1] bg-white text-[#334E68] hover:border-[#1D4ED8] hover:text-[#1D4ED8]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        {loading ? (
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-72 animate-pulse rounded-xl bg-[#F4F8FF]" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F4F8FF] px-6 py-16 text-center">
            <h2 className="font-serif text-2xl font-semibold text-[#0F172A]">
              No active offers in this category right now
            </h2>
            <p className="mt-2 text-sm text-[#334E68]">
              Explore our full bridal and designer catalog or switch offer tabs above.
            </p>
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="mt-6 rounded-lg bg-[#1D4ED8] px-6 py-3 text-xs font-semibold text-white hover:bg-[#1E40AF]"
            >
              Browse Collections
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            {filtered.map((offer) => (
              <article
                key={offer.id}
                className="grid grid-cols-1 overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-xs transition-shadow hover:shadow-md sm:grid-cols-12"
              >
                <div className="aspect-[4/3] bg-[#F4F8FF] sm:col-span-5 sm:aspect-auto">
                  <SafeImage
                    src={offer.banner_image}
                    alt={offer.title}
                    fallbackTitle={offer.title}
                    className="h-full w-full object-cover object-top"
                  />
                </div>

                <div className="flex flex-col justify-between p-6 sm:col-span-7">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#1D4ED8] uppercase">
                        {getOfferTypeLabel(offer.offer_type)}
                      </span>
                      <span className="font-semibold text-[#0F172A] tabular-nums">
                        {offer.discount_type === 'percentage'
                          ? `${offer.discount_value}% Off`
                          : `${formatINR(offer.discount_value)} Off`}
                      </span>
                    </div>

                    <h2 className="mt-2 font-serif text-2xl font-semibold text-[#0F172A]">
                      {offer.title}
                    </h2>
                    {offer.subtitle && (
                      <p className="mt-1 text-sm font-medium text-[#1D4ED8]">{offer.subtitle}</p>
                    )}
                    <p className="mt-3 text-sm leading-relaxed text-[#334E68]">
                      {offer.description}
                    </p>

                    <div className="mt-4 space-y-2 border-t border-[#F1F5F9] pt-3">
                      <CountdownBlock expiresAt={offer.expires_at} />
                      {offer.min_order_amount > 0 && (
                        <p className="text-xs text-[#64748B] tabular-nums">
                          Minimum order: {formatINR(offer.min_order_amount)}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 space-y-2.5">
                    {offer.coupon_code && (
                      <div className="flex items-center justify-between rounded-lg border border-dashed border-[#93C5FD] bg-[#F4F8FF] px-3.5 py-2.5">
                        <span className="font-mono text-xs font-semibold tracking-widest text-[#0F172A]">
                          {offer.coupon_code}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(offer.coupon_code!)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:text-[#1E40AF]"
                        >
                          {copiedCode === offer.coupon_code ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Copy Code</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => handleShopOffer(offer)}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] py-3 text-xs font-semibold text-white transition-colors hover:bg-[#1E40AF]"
                    >
                      <span>Shop This Offer</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
