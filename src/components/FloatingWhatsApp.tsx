import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppGeneralUrl } from '../lib/format';
import { smoothScrollStep, smoothScrollToTop } from '../lib/scroll';

export function FloatingWhatsApp() {
  const { storefront, currentPath } = useStore();
  const [showBackTop, setShowBackTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowBackTop(window.scrollY > 240);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (currentPath.startsWith('/admin')) return null;

  const whatsapp = storefront?.settings?.whatsapp_number || '+91 7500491429';
  const url = buildWhatsAppGeneralUrl(whatsapp);

  return (
    <div className="fixed right-4 bottom-14 z-30 flex items-center gap-2 sm:right-6 sm:bottom-14">
      <div className="flex items-center overflow-hidden rounded-lg border border-[#CBD5E1] bg-white/95 shadow-md backdrop-blur-sm">
        <button
          type="button"
          onClick={() => (showBackTop ? smoothScrollStep('up') : smoothScrollToTop())}
          aria-label="Smooth scroll up"
          title="Scroll Up"
          className="inline-flex h-11 w-10 items-center justify-center text-[#0F172A] hover:bg-[#EFF5FF] hover:text-[#1D4ED8]"
        >
          <ChevronUp className="h-4 w-4" />
        </button>
        <div className="h-6 w-px bg-[#E2E8F0]" aria-hidden="true" />
        <button
          type="button"
          onClick={() => smoothScrollStep('down')}
          aria-label="Smooth scroll down"
          title="Scroll Down"
          className="inline-flex h-11 w-10 items-center justify-center text-[#0F172A] hover:bg-[#EFF5FF] hover:text-[#1D4ED8]"
        >
          <ChevronDown className="h-4 w-4" />
        </button>
      </div>

      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Nahid Fashion Designer on WhatsApp"
        className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 text-xs font-semibold text-white shadow-lg transition-all duration-200 hover:bg-[#1E40AF]"
      >
        <MessageCircle className="h-4 w-4" />
        <span className="hidden sm:inline">WhatsApp Order</span>
        <span className="sm:hidden">WhatsApp</span>
      </a>
    </div>
  );
}
