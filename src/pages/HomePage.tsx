import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  Headphones,
  Instagram,
  MapPin,
  MessageCircle,
  Sparkles,
  Star,
  Tag,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppGeneralUrl, formatINR, getOfferTypeLabel } from '../lib/format';
import { smoothScrollToId } from '../lib/scroll';

export function HomePage() {
  const { storefront, loadingStorefront, navigate, showToast, setAppliedCoupon } = useStore();
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [submittingNews, setSubmittingNews] = useState(false);
  const [activeServiceIdx, setActiveServiceIdx] = useState<number | null>(null);

  useEffect(() => {
    document.title = 'NAHID FASHION DESIGNER — Luxury Couture, Bridal & Ethnic Wear';
  }, []);

  if (loadingStorefront && !storefront) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-24 text-center sm:px-6 lg:px-8">
        <p className="font-serif text-2xl text-[#0F172A]">Loading Atelier Collections...</p>
      </div>
    );
  }

  const settings = storefront?.settings || {};
  const hero = storefront?.banners?.[0];
  const newArrivals = storefront?.newArrivals || [];
  const trending = storefront?.trending || [];
  const bestSellers = storefront?.bestSellers || [];
  const activeOffers = storefront?.offers || [];
  const categories = storefront?.categories || [];
  const reviews = storefront?.reviews || [];

  const specialDiscounts = activeOffers.filter(
    (o) => o.offer_type === 'special_discount' || o.offer_type === 'flat_percentage' || o.offer_type === 'limited_time'
  );
  const featuredOffers = activeOffers.slice(0, 3);
  const discountHighlights = (specialDiscounts.length > 0 ? specialDiscounts : activeOffers).slice(0, 3);

  const handleCopyCode = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    showToast(`Coupon code ${code} copied.`);
    window.setTimeout(() => setCopiedCode(null), 2200);
  };

  const handleShopOffer = (offerCategory: string | null, couponCode: string | null) => {
    if (couponCode) {
      setAppliedCoupon({ code: couponCode, discountAmount: 0 });
    }
    if (offerCategory && offerCategory !== 'all') {
      navigate(`/shop?category=${encodeURIComponent(offerCategory)}`);
    } else {
      navigate('/shop');
    }
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubmittingNews(true);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        showToast(data.error || 'Unable to subscribe.', 'error');
        return;
      }
      showToast(data.message || 'Subscribed to private previews.');
      setNewsletterEmail('');
    } catch {
      showToast('Unable to subscribe right now.', 'error');
    } finally {
      setSubmittingNews(false);
    }
  };

  const lookbookImages = (storefront?.products || [])
    .slice(0, 6)
    .map((p) => ({ src: p.images[0], name: p.name, slug: p.slug }));

  const heroImage = hero?.image_url || '/assets/aistudio/image_063fc534.png';

  const whatsappUrl = buildWhatsAppGeneralUrl(settings.whatsapp_number);

  const services = [
    {
      title: 'Designer Collections',
      subtitle: 'Bridal, ethnic & tailored wear',
      detail: 'Explore handcrafted bridal lehengas, pearl-embroidered designer suits, festive ghararas, and custom sizing across 9 curated collections.',
      actionLabel: 'Scroll to Collections',
      icon: Sparkles,
      onAction: () => smoothScrollToId('featured-collections'),
      secondaryLabel: 'Open Full Catalog',
      onSecondary: () => navigate('/shop'),
    },
    {
      title: 'Exclusive Offers',
      subtitle: 'Festive privileges & combo deals',
      detail: 'Unlock seasonal flat discounts, limited-time flash codes, and combo trousseau savings verified directly at checkout.',
      actionLabel: 'Scroll to Offers',
      icon: Tag,
      onAction: () => smoothScrollToId('exclusive-offers'),
      secondaryLabel: 'View All Offers',
      onSecondary: () => navigate('/offers'),
    },
    {
      title: 'Easy WhatsApp Ordering',
      subtitle: '+91 7500491429 direct concierge',
      detail: 'Send outfit selections, request custom measurements, or share your shopping bag straight to our Kasba Kandhala atelier on WhatsApp.',
      actionLabel: 'Chat on WhatsApp',
      icon: MessageCircle,
      href: whatsappUrl,
      secondaryLabel: 'Visit Contact Page',
      onSecondary: () => navigate('/contact'),
    },
    {
      title: 'Customer Support',
      subtitle: 'Dedicated fitting & order tracking',
      detail: 'Track live order status anytime, manage saved addresses, or reach our fitting desk Monday through Saturday.',
      actionLabel: 'Track Your Order',
      icon: Headphones,
      onAction: () => navigate('/track-order'),
      secondaryLabel: 'Scroll to Atelier Info',
      onSecondary: () => smoothScrollToId('about'),
    },
  ];

  return (
    <div className="bg-white">
      {/* 1. Two-Column Editorial Hero Section */}
      <section id="hero" className="mx-auto max-w-7xl px-4 pt-10 pb-8 sm:px-6 lg:px-8 lg:pt-14 lg:pb-12">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Side */}
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-xs font-semibold tracking-[0.16em] text-[#1D4ED8] uppercase">
              NAHID FASHION DESIGNER · KASBA KANDHALA
            </p>
            <h1
              className="mt-4 font-serif text-4xl font-semibold leading-[1.1] tracking-tight text-[#0F172A] sm:text-5xl lg:text-[3.5rem]"
              style={{ textWrap: 'balance' }}
            >
              Discover Your Style. Define Your Elegance.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#334E68]">
              Bespoke bridal lehengas, tailored raw silk sherwanis, Banarasi sarees, and contemporary designer silhouettes crafted with refined tailoring and artisanal precision.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => navigate('/shop')}
                className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1E40AF] whitespace-nowrap shrink-0"
              >
                <span>Shop Collection</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => navigate('/offers')}
                className="inline-flex items-center gap-2 rounded-lg border border-[#1D4ED8] bg-white px-6 py-3.5 text-sm font-semibold text-[#1D4ED8] transition-colors hover:bg-[#EFF5FF] whitespace-nowrap shrink-0"
              >
                <span>Explore Offers</span>
              </button>
            </div>

            {/* Quick Links directly below hero CTAs — smooth vertical scroll to sections */}
            <div className="mt-9 flex flex-wrap items-center gap-3 border-t border-[#E2E8F0] pt-5 text-sm font-medium text-[#334E68]">
              <button
                type="button"
                onClick={() => smoothScrollToId('featured-collections')}
                className="transition-colors hover:text-[#1D4ED8]"
              >
                Shop Collections
              </button>
              <span className="text-[#CBD5E1]" aria-hidden="true">|</span>
              <button
                type="button"
                onClick={() => smoothScrollToId('exclusive-offers')}
                className="transition-colors hover:text-[#1D4ED8]"
              >
                Exclusive Offers
              </button>
              <span className="text-[#CBD5E1]" aria-hidden="true">|</span>
              <button
                type="button"
                onClick={() => smoothScrollToId('new-arrivals')}
                className="transition-colors hover:text-[#1D4ED8]"
              >
                New Arrivals
              </button>
            </div>
          </div>

          {/* Right Side: Editorial Fashion Photograph */}
          <div className="lg:col-span-6">
            <div className="h-full min-h-[380px] overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#F4F8FF] shadow-sm lg:min-h-[500px]">
              <SafeImage
                src={heroImage}
                alt="Nahid Fashion Designer couture bridal and designer collection"
                fallbackTitle="NAHID FASHION DESIGNER"
                className="h-full w-full object-cover object-top lg:h-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Interactive Information & Services Strip (smooth up/down accordion + smooth section scroll) */}
      <section id="services" className="border-y border-[#E2E8F0] bg-[#F4F8FF]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-[#E2E8F0] px-4 sm:grid-cols-2 sm:divide-y-0 sm:px-6 lg:grid-cols-4 lg:divide-x lg:px-8">
          {services.map((svc, idx) => {
            const Icon = svc.icon;
            const isOpen = activeServiceIdx === idx;
            return (
              <div key={svc.title} className="flex flex-col justify-center">
                <button
                  type="button"
                  onClick={() => setActiveServiceIdx((prev) => (prev === idx ? null : idx))}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-3 py-5 text-left transition-colors hover:text-[#1D4ED8] lg:px-5"
                >
                  <div className="flex items-center gap-3.5">
                    <Icon className="h-5 w-5 shrink-0 text-[#1D4ED8]" />
                    <div>
                      <p className="text-sm font-semibold text-[#0F172A]">{svc.title}</p>
                      <p className="text-xs text-[#64748B]">{svc.subtitle}</p>
                    </div>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#64748B] transition-transform duration-300 ${
                      isOpen ? 'rotate-180 text-[#1D4ED8]' : ''
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>

        <AnimatePresence initial={false}>
          {activeServiceIdx !== null && (
            <motion.div
              key={activeServiceIdx}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden border-t border-[#E2E8F0] bg-white"
            >
              {(() => {
                const svc = services[activeServiceIdx];
                return (
                  <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 py-5 sm:flex-row sm:items-center sm:px-6 lg:px-8">
                    <div className="max-w-2xl">
                      <p className="text-xs font-semibold tracking-wider text-[#1D4ED8] uppercase">
                        {svc.title}
                      </p>
                      <p className="mt-1 text-sm text-[#334E68]">{svc.detail}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      {svc.href ? (
                        <a
                          href={svc.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF]"
                        >
                          <span>{svc.actionLabel}</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => svc.onAction?.()}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF]"
                        >
                          <span>{svc.actionLabel}</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={svc.onSecondary}
                        className="rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
                      >
                        {svc.secondaryLabel}
                      </button>
                    </div>
                  </div>
                );
              })()}
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* 3. Featured Collections */}
      <section id="featured-collections" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E2E8F0] pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.14em] text-[#1D4ED8] uppercase">
              Curated Departments
            </p>
            <h2 className="mt-1.5 font-serif text-3xl font-semibold text-[#0F172A]">
              Featured Collections
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#1E40AF] whitespace-nowrap shrink-0"
          >
            <span>View All Categories</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.slice(0, 6).map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => navigate(`/shop?category=${encodeURIComponent(cat.slug)}`)}
              className="group flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-[#F4F8FF]/60 p-5 text-left transition-all duration-150 hover:border-[#1D4ED8] hover:bg-[#EFF5FF]"
            >
              <div>
                <h3 className="font-serif text-xl font-semibold text-[#0F172A] group-hover:text-[#1D4ED8]">
                  {cat.name}
                </h3>
                <p className="mt-1 line-clamp-1 text-xs text-[#64748B]">{cat.description}</p>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-[#1D4ED8] transition-transform group-hover:translate-x-1" />
            </button>
          ))}
        </div>
      </section>

      {/* 4. New Arrivals */}
      <section id="new-arrivals" className="border-t border-[#E2E8F0] bg-[#F4F8FF]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-[#E2E8F0] pb-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.14em] text-[#1D4ED8] uppercase">
                Latest Releases
              </p>
              <h2 className="mt-1.5 font-serif text-3xl font-semibold text-[#0F172A]">
                New Arrivals
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/shop?tag=new_arrival')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#1E40AF] whitespace-nowrap shrink-0"
            >
              <span>Shop All New Arrivals</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {newArrivals.slice(0, 3).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 5. Trending Designs */}
      <section id="trending" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E2E8F0] pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.14em] text-[#1D4ED8] uppercase">
              Most Desired Now
            </p>
            <h2 className="mt-1.5 font-serif text-3xl font-semibold text-[#0F172A]">
              Trending Designs
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/shop?tag=trending')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#1E40AF] whitespace-nowrap shrink-0"
          >
            <span>Explore Trending</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {trending.slice(0, 3).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 6. Best Sellers */}
      <section id="best-sellers" className="border-t border-[#E2E8F0] bg-[#F4F8FF]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-[#E2E8F0] pb-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.14em] text-[#1D4ED8] uppercase">
                Client Favorites
              </p>
              <h2 className="mt-1.5 font-serif text-3xl font-semibold text-[#0F172A]">
                Best Sellers
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/shop?tag=best_seller')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#1E40AF] whitespace-nowrap shrink-0"
            >
              <span>Shop Best Sellers</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {bestSellers.slice(0, 3).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 7. Exclusive Offers & Special Discounts */}
      {activeOffers.length > 0 && (
        <section id="exclusive-offers" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-[#E2E8F0] pb-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.14em] text-[#1D4ED8] uppercase">
                Atelier Privileges
              </p>
              <h2 className="mt-1.5 font-serif text-3xl font-semibold text-[#0F172A]">
                Exclusive Offers &amp; Special Discounts
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/offers')}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1E40AF] whitespace-nowrap shrink-0"
            >
              <span>View All {activeOffers.length} Offers</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {featuredOffers.map((offer) => (
              <article
                key={offer.id}
                className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs transition-all hover:border-[#BFDBFE] hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#1D4ED8]">
                      {getOfferTypeLabel(offer.offer_type)}
                    </span>
                    {offer.min_order_amount > 0 && (
                      <span className="text-[#64748B] tabular-nums">
                        Min. {formatINR(offer.min_order_amount)}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 font-serif text-2xl font-semibold text-[#0F172A]">
                    {offer.title}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-[#1D4ED8]">{offer.subtitle}</p>
                  <p className="mt-3 text-sm leading-relaxed text-[#334E68]">{offer.description}</p>
                </div>

                <div className="mt-6 border-t border-[#F1F5F9] pt-4">
                  {offer.coupon_code && (
                    <div className="mb-3 flex items-center justify-between rounded-lg border border-dashed border-[#93C5FD] bg-[#F4F8FF] px-3.5 py-2">
                      <span className="font-mono text-xs font-semibold tracking-wider text-[#0F172A]">
                        {offer.coupon_code}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyCode(offer.coupon_code!)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:text-[#1E40AF]"
                      >
                        {copiedCode === offer.coupon_code ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => handleShopOffer(offer.applicable_category, offer.coupon_code)}
                    className="w-full rounded-lg bg-[#1D4ED8] py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1E40AF]"
                  >
                    Shop This Offer
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* Special Discounts Compact Strip */}
          {discountHighlights.length > 0 && (
            <div className="mt-8 rounded-xl border border-[#BFDBFE] bg-[#F4F8FF] p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h3 className="font-serif text-xl font-semibold text-[#0F172A]">
                    Special Discounts Available Now
                  </h3>
                  <p className="mt-1 text-xs text-[#334E68]">
                    Apply eligible promo codes at checkout or share directly via WhatsApp.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  {discountHighlights.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => handleShopOffer(d.applicable_category, d.coupon_code)}
                      className="rounded-lg border border-[#1D4ED8] bg-white px-4 py-2 text-xs font-semibold text-[#1D4ED8] transition-colors hover:bg-[#1D4ED8] hover:text-white"
                    >
                      {d.coupon_code ? `${d.coupon_code} · ` : ''}
                      {d.discount_type === 'percentage'
                        ? `${d.discount_value}% Off`
                        : `${formatINR(d.discount_value)} Off`}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* 8. About & Customer Testimonials */}
      <section id="about" className="border-y border-[#E2E8F0] bg-[#F4F8FF]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12">
            <div className="flex flex-col justify-center lg:col-span-5">
              <p className="text-xs font-semibold tracking-[0.14em] text-[#1D4ED8] uppercase">
                About Our Atelier
              </p>
              <h2
                className="mt-2 font-serif text-3xl font-semibold leading-tight text-[#0F172A] sm:text-4xl"
                style={{ textWrap: 'balance' }}
              >
                {settings.about_headline || 'Handcrafted Heritage from Kasba Kandhala'}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#334E68]">
                {settings.about_story}
              </p>
              <div className="mt-5 flex items-start gap-2.5 text-sm font-medium text-[#0F172A]">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8]" />
                <span>{settings.business_address || 'Kasba Kandhala, District Shamli, Uttar Pradesh, India'}</span>
              </div>
              <div className="mt-7">
                <button
                  type="button"
                  onClick={() => navigate('/contact')}
                  className="rounded-lg border border-[#1D4ED8] bg-white px-6 py-3 text-xs font-semibold text-[#1D4ED8] transition-colors hover:bg-[#1D4ED8] hover:text-white"
                >
                  Visit Atelier &amp; Contact Us
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="flex items-center justify-between border-b border-[#CBD5E1] pb-4">
                <h3 className="font-serif text-2xl font-semibold text-[#0F172A]">
                  Customer Testimonials
                </h3>
                <span className="text-xs font-medium text-[#64748B]">Verified Client Reviews</span>
              </div>

              {reviews.length === 0 ? (
                <p className="mt-6 text-sm text-[#334E68]">
                  Verified client testimonials will appear here as orders are delivered.
                </p>
              ) : (
                <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {reviews.slice(0, 4).map((rev) => (
                    <div
                      key={rev.id}
                      className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-5"
                    >
                      <div>
                        <div className="flex items-center gap-1 text-[#1D4ED8]" aria-label={`${rev.rating} out of 5 stars`}>
                          {Array.from({ length: rev.rating }).map((_, idx) => (
                            <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                          ))}
                        </div>
                        {rev.title && (
                          <h4 className="mt-2.5 font-serif text-lg font-semibold text-[#0F172A]">
                            {rev.title}
                          </h4>
                        )}
                        <p className="mt-2 text-sm leading-relaxed text-[#334E68]">
                          &ldquo;{rev.comment}&rdquo;
                        </p>
                      </div>
                      <div className="mt-4 border-t border-[#F1F5F9] pt-3 text-xs text-[#64748B]">
                        <span className="font-semibold text-[#0F172A]">{rev.author_name}</span>
                        {rev.author_city && <span> · {rev.author_city}</span>}
                        {rev.product_slug && (
                          <button
                            type="button"
                            onClick={() => navigate(`/product/${rev.product_slug}`)}
                            className="mt-1 block text-left font-medium text-[#1D4ED8] hover:underline"
                          >
                            {rev.product_name}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 9. Instagram Gallery & Newsletter Subscription */}
      <section id="instagram" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.14em] text-[#1D4ED8] uppercase">
              Instagram Gallery
            </p>
            <h2 className="mt-1.5 font-serif text-3xl font-semibold text-[#0F172A]">
              {settings.instagram_handle || '@nahidfashiondesigner'}
            </h2>
          </div>
          <a
            href="/shop"
            onClick={(e) => {
              e.preventDefault();
              navigate('/shop');
            }}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#1D4ED8] hover:text-[#1E40AF]"
          >
            <Instagram className="h-4 w-4" />
            <span>Shop the Lookbook</span>
          </a>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {lookbookImages.map((item) => (
            <a
              key={item.slug}
              href={`/product/${item.slug}`}
              onClick={(e) => {
                e.preventDefault();
                navigate(`/product/${item.slug}`);
              }}
              className="group relative aspect-[3/4] overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F4F8FF]"
            >
              <SafeImage
                src={item.src}
                alt={item.name}
                className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
              />
            </a>
          ))}
        </div>

        <div className="mt-16 rounded-2xl border border-[#BFDBFE] bg-[#F4F8FF] px-6 py-12 text-center sm:px-12">
          <p className="text-xs font-semibold tracking-[0.14em] text-[#1D4ED8] uppercase">
            Newsletter Subscription
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-[#0F172A]">
            Stay Updated on New Collections &amp; Exclusive Offers
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm text-[#334E68]">
            Subscribe to receive seasonal couture releases, bridal lookbooks, and subscriber-only discount privileges.
          </p>
          <form
            onSubmit={handleNewsletterSubmit}
            className="mx-auto mt-7 flex max-w-md flex-col gap-3 sm:flex-row"
          >
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 rounded-lg border border-[#CBD5E1] bg-white px-4 py-3 text-sm text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none"
            />
            <button
              type="submit"
              disabled={submittingNews}
              className="rounded-lg bg-[#1D4ED8] px-6 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#1E40AF] disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {submittingNews ? 'Subscribing...' : 'Subscribe'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
