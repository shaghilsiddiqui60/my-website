import React, { useState } from 'react';
import { Heart, MessageCircle, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppProductUrl, formatINR } from '../lib/format';
import type { Product } from '../types';
import { SafeImage } from './SafeImage';

export function ProductCard({ product }: { product: Product }) {
  const { navigate, addToCart, wishlistIds, toggleWishlist, storefront } = useStore();
  const [hovered, setHovered] = useState(false);

  const isSaved = wishlistIds.includes(product.id);
  const primaryImage = product.images[0];
  const secondaryImage = product.images[1] || product.images[0];
  const hasDiscount =
    product.discounted_price !== null && product.discounted_price < product.regular_price;
  const discountPct = hasDiscount
    ? Math.round(((product.regular_price - product.effective_price) / product.regular_price) * 100)
    : 0;

  const whatsappUrl = buildWhatsAppProductUrl({
    whatsappNumber: storefront?.settings?.whatsapp_number,
    product,
    size: product.sizes[0] || 'Standard',
    color: product.colors[0] || 'Original',
    quantity: 1,
  });

  return (
    <article
      className="group flex flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#BFDBFE] hover:shadow-md"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F4F8FF]">
        <a
          href={`/product/${product.slug}`}
          onClick={(e) => {
            e.preventDefault();
            navigate(`/product/${product.slug}`);
          }}
          className="block h-full w-full"
        >
          <SafeImage
            src={hovered && secondaryImage ? secondaryImage : primaryImage}
            alt={product.name}
            fallbackTitle={product.name}
            className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </a>

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
          className={`absolute top-3 right-3 inline-flex h-10 w-10 items-center justify-center rounded-lg border bg-white/95 shadow-sm transition-colors ${
            isSaved
              ? 'border-[#1D4ED8] text-[#1D4ED8]'
              : 'border-[#E2E8F0] text-[#334E68] hover:border-[#1D4ED8] hover:text-[#1D4ED8]'
          }`}
        >
          <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
        </button>

        {product.stock <= 0 && (
          <div className="absolute inset-x-0 bottom-0 bg-[#0F172A]/85 py-2 text-center text-xs font-medium tracking-wider text-white">
            Currently Sold Out
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="truncate font-medium text-[#64748B] capitalize">
              {product.category_slug.replace(/-/g, ' ')}
            </span>
            {hasDiscount ? (
              <span className="font-semibold text-[#1D4ED8] whitespace-nowrap shrink-0">
                Save {discountPct}%
              </span>
            ) : product.is_new_arrival ? (
              <span className="font-medium text-[#1D4ED8] whitespace-nowrap shrink-0">
                New Arrival
              </span>
            ) : null}
          </div>

          <a
            href={`/product/${product.slug}`}
            onClick={(e) => {
              e.preventDefault();
              navigate(`/product/${product.slug}`);
            }}
            className="mt-2 block font-serif text-lg font-semibold leading-snug text-[#0F172A] transition-colors group-hover:text-[#1D4ED8] line-clamp-2"
          >
            {product.name}
          </a>

          <div className="mt-2.5 flex items-baseline gap-2 tabular-nums">
            <span className="text-base font-bold text-[#0F172A]">
              {formatINR(product.effective_price)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-[#94A3B8] line-through">
                {formatINR(product.regular_price)}
              </span>
            )}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[#F1F5F9] pt-4">
          <button
            type="button"
            disabled={product.stock <= 0}
            onClick={() => addToCart(product)}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#1D4ED8] px-3 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:bg-[#CBD5E1] whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Add to Cart</span>
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#1D4ED8] bg-white px-3 py-2.5 text-xs font-semibold text-[#1D4ED8] transition-colors hover:bg-[#EFF5FF] whitespace-nowrap shrink-0"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </article>
  );
}
