import React, { useEffect, useState } from 'react';
import {
  Check,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Star,
  Truck,
} from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppProductUrl, formatINR } from '../lib/format';
import type { Product, Review } from '../types';

export function ProductDetailPage({ slug }: { slug: string }) {
  const {
    navigate,
    addToCart,
    wishlistIds,
    toggleWishlist,
    storefront,
    authToken,
    showToast,
  } = useStore();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [ratingSummary, setRatingSummary] = useState<{ average: number; count: number }>({
    average: 0,
    count: 0,
  });
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewCity, setReviewCity] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    setLoading(true);
    setActiveImageIdx(0);
    setQuantity(1);
    fetch(`/api/products/${encodeURIComponent(slug)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.product) {
          setProduct(data.product);
          setSelectedSize(data.product.sizes[0] || 'Standard');
          setSelectedColor(data.product.colors[0] || 'Original');
          setReviews(data.reviews || []);
          setRatingSummary(data.ratingSummary || { average: 0, count: 0 });
          setRelated(data.related || []);
          document.title = `${data.product.name} — NAHID FASHION DESIGNER`;
        } else {
          setProduct(null);
        }
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <p className="font-serif text-2xl text-[#0F172A]">Loading garment details...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="font-serif text-3xl font-semibold text-[#0F172A]">Piece Not Found</h1>
        <p className="mt-3 text-sm text-[#334E68]">
          This creation may have been archived or moved to another collection.
        </p>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="mt-6 rounded-lg bg-[#1D4ED8] px-6 py-3 text-xs font-semibold text-white hover:bg-[#1E40AF]"
        >
          Return to Catalog
        </button>
      </div>
    );
  }

  const isSaved = wishlistIds.includes(product.id);
  const hasDiscount =
    product.discounted_price !== null && product.discounted_price < product.regular_price;
  const discountPct = hasDiscount
    ? Math.round(((product.regular_price - product.effective_price) / product.regular_price) * 100)
    : 0;

  const whatsappUrl = buildWhatsAppProductUrl({
    whatsappNumber: storefront?.settings?.whatsapp_number,
    product,
    size: selectedSize,
    color: selectedColor,
    quantity,
  });

  const handleBuyNow = () => {
    addToCart(product, {
      size: selectedSize,
      color: selectedColor,
      quantity,
      openDrawer: false,
    });
    navigate('/checkout');
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken) {
      showToast('Please sign in to post a customer review.', 'info');
      navigate('/account');
      return;
    }
    setSubmittingReview(true);
    try {
      const res = await fetch(`/api/products/${product.id}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          rating: reviewRating,
          title: reviewTitle,
          city: reviewCity,
          comment: reviewComment,
        }),
      });
      const data = (await res.json()) as { review?: Review; error?: string };
      if (!res.ok || !data.review) {
        showToast(data.error || 'Could not submit review.', 'error');
        return;
      }
      const nextReviews = [data.review, ...reviews];
      setReviews(nextReviews);
      const avg = Number(
        (nextReviews.reduce((s, r) => s + r.rating, 0) / nextReviews.length).toFixed(1)
      );
      setRatingSummary({ average: avg, count: nextReviews.length });
      setReviewTitle('');
      setReviewComment('');
      showToast('Thank you for sharing your review.');
    } catch {
      showToast('Network error submitting review.', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  const productLdJson = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    sku: product.sku,
    description: product.description,
    brand: { '@type': 'Brand', name: 'NAHID FASHION DESIGNER' },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'INR',
      price: String(product.effective_price),
      availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productLdJson) }}
      />

      <nav className="mb-8 flex items-center gap-2 text-xs text-[#64748B]" aria-label="Breadcrumb">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigate('/');
          }}
          className="hover:text-[#1D4ED8]"
        >
          Home
        </a>
        <span>/</span>
        <a
          href={`/shop?category=${encodeURIComponent(product.category_slug)}`}
          onClick={(e) => {
            e.preventDefault();
            navigate(`/shop?category=${encodeURIComponent(product.category_slug)}`);
          }}
          className="capitalize hover:text-[#1D4ED8]"
        >
          {product.category_slug.replace(/-/g, ' ')}
        </a>
        <span>/</span>
        <span className="truncate font-medium text-[#0F172A]">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <div className="aspect-[3/4] w-full overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F4F8FF]">
            <SafeImage
              src={product.images[activeImageIdx] || product.images[0]}
              alt={product.name}
              fallbackTitle={product.name}
              className="h-full w-full object-cover object-top"
            />
          </div>

          {product.images.length > 1 && (
            <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">
              {product.images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`aspect-[3/4] overflow-hidden rounded-lg border transition-all ${
                    activeImageIdx === idx
                      ? 'border-[#1D4ED8] ring-2 ring-[#1D4ED8]/30'
                      : 'border-[#E2E8F0] opacity-75 hover:opacity-100'
                  }`}
                >
                  <SafeImage src={img} alt={`${product.name} view ${idx + 1}`} className="h-full w-full object-cover object-top" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-24">
            <div className="flex items-center gap-2 text-xs text-[#64748B]">
              <span className="font-medium text-[#1D4ED8] capitalize">
                {product.category_slug.replace(/-/g, ' ')}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{product.sku}</span>
            </div>

            <h1 className="mt-2 font-serif text-3xl font-semibold leading-tight text-[#0F172A] sm:text-4xl">
              {product.name}
            </h1>

            {ratingSummary.count > 0 && (
              <div className="mt-3 flex items-center gap-2 text-xs text-[#334E68]">
                <div className="flex items-center gap-0.5 text-[#1D4ED8]">
                  <Star className="h-3.5 w-3.5 fill-current" />
                  <span className="ml-1 font-semibold text-[#0F172A] tabular-nums">
                    {ratingSummary.average}
                  </span>
                </div>
                <span>({ratingSummary.count} client reviews)</span>
              </div>
            )}

            <div className="mt-5 flex items-baseline gap-3 border-y border-[#E2E8F0] py-4 tabular-nums">
              <span className="text-2xl font-bold text-[#0F172A]">
                {formatINR(product.effective_price)}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-base text-[#94A3B8] line-through">
                    {formatINR(product.regular_price)}
                  </span>
                  <span className="text-xs font-semibold text-[#1D4ED8] uppercase">
                    Save {discountPct}%
                  </span>
                </>
              )}
            </div>

            <p className="mt-5 text-sm leading-relaxed text-[#334E68]">{product.description}</p>

            <div className="mt-5 flex items-center gap-2 text-xs font-medium">
              {product.stock > 0 ? (
                <span className="inline-flex items-center gap-1.5 text-[#15803D]">
                  <Check className="h-3.5 w-3.5" />
                  <span>In Stock ({product.stock} available)</span>
                </span>
              ) : (
                <span className="text-red-700">Currently Out of Stock</span>
              )}
            </div>

            {product.sizes.length > 0 && (
              <div className="mt-6">
                <span className="text-xs font-semibold tracking-wider text-[#0F172A] uppercase">
                  Select Size
                </span>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`rounded-lg border px-4 py-2 text-xs font-semibold transition-colors ${
                        selectedSize === size
                          ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                          : 'border-[#CBD5E1] bg-white text-[#0F172A] hover:border-[#1D4ED8]'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.colors.length > 0 && (
              <div className="mt-5">
                <span className="text-xs font-semibold tracking-wider text-[#0F172A] uppercase">
                  Color Palette
                </span>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {product.colors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      className={`rounded-lg border px-4 py-2 text-xs font-semibold transition-colors ${
                        selectedColor === color
                          ? 'border-[#1D4ED8] bg-[#EFF5FF] text-[#1D4ED8]'
                          : 'border-[#CBD5E1] bg-white text-[#0F172A] hover:border-[#1D4ED8]'
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 flex items-center gap-4">
              <span className="text-xs font-semibold tracking-wider text-[#0F172A] uppercase">
                Quantity
              </span>
              <div className="inline-flex items-center rounded-lg border border-[#CBD5E1] bg-[#F4F8FF]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-10 w-10 items-center justify-center hover:bg-white"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-10 text-center text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))}
                  aria-label="Increase quantity"
                  className="flex h-10 w-10 items-center justify-center hover:bg-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="mt-7 space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={product.stock <= 0}
                  onClick={() =>
                    addToCart(product, { size: selectedSize, color: selectedColor, quantity })
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] py-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:bg-[#CBD5E1]"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>Add to Cart</span>
                </button>

                <button
                  type="button"
                  disabled={product.stock <= 0}
                  onClick={handleBuyNow}
                  className="inline-flex items-center justify-center rounded-lg bg-[#0F172A] py-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#1E293B] disabled:cursor-not-allowed disabled:bg-[#CBD5E1]"
                >
                  Buy Now
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#1D4ED8] bg-white py-3 text-xs font-semibold text-[#1D4ED8] hover:bg-[#EFF5FF]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Order on WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#CBD5E1] bg-white py-3 text-xs font-semibold text-[#0F172A] hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
                >
                  <Heart className={`h-4 w-4 ${isSaved ? 'fill-current text-[#1D4ED8]' : ''}`} />
                  <span>{isSaved ? 'Saved in Wishlist' : 'Save to Wishlist'}</span>
                </button>
              </div>
            </div>

            <div className="mt-7 space-y-3 border-t border-[#E2E8F0] pt-5 text-xs leading-relaxed text-[#334E68]">
              {product.fabric_care && (
                <div>
                  <span className="font-semibold text-[#0F172A]">Fabric &amp; Care: </span>
                  <span>{product.fabric_care}</span>
                </div>
              )}
              <div className="flex items-start gap-2">
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8]" />
                <span>
                  Dispatched from Kasba Kandhala, District Shamli. Complimentary shipping above{' '}
                  {formatINR(Number(storefront?.settings?.free_shipping_threshold || 4999))}.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-20 border-t border-[#E2E8F0] pt-14">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="font-serif text-3xl font-semibold text-[#0F172A]">
              Client Reviews &amp; Ratings
            </h2>
            <p className="mt-2 text-sm text-[#334E68]">
              {ratingSummary.count > 0
                ? `Rated ${ratingSummary.average} out of 5 across ${ratingSummary.count} reviews.`
                : 'Be the first patron to review this creation.'}
            </p>

            <form
              onSubmit={handleReviewSubmit}
              className="mt-6 space-y-4 rounded-xl border border-[#E2E8F0] bg-[#F4F8FF] p-6"
            >
              <h3 className="font-serif text-xl font-semibold text-[#0F172A]">Write a Review</h3>
              <div>
                <label className="block text-xs font-medium text-[#334E68]">Rating</label>
                <div className="mt-1.5 flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      aria-label={`Rate ${star} stars`}
                      className="p-1 text-[#1D4ED8]"
                    >
                      <Star className={`h-5 w-5 ${star <= reviewRating ? 'fill-current' : 'text-[#CBD5E1]'}`} />
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  placeholder="Headline (optional)"
                  className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm focus:border-[#1D4ED8] focus:outline-none"
                />
                <input
                  type="text"
                  value={reviewCity}
                  onChange={(e) => setReviewCity(e.target.value)}
                  placeholder="Your City (optional)"
                  className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>
              <textarea
                rows={3}
                required
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share your thoughts on fabric, embroidery, and fit..."
                className="w-full rounded-lg border border-[#CBD5E1] bg-white p-3 text-sm focus:border-[#1D4ED8] focus:outline-none"
              />
              <button
                type="submit"
                disabled={submittingReview}
                className="rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1E40AF] disabled:opacity-50"
              >
                {submittingReview ? 'Submitting...' : authToken ? 'Submit Review' : 'Sign In to Review'}
              </button>
            </form>
          </div>

          <div className="space-y-4 lg:col-span-7">
            {reviews.length === 0 ? (
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-8 text-sm text-[#64748B]">
                No reviews published for this garment yet.
              </div>
            ) : (
              reviews.map((rev) => (
                <div key={rev.id} className="rounded-xl border border-[#E2E8F0] bg-white p-6">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-1 text-[#1D4ED8]">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </div>
                    <span className="text-xs text-[#64748B]">
                      {new Date(rev.created_at).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                  {rev.title && (
                    <h4 className="mt-2 font-serif text-lg font-semibold text-[#0F172A]">{rev.title}</h4>
                  )}
                  <p className="mt-2 text-sm leading-relaxed text-[#334E68]">{rev.comment}</p>
                  <p className="mt-3 text-xs text-[#64748B]">
                    <span className="font-semibold text-[#0F172A]">{rev.author_name}</span>
                    {rev.author_city && ` · ${rev.author_city}`}
                    {Boolean(rev.is_verified_purchase) && ' · Verified Purchase'}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-20 border-t border-[#E2E8F0] pt-14">
          <h2 className="font-serif text-3xl font-semibold text-[#0F172A]">
            Complementary Pieces
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
