import React, { useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { FALLBACK_PRODUCTS } from '../data/fallbackCatalog';

export function ShopPage() {
  const { currentPath, storefront, navigate } = useStore();

  const urlParams = useMemo(() => {
    const idx = currentPath.indexOf('?');
    return new URLSearchParams(idx >= 0 ? currentPath.slice(idx + 1) : '');
  }, [currentPath]);

  const initialCategory = urlParams.get('category') || 'all';
  const initialSearch = urlParams.get('search') || '';
  const initialTag = urlParams.get('tag') || '';

  const [category, setCategory] = useState(initialCategory);
  const [search, setSearch] = useState(initialSearch);
  const [tag, setTag] = useState(initialTag);
  const [sort, setSort] = useState('featured');
  const [inStockOnly, setInStockOnly] = useState(false);

  useEffect(() => {
    setCategory(urlParams.get('category') || 'all');
    setSearch(urlParams.get('search') || '');
    setTag(urlParams.get('tag') || '');
  }, [urlParams]);

  useEffect(() => {
    document.title = 'Collections & Shop — NAHID FASHION DESIGNER';
  }, []);

  const products = useMemo(() => {
    const source = storefront?.products?.length ? storefront.products : FALLBACK_PRODUCTS;
    let list = source.filter((p) => p.is_active);
    if (category && category !== 'all') {
      list = list.filter((p) => p.category_slug === category || p.categories.includes(category));
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q)
      );
    }
    if (tag === 'new_arrival') list = list.filter((p) => p.is_new_arrival);
    else if (tag === 'trending') list = list.filter((p) => p.is_trending);
    else if (tag === 'best_seller') list = list.filter((p) => p.is_best_seller);
    if (inStockOnly) list = list.filter((p) => p.stock > 0);
    if (sort === 'price_asc') list = [...list].sort((a, b) => a.effective_price - b.effective_price);
    else if (sort === 'price_desc') list = [...list].sort((a, b) => b.effective_price - a.effective_price);
    else if (sort === 'newest') list = [...list].sort((a, b) => b.id - a.id);
    return list;
  }, [category, search, tag, sort, inStockOnly, storefront]);

  const categories = storefront?.categories || [];

  return (
    <div className="bg-white">
      <section className="border-b border-[#E2E8F0] bg-[#F4F8FF]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.16em] text-[#1D4ED8] uppercase">
            Nahid Fashion Designer Catalog
          </p>
          <div className="mt-2 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h1 className="font-serif text-4xl font-semibold text-[#0F172A]">
                {category === 'all'
                  ? 'All Collections'
                  : categories.find((c) => c.slug === category)?.name ||
                    category.replace(/-/g, ' ')}
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-[#334E68]">
                Explore bridal lehengas, tailored sherwanis, Banarasi sarees, velvet evening gowns, and handcrafted accessories.
              </p>
            </div>
            <span className="text-xs font-medium text-[#64748B] tabular-nums">
              {products.length} {products.length === 1 ? 'creation' : 'creations'}
            </span>
          </div>

          {/* Category Filter Tabs */}
          <div className="mt-7 flex gap-2 overflow-x-auto pb-2">
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setTag('');
                navigate('/shop');
              }}
              className={`rounded-lg border px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                category === 'all' && !tag
                  ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                  : 'border-[#CBD5E1] bg-white text-[#334E68] hover:border-[#1D4ED8] hover:text-[#1D4ED8]'
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setCategory(cat.slug);
                  setTag('');
                }}
                className={`rounded-lg border px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  category === cat.slug
                    ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                    : 'border-[#CBD5E1] bg-white text-[#334E68] hover:border-[#1D4ED8] hover:text-[#1D4ED8]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Search, Tag & Sort Bar */}
          <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-wrap items-center gap-3">
              <div className="relative min-w-[240px] flex-1 max-w-sm">
                <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by piece, fabric, or SKU..."
                  className="w-full rounded-lg border border-[#CBD5E1] bg-white py-2.5 pr-9 pl-10 text-sm text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    aria-label="Clear search"
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[#64748B] hover:text-[#0F172A]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white p-1">
                {[
                  { key: '', label: 'All' },
                  { key: 'new_arrival', label: 'New Arrivals' },
                  { key: 'trending', label: 'Trending' },
                  { key: 'best_seller', label: 'Best Sellers' },
                ].map((t) => (
                  <button
                    key={t.label}
                    type="button"
                    onClick={() => setTag(t.key)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                      tag === t.key
                        ? 'bg-[#1D4ED8] text-white'
                        : 'text-[#334E68] hover:text-[#1D4ED8]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#334E68]">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="h-4 w-4 accent-[#1D4ED8]"
                />
                <span>In Stock Only</span>
              </label>

              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-[#64748B]" />
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  aria-label="Sort products"
                  className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-medium text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none"
                >
                  <option value="featured">Featured Curations</option>
                  <option value="newest">Newest First</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {products.length === 0 ? (
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F4F8FF] px-6 py-16 text-center">
            <p className="font-serif text-2xl font-semibold text-[#0F172A]">No matching pieces found</p>
            <p className="mt-2 text-sm text-[#334E68]">
              Try clearing your filters or browsing another department.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setSearch('');
                setTag('');
                setInStockOnly(false);
              }}
              className="mt-6 rounded-lg bg-[#1D4ED8] px-6 py-3 text-xs font-semibold text-white hover:bg-[#1E40AF]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
