import React, { useEffect, useRef, useState } from 'react';
import { Clock, Mail, MapPin, MessageCircle, Send } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppGeneralUrl, buildWhatsAppInquiryUrl, isSafeUrl } from '../lib/format';

export function ContactPage() {
  const { storefront, showToast } = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [lastWaUrl, setLastWaUrl] = useState('');
  const waAnchorRef = useRef<HTMLAnchorElement | null>(null);

  useEffect(() => {
    document.title = 'Contact & Atelier Location — NAHID FASHION DESIGNER';
  }, []);

  const settings = storefront?.settings || {};
  const address = settings.business_address || 'Kasba Kandhala, District Shamli, Uttar Pradesh, India';
  const whatsapp = settings.whatsapp_number || '+91 7500491429';
  const contactEmail = settings.contact_email || 'atelier@nahidfashiondesigner.com';
  const hours = settings.opening_hours || 'Monday – Saturday, 10:30 AM – 8:00 PM IST';

  const mapEmbedUrl = settings.map_embed_url?.trim() || '';
  const mapLat = settings.map_lat?.trim() || '';
  const mapLng = settings.map_lng?.trim() || '';

  const hasExactMapPin =
    (mapEmbedUrl && isSafeUrl(mapEmbedUrl)) ||
    (/^-?\d+(\.\d+)?$/.test(mapLat) && /^-?\d+(\.\d+)?$/.test(mapLng));

  const resolvedMapIframeSrc =
    mapEmbedUrl && isSafeUrl(mapEmbedUrl)
      ? mapEmbedUrl
      : hasExactMapPin
        ? `https://maps.google.com/maps?q=${encodeURIComponent(`${mapLat},${mapLng}`)}&z=16&output=embed`
        : '';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const waUrl = buildWhatsAppInquiryUrl({
      whatsappNumber: whatsapp,
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      subject: subject.trim(),
      message: message.trim(),
    });
    setLastWaUrl(waUrl);
    try {
      const existing = JSON.parse(localStorage.getItem('nfd_contact_inquiries_v1') || '[]') as Array<Record<string, unknown>>;
      const entry = {
        id: Date.now(),
        name,
        phone,
        email,
        subject,
        message,
        status: 'Sent to WhatsApp',
        created_at: new Date().toISOString(),
      };
      localStorage.setItem('nfd_contact_inquiries_v1', JSON.stringify([entry, ...existing]));
    } catch {
      // ignore storage errors
    }
    if (waAnchorRef.current) {
      waAnchorRef.current.href = waUrl;
      waAnchorRef.current.click();
    }
    setSent(true);
    setName('');
    setPhone('');
    setEmail('');
    setSubject('');
    setMessage('');
    showToast('Opening your inquiry in WhatsApp...');
  };

  return (
    <div className="bg-white">
      <section className="border-b border-[#E2E8F0] bg-[#F4F8FF]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.16em] text-[#1D4ED8] uppercase">
            Visit &amp; Inquiries
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-[#0F172A]">
            Nahid Fashion Designer Atelier
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#334E68]">
            Schedule a bespoke bridal fitting, inquire about custom sizing, or connect directly with our design studio in Kasba Kandhala.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div className="space-y-5 rounded-xl border border-[#E2E8F0] bg-white p-6">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#1D4ED8]" />
                <div>
                  <h2 className="font-serif text-xl font-semibold text-[#0F172A]">Atelier Address</h2>
                  <p className="mt-1 text-sm text-[#334E68]">{address}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-[#F1F5F9] pt-4">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#1D4ED8]" />
                <div>
                  <h2 className="font-serif text-xl font-semibold text-[#0F172A]">Studio Hours</h2>
                  <p className="mt-1 text-sm text-[#334E68]">{hours}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-[#F1F5F9] pt-4">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#1D4ED8]" />
                <div>
                  <h2 className="font-serif text-xl font-semibold text-[#0F172A]">Email &amp; Direct Line</h2>
                  <p className="mt-1 text-sm text-[#334E68]">{contactEmail}</p>
                  <p className="mt-1 text-sm font-semibold text-[#0F172A] tabular-nums">{whatsapp}</p>
                </div>
              </div>

              <a
                href={buildWhatsAppGeneralUrl(whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] py-3.5 text-xs font-semibold text-white hover:bg-[#1E40AF]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Chat on WhatsApp ({whatsapp})</span>
              </a>
            </div>

            {hasExactMapPin ? (
              <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
                <iframe
                  title="Nahid Fashion Designer Atelier Map"
                  src={resolvedMapIframeSrc}
                  className="h-72 w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            ) : (
              <div className="rounded-xl border border-[#BFDBFE] bg-[#F4F8FF] p-6 text-sm text-[#334E68]">
                <p className="font-serif text-lg font-semibold text-[#0F172A]">
                  Atelier Map Pin Pending Configuration
                </p>
                <p className="mt-2 text-xs leading-relaxed">
                  Exact interactive map directions will appear here once the business owner configures the verified latitude/longitude pin or Google Maps embed URL in Admin Settings. Meanwhile, reach us directly via WhatsApp at{' '}
                  <span className="font-semibold text-[#0F172A] tabular-nums">{whatsapp}</span> for live directions in Kasba Kandhala.
                </p>
              </div>
            )}
          </div>

          <div className="lg:col-span-7">
            <form onSubmit={handleSubmit} className="rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
              <a
                ref={waAnchorRef}
                href={lastWaUrl || buildWhatsAppGeneralUrl(whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className="sr-only"
              >
                Open WhatsApp Inquiry
              </a>
              <h2 className="font-serif text-2xl font-semibold text-[#0F172A]">
                Send an Inquiry Directly to WhatsApp
              </h2>
              <p className="mt-1 text-xs text-[#64748B]">
                Fill in your details below and submit—your message opens directly in our WhatsApp concierge ({whatsapp}).
              </p>
              {sent && (
                <div className="mt-4 flex flex-col items-start justify-between gap-3 rounded-lg border border-[#BFDBFE] bg-[#F4F8FF] px-4 py-3 text-sm text-[#0F172A] sm:flex-row sm:items-center">
                  <span>Your inquiry is ready for WhatsApp!</span>
                  {lastWaUrl && (
                    <a
                      href={lastWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#1D4ED8] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1E40AF] shrink-0"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>Open WhatsApp</span>
                    </a>
                  )}
                </div>
              )}
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#334E68]">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-[#F4F8FF]/40 px-3.5 py-2.5 text-sm focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#334E68]">Phone / WhatsApp *</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-[#F4F8FF]/40 px-3.5 py-2.5 text-sm focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#334E68]">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-[#F4F8FF]/40 px-3.5 py-2.5 text-sm focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#334E68]">Subject</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Bridal fitting, order inquiry, custom size"
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-[#F4F8FF]/40 px-3.5 py-2.5 text-sm focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#334E68]">Message *</label>
                  <textarea
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us about the occasion, preferred designs, or delivery timeline..."
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-[#F4F8FF]/40 p-3.5 text-sm focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-7 py-3.5 text-xs font-semibold text-white hover:bg-[#1E40AF]"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Send Inquiry on WhatsApp</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
