import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppGeneralUrl } from '../lib/format';

export function FloatingWhatsApp() {
  const { storefront, currentPath } = useStore();
  if (currentPath.startsWith('/admin')) return null;

  const whatsapp = storefront?.settings?.whatsapp_number || '+91 7500491429';
  const url = buildWhatsAppGeneralUrl(whatsapp);

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Nahid Fashion Designer on WhatsApp"
      className="fixed right-4 bottom-4 z-30 inline-flex h-11 items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 text-xs font-semibold text-white shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1E40AF] sm:right-6 sm:bottom-6"
    >
      <MessageCircle className="h-4 w-4" />
      <span className="hidden sm:inline">WhatsApp Order</span>
      <span className="sm:hidden">WhatsApp</span>
    </a>
  );
}
