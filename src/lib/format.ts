import type { CartItem, Product } from '../types';

export const DEFAULT_WHATSAPP_NUMBER = '+91 7500491429';

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function formatWhatsAppDigits(raw?: string): string {
  const digits = (raw || DEFAULT_WHATSAPP_NUMBER).replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits || '917500491429';
}

export function isSafeUrl(url?: string | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function buildWhatsAppProductUrl(params: {
  whatsappNumber?: string;
  product: Product;
  size: string;
  color: string;
  quantity: number;
}): string {
  const digits = formatWhatsAppDigits(params.whatsappNumber);
  const price = params.product.effective_price;
  const total = price * params.quantity;
  const message = [
    `Hello NAHID FASHION DESIGNER,`,
    `I would like to enquire & order this outfit:`,
    ``,
    `Product: ${params.product.name}`,
    `SKU: ${params.product.sku}`,
    `Size: ${params.size}`,
    `Color: ${params.color}`,
    `Quantity: ${params.quantity}`,
    `Price: ${formatINR(price)}`,
    `Estimated Total: ${formatINR(total)}`,
    ``,
    `Please confirm availability and stitching/delivery details.`,
  ].join('\n');

  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildWhatsAppCartUrl(params: {
  whatsappNumber?: string;
  items: CartItem[];
  couponCode?: string;
  discountAmount?: number;
  deliveryFee?: number;
  inquiryCode?: string;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  addressLine?: string;
  city?: string;
  district?: string;
  state?: string;
  pinCode?: string;
  notes?: string;
}): string {
  const digits = formatWhatsAppDigits(params.whatsappNumber);
  const subtotal = params.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = params.discountAmount || 0;
  const delivery = params.deliveryFee || 0;
  const estimatedTotal = Math.max(0, subtotal - discount) + delivery;

  const lines = params.items.map(
    (item, idx) =>
      `${idx + 1}. ${item.name} (SKU: ${item.sku})\n   Size: ${item.size} | Color: ${item.color} | Qty: ${item.quantity} | Price: ${formatINR(item.price)} × ${item.quantity} = ${formatINR(item.price * item.quantity)}`
  );

  const customerBlock =
    params.customerName || params.customerPhone || params.addressLine
      ? [
          ``,
          `--- Customer & Delivery Details ---`,
          ...(params.inquiryCode ? [`Inquiry Ref: ${params.inquiryCode}`] : []),
          ...(params.customerName ? [`Name: ${params.customerName}`] : []),
          ...(params.customerPhone ? [`Mobile: ${params.customerPhone}`] : []),
          ...(params.customerEmail ? [`Email: ${params.customerEmail}`] : []),
          ...(params.addressLine
            ? [
                `Address: ${params.addressLine}, ${params.city || ''}, ${params.district || ''}, ${params.state || ''} - ${params.pinCode || ''}`,
              ]
            : []),
          ...(params.notes ? [`Tailoring / Notes: ${params.notes}`] : []),
        ]
      : [];

  const message = [
    `Hello NAHID FASHION DESIGNER,`,
    `Here is my website order inquiry:`,
    ``,
    ...lines,
    ``,
    `Subtotal: ${formatINR(subtotal)}`,
    ...(params.couponCode && discount > 0 ? [`Coupon (${params.couponCode}): -${formatINR(discount)}`] : []),
    ...(delivery > 0 ? [`Delivery: ${formatINR(delivery)}`] : [`Delivery: Complimentary`]),
    `Estimated Total: ${formatINR(estimatedTotal)}`,
    ...customerBlock,
    ``,
    `Please confirm availability, stitching time, and next steps.`,
  ].join('\n');

  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildWhatsAppInquiryUrl(params: {
  whatsappNumber?: string;
  name: string;
  phone: string;
  email?: string;
  subject?: string;
  message: string;
}): string {
  const digits = formatWhatsAppDigits(params.whatsappNumber);
  const lines = [
    `Hello NAHID FASHION DESIGNER,`,
    `New Website Inquiry:`,
    ``,
    `Name: ${params.name}`,
    `Phone / WhatsApp: ${params.phone}`,
    ...(params.email ? [`Email: ${params.email}`] : []),
    ...(params.subject ? [`Subject: ${params.subject}`] : []),
    `Message: ${params.message}`,
  ];
  return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildWhatsAppGeneralUrl(whatsappNumber?: string, customText?: string): string {
  const digits = formatWhatsAppDigits(whatsappNumber);
  const text =
    customText ||
    'Hello NAHID FASHION DESIGNER, I would like assistance with your couture collections.';
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function getOfferTypeLabel(type: string): string {
  switch (type) {
    case 'flat_percentage':
      return 'Flat Percentage Offer';
    case 'limited_time':
      return 'Limited-Time Sale';
    case 'bogo':
      return 'Buy One Get One';
    case 'festival':
      return 'Festival Offer';
    case 'combo':
      return 'Combo Deal';
    default:
      return 'Special Discount';
  }
}

export function getCountdownParts(expiresAt: string): {
  expired: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
} {
  const diff = Date.parse(expiresAt) - Date.now();
  if (Number.isNaN(diff) || diff <= 0) {
    return { expired: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);
  return { expired: false, days, hours, minutes, seconds };
}
