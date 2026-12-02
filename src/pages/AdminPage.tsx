import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  FolderTree,
  Package,
  Plus,
  RotateCcw,
  Settings,
  ShoppingBag,
  Tag,
  Trash2,
} from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { formatINR, getOfferTypeLabel } from '../lib/format';
import type { Category, Offer, Product } from '../types';

type StudioTab = 'overview' | 'orders' | 'products' | 'categories' | 'offers' | 'settings';

const inputClass =
  'w-full rounded-lg border border-[#CBD5E1] bg-[#F4F8FF]/50 px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#1D4ED8] focus:bg-white focus:outline-none';

export function AdminPage() {
  const {
    storefront,
    orders,
    updateOrderStatus,
    updateStorefrontData,
    resetStorefrontData,
    navigate,
    showToast,
  } = useStore();

  const [activeTab, setActiveTab] = useState<StudioTab>('overview');

  // Product Form
  const [pName, setPName] = useState('');
  const [pSku, setPSku] = useState('');
  const [pCategory, setPCategory] = useState('womens-fashion');
  const [pRegularPrice, setPRegularPrice] = useState('');
  const [pDiscountPrice, setPDiscountPrice] = useState('');
  const [pStock, setPStock] = useState('10');
  const [pImageUrl, setPImageUrl] = useState('/assets/aistudio/image_063fc534.png');
  const [pDescription, setPDescription] = useState('');

  // Category Form
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');

  // Offer Form
  const [oTitle, setOTitle] = useState('');
  const [oSubtitle, setOSubtitle] = useState('');
  const [oCouponCode, setOCouponCode] = useState('');
  const [oDiscountValue, setODiscountValue] = useState('15');

  // Settings Form
  const [brandName, setBrandName] = useState(storefront.settings.brand_name || 'NAHID FASHION DESIGNER');
  const [whatsappNum, setWhatsappNum] = useState(storefront.settings.whatsapp_number || '+91 7500491429');
  const [address, setAddress] = useState(
    storefront.settings.business_address || 'Kasba Kandhala, District Shamli, Uttar Pradesh, India'
  );

  useEffect(() => {
    document.title = 'Atelier Studio — NAHID FASHION DESIGNER';
  }, []);

  const products = storefront.products;
  const categories = storefront.categories;
  const offers = storefront.offers;

  const totalRevenue = orders.reduce((sum, o) => sum + o.total_amount, 0);
  const lowStockCount = products.filter((p) => p.stock <= 4).length;

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName.trim() || !pRegularPrice) return;
    const reg = Number(pRegularPrice);
    const disc = pDiscountPrice ? Number(pDiscountPrice) : null;
    const nextProd: Product = {
      id: Date.now(),
      name: pName.trim(),
      slug: pName
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, ''),
      sku: pSku.trim() || `NFD-${Math.floor(100 + Math.random() * 900)}`,
      category_slug: pCategory,
      categories: [pCategory, 'new-arrivals'],
      description: pDescription.trim() || 'Crafted in our Kasba Kandhala boutique atelier.',
      fabric_care: 'Dry clean recommended.',
      regular_price: reg,
      discounted_price: disc,
      effective_price: disc ?? reg,
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Tailored'],
      colors: ['Atelier Original'],
      images: [pImageUrl.trim() || '/assets/aistudio/image_063fc534.png'],
      stock: Number(pStock) || 10,
      is_new_arrival: true,
      is_trending: true,
      is_best_seller: false,
      is_active: true,
      created_at: new Date().toISOString(),
    };
    updateStorefrontData((prev) => ({
      ...prev,
      products: [nextProd, ...prev.products],
    }));
    setPName('');
    setPSku('');
    setPRegularPrice('');
    setPDiscountPrice('');
    setPDescription('');
    showToast('Product added to local catalog.');
  };

  const handleDeleteProduct = (id: number) => {
    updateStorefrontData((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== id),
    }));
    showToast('Product removed.', 'info');
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    const nextCat: Category = {
      id: Date.now(),
      name: catName.trim(),
      slug: catName
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-'),
      description: catDesc.trim() || 'Curated designer wear.',
      sort_order: categories.length + 1,
      is_active: 1,
    };
    updateStorefrontData((prev) => ({
      ...prev,
      categories: [...prev.categories, nextCat],
    }));
    setCatName('');
    setCatDesc('');
    showToast('Category added.');
  };

  const handleAddOffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!oTitle.trim()) return;
    const nextOffer: Offer = {
      id: Date.now(),
      title: oTitle.trim(),
      subtitle: oSubtitle.trim() || 'Exclusive Boutique Privilege',
      description: oSubtitle.trim() || 'Valid on designer collections.',
      offer_type: 'flat_percentage',
      discount_type: 'percentage',
      discount_value: Number(oDiscountValue) || 15,
      min_order_amount: 5000,
      coupon_code: oCouponCode.trim().toUpperCase() || null,
      applicable_category: 'all',
      banner_image: '/assets/aistudio/image_a88367ab.png',
      starts_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + 30 * 86400000).toISOString(),
      is_active: 1,
    };
    updateStorefrontData((prev) => ({
      ...prev,
      offers: [nextOffer, ...prev.offers],
    }));
    setOTitle('');
    setOSubtitle('');
    setOCouponCode('');
    showToast('Offer published.');
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateStorefrontData((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        brand_name: brandName.trim(),
        whatsapp_number: whatsappNum.trim(),
        business_address: address.trim(),
      },
    }));
    showToast('Boutique settings updated.');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E2E8F0] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-[#1D4ED8] uppercase">
            Static Atelier Workspace
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-[#0F172A] sm:text-4xl">
            Storefront &amp; Catalog Studio
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              resetStorefrontData();
              showToast('Reset to hardcoded default catalog.', 'info');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#334E68] hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Defaults</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF]"
          >
            View Storefront
          </button>
        </div>
      </div>

      <div className="mt-6 flex gap-2 overflow-x-auto border-b border-[#E2E8F0] pb-3">
        {[
          { id: 'overview', label: 'Overview', icon: BarChart3 },
          { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingBag },
          { id: 'products', label: `Products (${products.length})`, icon: Package },
          { id: 'categories', label: `Categories (${categories.length})`, icon: FolderTree },
          { id: 'offers', label: `Offers (${offers.length})`, icon: Tag },
          { id: 'settings', label: 'Settings', icon: Settings },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as StudioTab)}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                activeTab === tab.id
                  ? 'bg-[#1D4ED8] text-white'
                  : 'border border-[#E2E8F0] bg-white text-[#334E68] hover:border-[#1D4ED8] hover:text-[#1D4ED8]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-8">
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'Catalog Creations', value: products.length },
              { label: 'Active Collections', value: categories.length },
              { label: 'Active Offers', value: offers.length },
              { label: 'Browser Orders Revenue', value: formatINR(totalRevenue) },
              { label: 'Low Stock Alerts', value: lowStockCount },
              { label: 'Orders Recorded', value: orders.length },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl border border-[#E2E8F0] bg-[#F4F8FF] p-5">
                <p className="text-xs font-medium text-[#64748B]">{stat.label}</p>
                <p className="mt-2 font-serif text-3xl font-semibold text-[#0F172A] tabular-nums">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F4F8FF] p-10 text-center text-sm text-[#334E68]">
                No orders recorded on this browser yet.
              </div>
            ) : (
              orders.map((ord) => (
                <div key={ord.id} className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="font-mono text-sm font-semibold text-[#0F172A]">{ord.order_code}</p>
                      <p className="text-xs text-[#64748B]">
                        {ord.customer_name} · {ord.customer_phone} · {ord.city}, {ord.state}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-[#0F172A] tabular-nums">
                        {formatINR(ord.total_amount)}
                      </span>
                      <select
                        value={ord.order_status}
                        onChange={(e) => {
                          updateOrderStatus(ord.id, e.target.value);
                          showToast(`Order ${ord.order_code} status updated.`);
                        }}
                        className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A]"
                      >
                        {['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map(
                          (st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          )
                        )}
                      </select>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'products' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleAddProduct}
              className="space-y-3 rounded-xl border border-[#E2E8F0] bg-[#F4F8FF] p-6 lg:col-span-5"
            >
              <h2 className="flex items-center gap-2 font-serif text-xl font-semibold text-[#0F172A]">
                <Plus className="h-4 w-4 text-[#1D4ED8]" />
                <span>Add Product</span>
              </h2>
              <input
                type="text"
                required
                value={pName}
                onChange={(e) => setPName(e.target.value)}
                placeholder="Product Name *"
                className={inputClass}
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={pSku}
                  onChange={(e) => setPSku(e.target.value)}
                  placeholder="SKU"
                  className={inputClass}
                />
                <select
                  value={pCategory}
                  onChange={(e) => setPCategory(e.target.value)}
                  className={inputClass}
                >
                  {categories.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <input
                  type="number"
                  required
                  value={pRegularPrice}
                  onChange={(e) => setPRegularPrice(e.target.value)}
                  placeholder="Price ₹ *"
                  className={inputClass}
                />
                <input
                  type="number"
                  value={pDiscountPrice}
                  onChange={(e) => setPDiscountPrice(e.target.value)}
                  placeholder="Sale ₹"
                  className={inputClass}
                />
                <input
                  type="number"
                  value={pStock}
                  onChange={(e) => setPStock(e.target.value)}
                  placeholder="Stock"
                  className={inputClass}
                />
              </div>
              <input
                type="text"
                value={pImageUrl}
                onChange={(e) => setPImageUrl(e.target.value)}
                placeholder="Image Path (/assets/aistudio/...)"
                className={inputClass}
              />
              <textarea
                rows={3}
                value={pDescription}
                onChange={(e) => setPDescription(e.target.value)}
                placeholder="Description"
                className={inputClass}
              />
              <button
                type="submit"
                className="w-full rounded-lg bg-[#1D4ED8] py-3 text-xs font-semibold text-white hover:bg-[#1E40AF]"
              >
                Add to Catalog
              </button>
            </form>

            <div className="space-y-3 lg:col-span-7">
              {products.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white p-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-14 w-12 shrink-0 overflow-hidden rounded-md bg-[#F4F8FF]">
                      <SafeImage src={p.images[0]} alt={p.name} className="h-full w-full object-cover object-top" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-serif text-base font-semibold text-[#0F172A]">
                        {p.name}
                      </p>
                      <p className="text-xs text-[#64748B] tabular-nums">
                        {formatINR(p.effective_price)} · Stock: {p.stock} · {p.sku}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteProduct(p.id)}
                    aria-label={`Remove ${p.name}`}
                    className="p-2 text-[#94A3B8] hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'categories' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleAddCategory}
              className="space-y-3 rounded-xl border border-[#E2E8F0] bg-[#F4F8FF] p-6 lg:col-span-5"
            >
              <h2 className="font-serif text-xl font-semibold text-[#0F172A]">Add Collection</h2>
              <input
                type="text"
                required
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="Collection Name *"
                className={inputClass}
              />
              <textarea
                rows={2}
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                placeholder="Short description"
                className={inputClass}
              />
              <button
                type="submit"
                className="w-full rounded-lg bg-[#1D4ED8] py-3 text-xs font-semibold text-white hover:bg-[#1E40AF]"
              >
                Add Collection
              </button>
            </form>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-7">
              {categories.map((cat) => (
                <div key={cat.id} className="rounded-xl border border-[#E2E8F0] bg-white p-4">
                  <p className="font-serif text-lg font-semibold text-[#0F172A]">{cat.name}</p>
                  <p className="mt-1 text-xs text-[#64748B]">{cat.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'offers' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleAddOffer}
              className="space-y-3 rounded-xl border border-[#E2E8F0] bg-[#F4F8FF] p-6 lg:col-span-5"
            >
              <h2 className="font-serif text-xl font-semibold text-[#0F172A]">Add Exclusive Offer</h2>
              <input
                type="text"
                required
                value={oTitle}
                onChange={(e) => setOTitle(e.target.value)}
                placeholder="Offer Title *"
                className={inputClass}
              />
              <input
                type="text"
                value={oSubtitle}
                onChange={(e) => setOSubtitle(e.target.value)}
                placeholder="Subtitle / Highlight"
                className={inputClass}
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={oCouponCode}
                  onChange={(e) => setOCouponCode(e.target.value)}
                  placeholder="Coupon Code"
                  className={inputClass}
                />
                <input
                  type="number"
                  value={oDiscountValue}
                  onChange={(e) => setODiscountValue(e.target.value)}
                  placeholder="Discount %"
                  className={inputClass}
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-lg bg-[#1D4ED8] py-3 text-xs font-semibold text-white hover:bg-[#1E40AF]"
              >
                Publish Offer
              </button>
            </form>
            <div className="space-y-3 lg:col-span-7">
              {offers.map((offer) => (
                <div key={offer.id} className="rounded-xl border border-[#E2E8F0] bg-white p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#1D4ED8] uppercase">
                      {getOfferTypeLabel(offer.offer_type)}
                    </span>
                    {offer.coupon_code && (
                      <span className="rounded bg-[#F4F8FF] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#0F172A]">
                        {offer.coupon_code}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 font-serif text-lg font-semibold text-[#0F172A]">{offer.title}</p>
                  <p className="text-xs text-[#64748B]">{offer.subtitle}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <form
            onSubmit={handleSaveSettings}
            className="max-w-xl space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-6"
          >
            <h2 className="font-serif text-2xl font-semibold text-[#0F172A]">Atelier Settings</h2>
            <div>
              <label className="block text-xs font-medium text-[#334E68]">Brand Name</label>
              <input
                type="text"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                className={`mt-1 ${inputClass}`}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#334E68]">WhatsApp Number</label>
              <input
                type="text"
                value={whatsappNum}
                onChange={(e) => setWhatsappNum(e.target.value)}
                className={`mt-1 ${inputClass}`}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#334E68]">Business Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className={`mt-1 ${inputClass}`}
              />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-[#1D4ED8] px-6 py-3 text-xs font-semibold text-white hover:bg-[#1E40AF]"
            >
              Save Settings
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
