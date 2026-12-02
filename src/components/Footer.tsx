import React, { useState } from 'react';
import { MapPin, MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BRAND_DP_LOGO } from '../data/fallbackCatalog';
import { buildWhatsAppGeneralUrl } from '../lib/format';

export function Footer() {
  const { navigate, storefront, showToast } = useStore();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const settings = storefront?.settings || {};
  const brandName = settings.brand_name || 'NAHID FASHION DESIGNER';
  const address = settings.business_address || 'Kasba Kandhala, District Shamli, Uttar Pradesh, India';
  const whatsapp = settings.whatsapp_number || '+91 7500491429';
  const contactEmail = settings.contact_email || 'atelier@nahidfashiondesigner.com';
  const hours = settings.opening_hours || 'Monday – Saturday, 10:30 AM – 8:00 PM IST';

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim().toLowerCase();
    if (!trimmed) return;
    setSubmitting(true);
    try {
      const existing = JSON.parse(localStorage.getItem('nfd_newsletter_emails_v1') || '[]') as string[];
      if (!existing.includes(trimmed)) {
        localStorage.setItem('nfd_newsletter_emails_v1', JSON.stringify([trimmed, ...existing]));
      }
    } catch {
      // ignore storage errors
    }
    showToast('Subscribed to Nahid Fashion Designer.');
    setEmail('');
    setSubmitting(false);
  };

  const navLink = (label: string, path: string) => (
    <a
      href={path}
      onClick={(e) => {
        e.preventDefault();
        navigate(path);
      }}
      className="text-sm text-[#334E68] transition-colors hover:text-[#1D4ED8]"
    >
      {label}
    </a>
  );

  return (
    <footer className="border-t border-[#E2E8F0] bg-[#F4F8FF] text-[#0F172A]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3">
              <img
                src={BRAND_DP_LOGO}
                alt="Nahid Fashion Designer Logo"
                className="h-11 w-11 shrink-0 rounded-full object-cover border border-[#CBD5E1] shadow-xs"
              />
              <h2 className="font-serif text-xl font-bold tracking-wide text-[#0F172A] sm:text-2xl">
                {brandName}
              </h2>
            </div>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#334E68]">
              {settings.about_story ||
                'Bespoke bridal lehengas, ceremonial menswear, and handcrafted Indian couture designed with timeless elegance.'}
            </p>
            <div className="mt-5 space-y-2 text-sm text-[#334E68]">
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8]" />
                <span>{address}</span>
              </p>
              <p className="text-xs text-[#64748B]">{hours}</p>
              <p>
                <a
                  href={buildWhatsAppGeneralUrl(whatsapp)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-semibold text-[#1D4ED8] hover:underline"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span className="tabular-nums">WhatsApp: {whatsapp}</span>
                </a>
              </p>
              <p className="text-xs text-[#64748B]">{contactEmail}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 lg:col-span-4">
            <div className="flex flex-col gap-2.5">
              <span className="text-xs font-semibold tracking-wider text-[#0F172A] uppercase">
                Collections
              </span>
              {navLink('All Creations', '/shop')}
              {navLink('Bridal Collection', '/shop?category=bridal-collection')}
              {navLink("Women's Fashion", '/shop?category=womens-fashion')}
              {navLink("Men's Fashion", '/shop?category=mens-fashion')}
              {navLink('Exclusive Offers', '/offers')}
            </div>

            <div className="flex flex-col gap-2.5">
              <span className="text-xs font-semibold tracking-wider text-[#0F172A] uppercase">
                Customer Care
              </span>
              {navLink('Customer Account', '/account')}
              {navLink('Shopping Bag', '/cart')}
              {navLink('Track Order', '/track-order')}
              {navLink('Contact & Location', '/contact')}
              {navLink('Admin Dashboard', '/admin')}
            </div>
          </div>

          <div className="lg:col-span-4">
            <span className="text-xs font-semibold tracking-wider text-[#0F172A] uppercase">
              Newsletter Dispatch
            </span>
            <p className="mt-3 text-sm leading-relaxed text-[#334E68]">
              Receive new arrival previews, bridal lookbooks, and exclusive offer codes.
            </p>
            <form onSubmit={handleSubscribe} className="mt-4 flex flex-col gap-2.5 sm:flex-row">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                aria-label="Email address for newsletter"
                className="flex-1 rounded-lg border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1D4ED8] focus:outline-none"
              />
              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1E40AF] disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                {submitting ? 'Joining...' : 'Subscribe'}
              </button>
            </form>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#E2E8F0] pt-7 text-xs text-[#64748B] sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} {brandName}. All rights reserved.
          </p>
          <p className="font-medium tracking-wider text-[#102A43]">
            Powered by DIAMONDZ TECHNOLOGIEZ
          </p>
        </div>
      </div>
    </footer>
  );
}
