import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Check,
  Edit3,
  FolderTree,
  Image as ImageIcon,
  LogOut,
  MessageSquare,
  Package,
  Plus,
  Settings,
  Shield,
  ShoppingBag,
  Star,
  Tag,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { formatINR, getOfferTypeLabel } from '../lib/format';
import type { Banner, Category, Offer, Order, Product, Review } from '../types';

type AdminTab =
  | 'overview'
  | 'orders'
  | 'products'
  | 'categories'
  | 'offers'
  | 'banners'
  | 'reviews'
  | 'customers'
  | 'settings';

interface DashboardAnalytics {
  totalRevenue: number;
  totalOrders: number;
  pendingOrders: number;
  deliveredOrders: number;
  totalProducts: number;
  lowStockCount: number;
  customerCount: number;
  newsletterCount: number;
  activeOffersCount: number;
}

const inputClass =
  'w-full rounded-lg border border-[#CBD5E1] bg-[#F4F8FF]/50 px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#1D4ED8] focus:bg-white focus:outline-none';

const compactInputClass =
  'w-full rounded-lg border border-[#CBD5E1] bg-[#F4F8FF]/50 px-3 py-2 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#1D4ED8] focus:bg-white focus:outline-none';

export function AdminPage() {
  const { adminToken, adminUser, setAdminSession, refreshStorefront, navigate, showToast } = useStore();

  const [authStatus, setAuthStatus] = useState<{
    envConfigured: boolean;
    hasAdminRecord: boolean;
    needsSetup: boolean;
  } | null>(null);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginName, setLoginName] = useState('Atelier Administrator');
  const [loginPassword, setLoginPassword] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [analytics, setAnalytics] = useState<DashboardAnalytics | null>(null);
  const [statusBreakdown, setStatusBreakdown] = useState<Array<{ status: string; count: number; value: number }>>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [orderFilter, setOrderFilter] = useState('All');
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [customers, setCustomers] = useState<Array<Record<string, unknown>>>([]);
  const [messages, setMessages] = useState<Array<Record<string, unknown>>>([]);
  const [subscribers, setSubscribers] = useState<Array<Record<string, unknown>>>([]);
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [gatewayEnvStatus, setGatewayEnvStatus] = useState<{
    razorpayConfigured: boolean;
    stripeConfigured: boolean;
    adminPasscodeEnvConfigured: boolean;
  } | null>(null);

  // Product Form State
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [pName, setPName] = useState('');
  const [pSku, setPSku] = useState('');
  const [pCategory, setPCategory] = useState('womens-fashion');
  const [pRegularPrice, setPRegularPrice] = useState('');
  const [pDiscountPrice, setPDiscountPrice] = useState('');
  const [pStock, setPStock] = useState('10');
  const [pSizes, setPSizes] = useState('XS, S, M, L, XL');
  const [pColors, setPColors] = useState('Royal Navy, Pearl White');
  const [pImages, setPImages] = useState<string[]>([]);
  const [pImageUrlInput, setPImageUrlInput] = useState('');
  const [pDescription, setPDescription] = useState('');
  const [pFabricCare, setPFabricCare] = useState('');
  const [pNewArrival, setPNewArrival] = useState(true);
  const [pTrending, setPTrending] = useState(false);
  const [pBestSeller, setPBestSeller] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);

  // Category Form State
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catOrder, setCatOrder] = useState('10');

  // Offer Form State
  const [editingOfferId, setEditingOfferId] = useState<number | null>(null);
  const [oTitle, setOTitle] = useState('');
  const [oSubtitle, setOSubtitle] = useState('');
  const [oDesc, setODesc] = useState('');
  const [oType, setOType] = useState('flat_percentage');
  const [oDiscountType, setODiscountType] = useState('percentage');
  const [oDiscountValue, setODiscountValue] = useState('15');
  const [oMinOrder, setOMinOrder] = useState('5000');
  const [oCouponCode, setOCouponCode] = useState('');
  const [oCategory, setOCategory] = useState('all');
  const [oExpiresAt, setOExpiresAt] = useState(() => {
    const d = new Date(Date.now() + 14 * 86400000);
    return d.toISOString().slice(0, 16);
  });

  // Banner Form State
  const [bTitle, setBTitle] = useState('');
  const [bSubtitle, setBSubtitle] = useState('');
  const [bCtaLabel, setBCtaLabel] = useState('Shop Now');
  const [bCtaLink, setBCtaLink] = useState('/shop');
  const [bImageUrl, setBImageUrl] = useState('');

  useEffect(() => {
    document.title = 'Admin Dashboard — NAHID FASHION DESIGNER';
    fetch('/api/admin/auth/status')
      .then((r) => r.json())
      .then(setAuthStatus)
      .catch(() => {});
  }, []);

  const fetchAdminData = useCallback(async () => {
    if (!adminToken) return;
    const headers = { Authorization: `Bearer ${adminToken}` };

    try {
      const [dashRes, ordRes, prodRes, catRes, offRes, banRes, revRes, custRes, msgRes, setRes] =
        await Promise.all([
          fetch('/api/admin/dashboard', { headers }),
          fetch('/api/admin/orders', { headers }),
          fetch('/api/admin/products', { headers }),
          fetch('/api/admin/categories', { headers }),
          fetch('/api/admin/offers', { headers }),
          fetch('/api/admin/banners', { headers }),
          fetch('/api/admin/reviews', { headers }),
          fetch('/api/admin/customers', { headers }),
          fetch('/api/admin/messages', { headers }),
          fetch('/api/admin/settings', { headers }),
        ]);

      if (dashRes.status === 401 || dashRes.status === 403) {
        setAdminSession(null, null);
        return;
      }

      const [dash, ord, prod, cat, off, ban, rev, cust, msg, set] = await Promise.all([
        dashRes.json(),
        ordRes.json(),
        prodRes.json(),
        catRes.json(),
        offRes.json(),
        banRes.json(),
        revRes.json(),
        custRes.json(),
        msgRes.json(),
        setRes.json(),
      ]);

      setAnalytics(dash.analytics);
      setStatusBreakdown(dash.statusBreakdown || []);
      setOrders(ord.orders || []);
      setProducts(prod.products || []);
      setCategories(cat.categories || []);
      setOffers(off.offers || []);
      setBanners(ban.banners || []);
      setReviews(rev.reviews || []);
      setCustomers(cust.customers || []);
      setMessages(msg.messages || []);
      setSubscribers(msg.subscribers || []);
      setSettings(set.settings || {});
      setGatewayEnvStatus(set.gatewayEnvStatus || null);
    } catch {
      showToast('Failed to load admin data.', 'error');
    }
  }, [adminToken, setAdminSession, showToast]);

  useEffect(() => {
    fetchAdminData();
  }, [fetchAdminData]);

  const handleAdminAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthSubmitting(true);
    try {
      const endpoint = authStatus?.needsSetup ? '/api/admin/auth/claim' : '/api/admin/auth/login';
      const body = authStatus?.needsSetup
        ? { name: loginName, email: loginEmail, password: loginPassword }
        : { email: loginEmail, password: loginPassword };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Admin authentication failed.', 'error');
        return;
      }
      setAdminSession(data.token, data.user);
      setLoginPassword('');
      showToast('Signed in to Atelier Admin Dashboard.');
    } catch {
      showToast('Network error during admin sign in.', 'error');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleImageFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, onDone: (url: string) => void) => {
    const files = e.target.files;
    if (!files || !adminToken) return;
    setUploadingImg(true);
    try {
      for (const file of Array.from(files)) {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(new Error('Read error'));
          reader.readAsDataURL(file);
        });
        const res = await fetch('/api/admin/upload', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({ dataUrl, filename: file.name }),
        });
        const data = (await res.json()) as { url?: string; error?: string };
        if (res.ok && data.url) {
          onDone(data.url);
        } else {
          showToast(data.error || 'Image upload failed.', 'error');
        }
      }
    } finally {
      setUploadingImg(false);
      e.target.value = '';
    }
  };

  const resetProductForm = () => {
    setEditingProductId(null);
    setPName('');
    setPSku('');
    setPCategory(categories[0]?.slug || 'womens-fashion');
    setPRegularPrice('');
    setPDiscountPrice('');
    setPStock('10');
    setPSizes('XS, S, M, L, XL');
    setPColors('Royal Navy, Pearl White');
    setPImages([]);
    setPDescription('');
    setPFabricCare('');
    setPNewArrival(true);
    setPTrending(false);
    setPBestSeller(false);
  };

  const startEditProduct = (prod: Product) => {
    setEditingProductId(prod.id);
    setPName(prod.name);
    setPSku(prod.sku);
    setPCategory(prod.category_slug);
    setPRegularPrice(String(prod.regular_price));
    setPDiscountPrice(prod.discounted_price ? String(prod.discounted_price) : '');
    setPStock(String(prod.stock));
    setPSizes(prod.sizes.join(', '));
    setPColors(prod.colors.join(', '));
    setPImages(prod.images);
    setPDescription(prod.description);
    setPFabricCare(prod.fabric_care);
    setPNewArrival(prod.is_new_arrival);
    setPTrending(prod.is_trending);
    setPBestSeller(prod.is_best_seller);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    const payload = {
      name: pName,
      sku: pSku,
      category_slug: pCategory,
      categories: [pCategory, ...(pNewArrival ? ['new-arrivals'] : [])],
      regular_price: Number(pRegularPrice),
      discounted_price: pDiscountPrice ? Number(pDiscountPrice) : null,
      stock: Number(pStock),
      sizes: pSizes.split(',').map((s) => s.trim()).filter(Boolean),
      colors: pColors.split(',').map((c) => c.trim()).filter(Boolean),
      images: pImages,
      description: pDescription,
      fabric_care: pFabricCare,
      is_new_arrival: pNewArrival,
      is_trending: pTrending,
      is_best_seller: pBestSeller,
    };

    const url = editingProductId ? `/api/admin/products/${editingProductId}` : '/api/admin/products';
    const method = editingProductId ? 'PUT' : 'POST';
    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || 'Could not save product.', 'error');
      return;
    }
    showToast(editingProductId ? 'Product updated.' : 'Product added.');
    resetProductForm();
    await fetchAdminData();
    await refreshStorefront();
  };

  const handleDeleteProduct = async (id: number) => {
    if (!adminToken) return;
    await fetch(`/api/admin/products/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    showToast('Product removed.', 'info');
    await fetchAdminData();
    await refreshStorefront();
  };

  const handleOrderStatusChange = async (orderId: number, orderStatus: string, paymentStatus?: string) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ order_status: orderStatus, payment_status: paymentStatus }),
    });
    if (res.ok) {
      showToast(`Order updated to ${orderStatus}.`);
      await fetchAdminData();
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || !catName.trim()) return;
    const res = await fetch('/api/admin/categories', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ name: catName, description: catDesc, sort_order: Number(catOrder) }),
    });
    if (res.ok) {
      setCatName('');
      setCatDesc('');
      showToast('Category added.');
      await fetchAdminData();
      await refreshStorefront();
    }
  };

  const handleToggleCategory = async (cat: Category) => {
    if (!adminToken) return;
    await fetch(`/api/admin/categories/${cat.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ is_active: !cat.is_active }),
    });
    await fetchAdminData();
    await refreshStorefront();
  };

  const handleDeleteCategory = async (id: number) => {
    if (!adminToken) return;
    await fetch(`/api/admin/categories/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    await fetchAdminData();
    await refreshStorefront();
  };

  const handleSaveOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    const payload = {
      title: oTitle,
      subtitle: oSubtitle,
      description: oDesc,
      offer_type: oType,
      discount_type: oDiscountType,
      discount_value: Number(oDiscountValue),
      min_order_amount: Number(oMinOrder),
      coupon_code: oCouponCode.trim().toUpperCase(),
      applicable_category: oCategory,
      expires_at: new Date(oExpiresAt).toISOString(),
      is_active: true,
    };
    const url = editingOfferId ? `/api/admin/offers/${editingOfferId}` : '/api/admin/offers';
    const method = editingOfferId ? 'PUT' : 'POST';
    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || 'Could not save offer.', 'error');
      return;
    }
    setEditingOfferId(null);
    setOTitle('');
    setOSubtitle('');
    setODesc('');
    setOCouponCode('');
    showToast(editingOfferId ? 'Offer updated.' : 'Offer published.');
    await fetchAdminData();
    await refreshStorefront();
  };

  const handleToggleOffer = async (offer: Offer) => {
    if (!adminToken) return;
    await fetch(`/api/admin/offers/${offer.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ is_active: !offer.is_active }),
    });
    await fetchAdminData();
    await refreshStorefront();
  };

  const handleDeleteOffer = async (id: number) => {
    if (!adminToken) return;
    await fetch(`/api/admin/offers/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    await fetchAdminData();
    await refreshStorefront();
  };

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    const res = await fetch('/api/admin/banners', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        title: bTitle,
        subtitle: bSubtitle,
        cta_label: bCtaLabel,
        cta_link: bCtaLink,
        image_url: bImageUrl,
      }),
    });
    if (res.ok) {
      setBTitle('');
      setBSubtitle('');
      setBImageUrl('');
      showToast('Banner added.');
      await fetchAdminData();
      await refreshStorefront();
    }
  };

  const handleDeleteBanner = async (id: number) => {
    if (!adminToken) return;
    await fetch(`/api/admin/banners/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    await fetchAdminData();
    await refreshStorefront();
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      showToast('Store settings saved.');
      await refreshStorefront();
    }
  };

  // Unauthenticated / First-run setup gate
  if (!adminToken || !adminUser) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-8 shadow-xs">
          <div className="flex items-center gap-2 text-[#1D4ED8]">
            <Shield className="h-5 w-5" />
            <span className="text-xs font-semibold tracking-[0.16em] uppercase">
              Atelier Administration
            </span>
          </div>

          <h1 className="mt-3 font-serif text-3xl font-semibold text-[#0F172A]">
            {authStatus?.needsSetup ? 'Claim Admin Access' : 'Admin Sign In'}
          </h1>

          <p className="mt-2 text-xs leading-relaxed text-[#334E68]">
            {authStatus?.needsSetup
              ? 'First-run setup: create your secure administrator credentials. This setup locks immediately after claiming, or whenever ADMIN_PASSCODE is set in environment secrets.'
              : authStatus?.envConfigured
                ? 'Server passcode authentication is active. Enter your ADMIN_PASSCODE to access the dashboard.'
                : 'Sign in with your administrator email and password.'}
          </p>

          <form onSubmit={handleAdminAuth} className="mt-6 space-y-4">
            {authStatus?.needsSetup && (
              <div>
                <label className="block text-xs font-medium text-[#334E68]">Administrator Name</label>
                <input
                  type="text"
                  required
                  value={loginName}
                  onChange={(e) => setLoginName(e.target.value)}
                  className={`mt-1 ${inputClass}`}
                />
              </div>
            )}

            {!authStatus?.envConfigured && (
              <div>
                <label className="block text-xs font-medium text-[#334E68]">Admin Email</label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="admin@nahidfashiondesigner.com"
                  className={`mt-1 ${inputClass}`}
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#334E68]">
                {authStatus?.envConfigured ? 'Admin Passcode' : 'Password (min 8 characters)'}
              </label>
              <input
                type="password"
                required
                minLength={authStatus?.envConfigured ? 1 : 8}
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className={`mt-1 ${inputClass}`}
              />
            </div>

            <button
              type="submit"
              disabled={authSubmitting}
              className="w-full rounded-lg bg-[#1D4ED8] py-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#1E40AF] disabled:opacity-50"
            >
              {authSubmitting
                ? 'Verifying...'
                : authStatus?.needsSetup
                  ? 'Initialize Admin Account'
                  : 'Enter Admin Dashboard'}
            </button>
          </form>

          <button
            type="button"
            onClick={() => navigate('/')}
            className="mt-5 block w-full text-center text-xs font-medium text-[#64748B] hover:text-[#1D4ED8]"
          >
            Return to Storefront
          </button>
        </div>
      </div>
    );
  }

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'overview', label: 'Analytics', icon: BarChart3 },
    { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingBag },
    { id: 'products', label: `Products (${products.length})`, icon: Package },
    { id: 'categories', label: 'Categories', icon: FolderTree },
    { id: 'offers', label: 'Offers & Coupons', icon: Tag },
    { id: 'banners', label: 'Banners', icon: ImageIcon },
    { id: 'reviews', label: 'Reviews', icon: Star },
    { id: 'customers', label: 'Customers & Inbox', icon: Users },
    { id: 'settings', label: 'Settings & Setup', icon: Settings },
  ];

  const filteredOrders =
    orderFilter === 'All' ? orders : orders.filter((o) => o.order_status === orderFilter);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E2E8F0] pb-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-[#1D4ED8] uppercase">
            NAHID FASHION DESIGNER · Management Console
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-[#0F172A]">
            Atelier Admin Dashboard
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8] whitespace-nowrap shrink-0"
          >
            View Storefront
          </button>
          <button
            type="button"
            onClick={() => {
              setAdminSession(null, null);
              showToast('Signed out of Admin Console.', 'info');
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1E293B] whitespace-nowrap shrink-0"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="mt-6 flex gap-2 overflow-x-auto border-b border-[#E2E8F0] pb-3">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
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

      {/* Tab Content */}
      <div className="mt-8">
        {activeTab === 'overview' && analytics && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {[
                { label: 'Total Revenue', value: formatINR(analytics.totalRevenue) },
                { label: 'Total Orders', value: String(analytics.totalOrders) },
                { label: 'Pending Orders', value: String(analytics.pendingOrders) },
                { label: 'Active Offers', value: String(analytics.activeOffersCount) },
                { label: 'Catalog Pieces', value: String(analytics.totalProducts) },
                { label: 'Low Stock Alerts', value: String(analytics.lowStockCount) },
                { label: 'Registered Clients', value: String(analytics.customerCount) },
                { label: 'Newsletter List', value: String(analytics.newsletterCount) },
              ].map((kpi) => (
                <div key={kpi.label} className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                  <p className="text-xs font-medium text-[#64748B]">{kpi.label}</p>
                  <p className="mt-2 font-serif text-3xl font-semibold text-[#0F172A] tabular-nums">
                    {kpi.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-5">
                <h2 className="font-serif text-xl font-semibold text-[#0F172A]">Orders by Status</h2>
                {statusBreakdown.length === 0 ? (
                  <p className="mt-4 text-sm text-[#64748B]">No orders recorded yet.</p>
                ) : (
                  <div className="mt-4 space-y-3 text-sm">
                    {statusBreakdown.map((row) => (
                      <div key={row.status} className="flex items-center justify-between border-b border-[#F1F5F9] pb-2">
                        <span className="font-medium text-[#0F172A]">{row.status}</span>
                        <span className="text-[#334E68] tabular-nums">
                          {row.count} orders · {formatINR(row.value)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-7">
                <h2 className="font-serif text-xl font-semibold text-[#0F172A]">Recent Orders</h2>
                {orders.length === 0 ? (
                  <p className="mt-4 text-sm text-[#64748B]">New customer orders will appear here in real time.</p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {orders.slice(0, 5).map((o) => (
                      <div key={o.id} className="flex items-center justify-between border-b border-[#F1F5F9] pb-3 text-sm">
                        <div>
                          <p className="font-mono text-xs font-semibold text-[#0F172A]">{o.order_code}</p>
                          <p className="text-xs text-[#64748B]">
                            {o.customer_name} · {o.city}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-[#0F172A] tabular-nums">{formatINR(o.total_amount)}</p>
                          <p className="text-xs font-semibold text-[#1D4ED8]">{o.order_status}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2">
              {['All', 'Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setOrderFilter(st)}
                  className={`rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    orderFilter === st
                      ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                      : 'border-[#E2E8F0] bg-white text-[#334E68] hover:border-[#1D4ED8] hover:text-[#1D4ED8]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            {filteredOrders.length === 0 ? (
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F4F8FF] p-8 text-sm text-[#334E68]">
                No orders in this status filter.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((o) => (
                  <div key={o.id} className="rounded-xl border border-[#E2E8F0] bg-white p-6">
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#F1F5F9] pb-4">
                      <div>
                        <p className="font-mono text-sm font-semibold text-[#0F172A]">{o.order_code}</p>
                        <p className="mt-1 text-sm font-semibold text-[#0F172A]">
                          {o.customer_name} · <span className="tabular-nums">{o.customer_phone}</span>
                        </p>
                        <p className="text-xs text-[#64748B]">
                          {o.address_line}, {o.city}, {o.district}, {o.state} — {o.pin_code}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <select
                          value={o.order_status}
                          onChange={(e) => handleOrderStatusChange(o.id, e.target.value)}
                          aria-label={`Order status for ${o.order_code}`}
                          className="rounded-lg border border-[#CBD5E1] bg-[#F4F8FF]/50 px-3 py-2 text-xs font-semibold text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none"
                        >
                          {['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                        <span className="text-sm font-semibold text-[#0F172A] tabular-nums">
                          {formatINR(o.total_amount)} ({o.payment_method.toUpperCase()} · {o.payment_status})
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 space-y-1 text-xs text-[#334E68]">
                      {o.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between">
                          <span>
                            {item.name} ({item.size}, {item.color}) × {item.quantity}
                          </span>
                          <span className="font-medium tabular-nums">{formatINR(item.lineTotal)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'products' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <form onSubmit={handleSaveProduct} className="space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-5 self-start">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-semibold text-[#0F172A]">
                  {editingProductId ? 'Edit Product' : 'Add New Product'}
                </h2>
                {editingProductId && (
                  <button
                    type="button"
                    onClick={resetProductForm}
                    className="text-xs font-semibold text-[#1D4ED8] hover:underline"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <input
                type="text"
                required
                value={pName}
                onChange={(e) => setPName(e.target.value)}
                placeholder="Product Name *"
                className={compactInputClass}
              />

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={pSku}
                  onChange={(e) => setPSku(e.target.value)}
                  placeholder="SKU (auto if blank)"
                  className={compactInputClass}
                />
                <select
                  value={pCategory}
                  onChange={(e) => setPCategory(e.target.value)}
                  className={compactInputClass}
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <input
                  type="number"
                  required
                  min={1}
                  value={pRegularPrice}
                  onChange={(e) => setPRegularPrice(e.target.value)}
                  placeholder="Regular ₹ *"
                  className={compactInputClass}
                />
                <input
                  type="number"
                  min={1}
                  value={pDiscountPrice}
                  onChange={(e) => setPDiscountPrice(e.target.value)}
                  placeholder="Sale ₹"
                  className={compactInputClass}
                />
                <input
                  type="number"
                  required
                  min={0}
                  value={pStock}
                  onChange={(e) => setPStock(e.target.value)}
                  placeholder="Stock *"
                  className={compactInputClass}
                />
              </div>

              <input
                type="text"
                value={pSizes}
                onChange={(e) => setPSizes(e.target.value)}
                placeholder="Sizes (comma separated)"
                className={compactInputClass}
              />

              <input
                type="text"
                value={pColors}
                onChange={(e) => setPColors(e.target.value)}
                placeholder="Colors (comma separated)"
                className={compactInputClass}
              />

              <textarea
                rows={3}
                required
                value={pDescription}
                onChange={(e) => setPDescription(e.target.value)}
                placeholder="Product description *"
                className={compactInputClass}
              />

              <input
                type="text"
                value={pFabricCare}
                onChange={(e) => setPFabricCare(e.target.value)}
                placeholder="Fabric & care instructions"
                className={compactInputClass}
              />

              {/* Multi-image upload */}
              <div className="space-y-2 rounded-lg border border-[#E2E8F0] bg-[#F4F8FF] p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#0F172A]">Product Images ({pImages.length})</span>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#1D4ED8] bg-white px-2.5 py-1 text-xs font-semibold text-[#1D4ED8] transition-colors hover:bg-[#1D4ED8] hover:text-white">
                    <Upload className="h-3 w-3" />
                    <span>{uploadingImg ? 'Uploading...' : 'Upload Files'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      className="hidden"
                      onChange={(e) =>
                        handleImageFileUpload(e, (url) => setPImages((prev) => [...prev, url]))
                      }
                    />
                  </label>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={pImageUrlInput}
                    onChange={(e) => setPImageUrlInput(e.target.value)}
                    placeholder="Or paste image URL..."
                    className="flex-1 rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (pImageUrlInput.trim()) {
                        setPImages((prev) => [...prev, pImageUrlInput.trim()]);
                        setPImageUrlInput('');
                      }
                    }}
                    className="rounded-lg border border-[#1D4ED8] bg-white px-3 py-1 text-xs font-semibold text-[#1D4ED8] hover:bg-[#1D4ED8] hover:text-white"
                  >
                    Add
                  </button>
                </div>

                {pImages.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {pImages.map((img, idx) => (
                      <div key={idx} className="relative h-14 w-12 overflow-hidden rounded-md border border-[#CBD5E1] bg-white">
                        <SafeImage src={img} alt="" className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setPImages((prev) => prev.filter((_, i) => i !== idx))}
                          className="absolute top-0.5 right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#0F172A] text-[10px] text-white"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-4 text-xs font-medium text-[#334E68]">
                <label className="inline-flex items-center gap-1.5">
                  <input type="checkbox" checked={pNewArrival} onChange={(e) => setPNewArrival(e.target.checked)} className="accent-[#1D4ED8]" />
                  <span>New Arrival</span>
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input type="checkbox" checked={pTrending} onChange={(e) => setPTrending(e.target.checked)} className="accent-[#1D4ED8]" />
                  <span>Trending</span>
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input type="checkbox" checked={pBestSeller} onChange={(e) => setPBestSeller(e.target.checked)} className="accent-[#1D4ED8]" />
                  <span>Best Seller</span>
                </label>
              </div>

              <button
                type="submit"
                className="w-full rounded-lg bg-[#1D4ED8] py-3 text-xs font-semibold text-white transition-colors hover:bg-[#1E40AF]"
              >
                {editingProductId ? 'Update Product' : 'Publish Product'}
              </button>
            </form>

            <div className="space-y-3 lg:col-span-7">
              {products.map((prod) => (
                <div key={prod.id} className="flex items-center justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white p-4">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="h-16 w-12 shrink-0 overflow-hidden rounded-lg bg-[#EFF5FF]">
                      <SafeImage src={prod.images[0]} alt={prod.name} className="h-full w-full object-cover" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-serif text-lg font-semibold text-[#0F172A]">{prod.name}</p>
                      <p className="text-xs text-[#64748B] tabular-nums">
                        {prod.sku} · {formatINR(prod.effective_price)} · Stock: {prod.stock}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEditProduct(prod)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#CBD5E1] px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(prod.id)}
                      aria-label={`Delete ${prod.name}`}
                      className="p-2 text-[#94A3B8] hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'categories' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <form onSubmit={handleSaveCategory} className="space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-4 self-start">
              <h2 className="font-serif text-2xl font-semibold text-[#0F172A]">Add Category</h2>
              <input
                type="text"
                required
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="Category Name (e.g. Festive Kurtas)"
                className={compactInputClass}
              />
              <textarea
                rows={2}
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                placeholder="Short description"
                className={compactInputClass}
              />
              <input
                type="number"
                value={catOrder}
                onChange={(e) => setCatOrder(e.target.value)}
                placeholder="Sort order"
                className={compactInputClass}
              />
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] py-3 text-xs font-semibold text-white transition-colors hover:bg-[#1E40AF]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Create Category</span>
              </button>
            </form>

            <div className="space-y-3 lg:col-span-8">
              {categories.map((cat) => (
                <div key={cat.id} className="flex items-center justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white p-4">
                  <div>
                    <p className="font-serif text-lg font-semibold text-[#0F172A]">{cat.name}</p>
                    <p className="text-xs text-[#64748B]">
                      /{cat.slug} · {cat.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleToggleCategory(cat)}
                      className={`rounded-lg border px-3 py-1 text-xs font-semibold ${
                        cat.is_active
                          ? 'border-emerald-700 bg-emerald-50 text-emerald-800'
                          : 'border-[#CBD5E1] bg-[#F8FAFC] text-[#64748B]'
                      }`}
                    >
                      {cat.is_active ? 'Active' : 'Hidden'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(cat.id)}
                      aria-label={`Delete ${cat.name}`}
                      className="p-1.5 text-[#94A3B8] hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'offers' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <form onSubmit={handleSaveOffer} className="space-y-3.5 rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-5 self-start">
              <h2 className="font-serif text-2xl font-semibold text-[#0F172A]">
                {editingOfferId ? 'Edit Offer' : 'Create Exclusive Offer'}
              </h2>
              <input
                type="text"
                required
                value={oTitle}
                onChange={(e) => setOTitle(e.target.value)}
                placeholder="Offer Title *"
                className={compactInputClass}
              />
              <input
                type="text"
                value={oSubtitle}
                onChange={(e) => setOSubtitle(e.target.value)}
                placeholder="Subtitle (e.g. Flat 20% Off Bridal Couture)"
                className={compactInputClass}
              />
              <textarea
                rows={2}
                required
                value={oDesc}
                onChange={(e) => setODesc(e.target.value)}
                placeholder="Offer details *"
                className={compactInputClass}
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={oType}
                  onChange={(e) => setOType(e.target.value)}
                  className={compactInputClass}
                >
                  <option value="flat_percentage">Flat Percentage</option>
                  <option value="special_discount">Special Discount</option>
                  <option value="limited_time">Limited-Time Sale</option>
                  <option value="bogo">Buy One Get One</option>
                  <option value="festival">Festival Offer</option>
                  <option value="combo">Combo Deal</option>
                </select>
                <select
                  value={oDiscountType}
                  onChange={(e) => setODiscountType(e.target.value)}
                  className={compactInputClass}
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="flat">Flat Amount (₹)</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  required
                  value={oDiscountValue}
                  onChange={(e) => setODiscountValue(e.target.value)}
                  placeholder="Discount Value"
                  className={compactInputClass}
                />
                <input
                  type="number"
                  value={oMinOrder}
                  onChange={(e) => setOMinOrder(e.target.value)}
                  placeholder="Min Order ₹"
                  className={compactInputClass}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={oCouponCode}
                  onChange={(e) => setOCouponCode(e.target.value.toUpperCase())}
                  placeholder="COUPON CODE"
                  className={`${compactInputClass} font-mono uppercase`}
                />
                <select
                  value={oCategory}
                  onChange={(e) => setOCategory(e.target.value)}
                  className={compactInputClass}
                >
                  <option value="all">All Categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#334E68]">Offer Expiry Date &amp; Time</label>
                <input
                  type="datetime-local"
                  required
                  value={oExpiresAt}
                  onChange={(e) => setOExpiresAt(e.target.value)}
                  className={`mt-1 ${compactInputClass}`}
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-lg bg-[#1D4ED8] py-3 text-xs font-semibold text-white transition-colors hover:bg-[#1E40AF]"
              >
                {editingOfferId ? 'Update Offer' : 'Publish Exclusive Offer'}
              </button>
            </form>

            <div className="space-y-3 lg:col-span-7">
              {offers.map((offer) => {
                const isExpired = Date.parse(offer.expires_at) <= Date.now();
                return (
                  <div key={offer.id} className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="text-xs font-semibold text-[#1D4ED8] uppercase">
                          {getOfferTypeLabel(offer.offer_type)}
                          {offer.coupon_code && ` · ${offer.coupon_code}`}
                        </p>
                        <h3 className="mt-1 font-serif text-xl font-semibold text-[#0F172A]">
                          {offer.title}
                        </h3>
                        <p className="mt-1 text-xs text-[#64748B]">
                          Expires: {new Date(offer.expires_at).toLocaleString('en-IN')}
                          {isExpired && ' (Expired — hidden from storefront)'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleOffer(offer)}
                          className={`rounded-lg border px-3 py-1 text-xs font-semibold ${
                            offer.is_active && !isExpired
                              ? 'border-emerald-700 bg-emerald-50 text-emerald-800'
                              : 'border-[#CBD5E1] bg-[#F8FAFC] text-[#64748B]'
                          }`}
                        >
                          {offer.is_active ? 'Active' : 'Paused'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteOffer(offer.id)}
                          aria-label={`Delete ${offer.title}`}
                          className="p-1.5 text-[#94A3B8] hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'banners' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <form onSubmit={handleSaveBanner} className="space-y-3.5 rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-5 self-start">
              <h2 className="font-serif text-2xl font-semibold text-[#0F172A]">Add Hero Banner</h2>
              <input
                type="text"
                required
                value={bTitle}
                onChange={(e) => setBTitle(e.target.value)}
                placeholder="Hero Headline *"
                className={compactInputClass}
              />
              <textarea
                rows={2}
                value={bSubtitle}
                onChange={(e) => setBSubtitle(e.target.value)}
                placeholder="Hero Subtitle"
                className={compactInputClass}
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={bCtaLabel}
                  onChange={(e) => setBCtaLabel(e.target.value)}
                  placeholder="CTA Label"
                  className={compactInputClass}
                />
                <input
                  type="text"
                  value={bCtaLink}
                  onChange={(e) => setBCtaLink(e.target.value)}
                  placeholder="CTA Route (/shop)"
                  className={compactInputClass}
                />
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  value={bImageUrl}
                  onChange={(e) => setBImageUrl(e.target.value)}
                  placeholder="Banner Image URL *"
                  className="flex-1 rounded-lg border border-[#CBD5E1] bg-[#F4F8FF]/50 px-3 py-2 text-sm text-[#0F172A] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                />
                <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#1D4ED8] bg-white px-3 py-2 text-xs font-semibold text-[#1D4ED8] hover:bg-[#1D4ED8] hover:text-white">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleImageFileUpload(e, (url) => setBImageUrl(url))}
                  />
                </label>
              </div>
              <button
                type="submit"
                className="w-full rounded-lg bg-[#1D4ED8] py-3 text-xs font-semibold text-white transition-colors hover:bg-[#1E40AF]"
              >
                Publish Banner
              </button>
            </form>

            <div className="space-y-4 lg:col-span-7">
              {banners.map((ban) => (
                <div key={ban.id} className="flex items-center justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white p-4">
                  <div className="flex items-center gap-4">
                    <div className="h-16 w-28 shrink-0 overflow-hidden rounded-lg bg-[#EFF5FF]">
                      <SafeImage src={ban.image_url} alt={ban.title} className="h-full w-full object-cover" />
                    </div>
                    <div>
                      <p className="font-serif text-lg font-semibold text-[#0F172A]">{ban.title}</p>
                      <p className="text-xs text-[#64748B]">{ban.cta_label} → {ban.cta_link}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteBanner(ban.id)}
                    aria-label="Delete banner"
                    className="p-2 text-[#94A3B8] hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="space-y-4">
            {reviews.length === 0 ? (
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F4F8FF] p-8 text-sm text-[#334E68]">
                No customer reviews submitted yet.
              </div>
            ) : (
              reviews.map((rev) => (
                <div key={rev.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white p-5">
                  <div className="max-w-2xl">
                    <p className="text-xs font-semibold text-[#1D4ED8]">
                      {rev.rating} ★ · {rev.product_name}
                    </p>
                    <p className="mt-1 font-serif text-lg font-semibold text-[#0F172A]">
                      {rev.title || 'Client Review'}
                    </p>
                    <p className="mt-1 text-sm text-[#334E68]">{rev.comment}</p>
                    <p className="mt-2 text-xs text-[#64748B]">
                      By {rev.author_name} {rev.author_city && `(${rev.author_city})`}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/admin/reviews/${rev.id}`, {
                          method: 'PATCH',
                          headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${adminToken}`,
                          },
                          body: JSON.stringify({ is_approved: !rev.is_approved }),
                        });
                        await fetchAdminData();
                        await refreshStorefront();
                      }}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                        rev.is_approved
                          ? 'border-emerald-700 bg-emerald-50 text-emerald-800'
                          : 'border-[#CBD5E1] bg-[#F8FAFC] text-[#64748B]'
                      }`}
                    >
                      {rev.is_approved ? 'Approved' : 'Hidden'}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/admin/reviews/${rev.id}`, {
                          method: 'PATCH',
                          headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${adminToken}`,
                          },
                          body: JSON.stringify({ show_on_home: !rev.show_on_home }),
                        });
                        await fetchAdminData();
                        await refreshStorefront();
                      }}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                        rev.show_on_home
                          ? 'border-[#1D4ED8] bg-[#EFF5FF] text-[#1D4ED8]'
                          : 'border-[#CBD5E1] bg-white text-[#64748B]'
                      }`}
                    >
                      {rev.show_on_home ? 'Featured on Home' : 'Feature on Home'}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'customers' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-6">
              <h2 className="font-serif text-2xl font-semibold text-[#0F172A]">Registered Customers</h2>
              {customers.length === 0 ? (
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F4F8FF] p-6 text-sm text-[#334E68]">
                  No registered customers yet.
                </div>
              ) : (
                customers.map((c) => (
                  <div key={String(c.id)} className="flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-white p-4 text-sm">
                    <div>
                      <p className="font-semibold text-[#0F172A]">{String(c.name)}</p>
                      <p className="text-xs text-[#64748B]">
                        {String(c.email)} · {String(c.phone)}
                      </p>
                    </div>
                    <div className="text-right text-xs tabular-nums">
                      <p className="font-semibold text-[#0F172A]">{String(c.order_count)} orders</p>
                      <p className="font-semibold text-[#1D4ED8]">{formatINR(Number(c.total_spent || 0))}</p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="space-y-6 lg:col-span-6">
              <div>
                <h2 className="flex items-center gap-2 font-serif text-2xl font-semibold text-[#0F172A]">
                  <MessageSquare className="h-5 w-5 text-[#1D4ED8]" />
                  <span>Contact Inquiries ({messages.length})</span>
                </h2>
                <div className="mt-3 space-y-3">
                  {messages.map((m) => (
                    <div key={String(m.id)} className="rounded-xl border border-[#E2E8F0] bg-white p-4 text-sm">
                      <div className="flex justify-between">
                        <p className="font-semibold text-[#0F172A]">
                          {String(m.name)} · {String(m.phone)}
                        </p>
                        <span className="text-xs font-semibold text-[#1D4ED8]">{String(m.status)}</span>
                      </div>
                      <p className="mt-1 text-xs font-medium text-[#64748B]">{String(m.subject)}</p>
                      <p className="mt-1 text-sm text-[#334E68]">{String(m.message)}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-serif text-xl font-semibold text-[#0F172A]">
                  Newsletter Subscribers ({subscribers.length})
                </h3>
                <div className="mt-2 rounded-xl border border-[#E2E8F0] bg-[#F4F8FF] p-4 text-xs text-[#334E68]">
                  {subscribers.length === 0
                    ? 'No subscribers yet.'
                    : subscribers.map((s) => String(s.email)).join(', ')}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <form onSubmit={handleSaveSettings} className="space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-7">
              <h2 className="font-serif text-2xl font-semibold text-[#0F172A]">
                Storefront, Delivery &amp; Map Pin Settings
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#334E68]">Brand Name</label>
                  <input
                    type="text"
                    value={settings.brand_name || ''}
                    onChange={(e) => setSettings({ ...settings, brand_name: e.target.value })}
                    className={`mt-1 ${compactInputClass}`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#334E68]">WhatsApp Number</label>
                  <input
                    type="text"
                    value={settings.whatsapp_number || ''}
                    onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })}
                    className={`mt-1 ${compactInputClass}`}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#334E68]">Business Address</label>
                  <input
                    type="text"
                    value={settings.business_address || ''}
                    onChange={(e) => setSettings({ ...settings, business_address: e.target.value })}
                    className={`mt-1 ${compactInputClass}`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#334E68]">Contact Email</label>
                  <input
                    type="email"
                    value={settings.contact_email || ''}
                    onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })}
                    className={`mt-1 ${compactInputClass}`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#334E68]">Opening Hours</label>
                  <input
                    type="text"
                    value={settings.opening_hours || ''}
                    onChange={(e) => setSettings({ ...settings, opening_hours: e.target.value })}
                    className={`mt-1 ${compactInputClass}`}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#334E68]">Announcement Strip Text</label>
                  <input
                    type="text"
                    value={settings.announcement_text || ''}
                    onChange={(e) => setSettings({ ...settings, announcement_text: e.target.value })}
                    className={`mt-1 ${compactInputClass}`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#334E68]">Free Shipping Threshold (₹)</label>
                  <input
                    type="number"
                    value={settings.free_shipping_threshold || '4999'}
                    onChange={(e) => setSettings({ ...settings, free_shipping_threshold: e.target.value })}
                    className={`mt-1 ${compactInputClass}`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#334E68]">Standard Delivery Fee (₹)</label>
                  <input
                    type="number"
                    value={settings.standard_delivery_fee || '199'}
                    onChange={(e) => setSettings({ ...settings, standard_delivery_fee: e.target.value })}
                    className={`mt-1 ${compactInputClass}`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#334E68]">Cash on Delivery Enabled</label>
                  <select
                    value={settings.cod_enabled || 'true'}
                    onChange={(e) => setSettings({ ...settings, cod_enabled: e.target.value })}
                    className={`mt-1 ${compactInputClass}`}
                  >
                    <option value="true">Enabled</option>
                    <option value="false">Disabled</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#334E68]">COD Max Order Limit (₹)</label>
                  <input
                    type="number"
                    value={settings.cod_max_amount || '50000'}
                    onChange={(e) => setSettings({ ...settings, cod_max_amount: e.target.value })}
                    className={`mt-1 ${compactInputClass}`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#334E68]">Exact Map Latitude (optional)</label>
                  <input
                    type="text"
                    value={settings.map_lat || ''}
                    onChange={(e) => setSettings({ ...settings, map_lat: e.target.value })}
                    placeholder="e.g. 29.3189"
                    className={`mt-1 ${compactInputClass}`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#334E68]">Exact Map Longitude (optional)</label>
                  <input
                    type="text"
                    value={settings.map_lng || ''}
                    onChange={(e) => setSettings({ ...settings, map_lng: e.target.value })}
                    placeholder="e.g. 77.2747"
                    className={`mt-1 ${compactInputClass}`}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#334E68]">
                    Google Maps Embed URL (shows map on Contact page only when configured)
                  </label>
                  <input
                    type="url"
                    value={settings.map_embed_url || ''}
                    onChange={(e) => setSettings({ ...settings, map_embed_url: e.target.value })}
                    placeholder="https://www.google.com/maps/embed?..."
                    className={`mt-1 ${compactInputClass}`}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#334E68]">Atelier Heritage Story</label>
                  <textarea
                    rows={3}
                    value={settings.about_story || ''}
                    onChange={(e) => setSettings({ ...settings, about_story: e.target.value })}
                    className={`mt-1 ${compactInputClass}`}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-6 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#1E40AF]"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Save Settings</span>
              </button>
            </form>

            {/* Production Setup Instructions Panel */}
            <div className="space-y-4 rounded-xl border border-[#E2E8F0] bg-[#F4F8FF] p-6 lg:col-span-5 self-start">
              <h2 className="font-serif text-2xl font-semibold text-[#0F172A]">
                Production &amp; Gateway Setup Guide
              </h2>
              <div className="space-y-3 text-xs leading-relaxed text-[#334E68]">
                <div className="border-b border-[#E2E8F0] pb-3">
                  <p className="font-semibold text-[#0F172A]">1. Persistent SQLite Database</p>
                  <p className="mt-1">
                    Stored automatically via Node SQLite at <span className="font-mono">./data/nahid_fashion.db</span> (or custom <span className="font-mono">DATABASE_PATH</span> env var). Mount a persistent disk volume when deploying.
                  </p>
                </div>
                <div className="border-b border-[#E2E8F0] pb-3">
                  <p className="font-semibold text-[#0F172A]">2. Authentication &amp; Admin Security</p>
                  <p className="mt-1">
                    Status:{' '}
                    <span className="font-semibold text-[#1D4ED8]">
                      {gatewayEnvStatus?.adminPasscodeEnvConfigured
                        ? 'ADMIN_PASSCODE env active'
                        : 'Database scrypt admin credential active'}
                    </span>
                    . Set <span className="font-mono">ADMIN_PASSCODE</span> and <span className="font-mono">SESSION_SECRET</span> in your server environment secrets before production launch.
                  </p>
                </div>
                <div className="border-b border-[#E2E8F0] pb-3">
                  <p className="font-semibold text-[#0F172A]">3. Payment Gateways (No Simulated Payments)</p>
                  <p className="mt-1">
                    Razorpay:{' '}
                    <span className="font-semibold text-[#0F172A]">
                      {gatewayEnvStatus?.razorpayConfigured ? 'Configured & Live' : 'Not Configured'}
                    </span>{' '}
                    — Add <span className="font-mono">RAZORPAY_KEY_ID</span> and <span className="font-mono">RAZORPAY_KEY_SECRET</span> in Secrets.
                  </p>
                  <p className="mt-1">
                    Stripe:{' '}
                    <span className="font-semibold text-[#0F172A]">
                      {gatewayEnvStatus?.stripeConfigured ? 'Configured & Live' : 'Not Configured'}
                    </span>{' '}
                    — Add <span className="font-mono">STRIPE_SECRET_KEY</span> in Secrets.
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-[#0F172A]">4. Hosting &amp; Build</p>
                  <p className="mt-1">
                    Build frontend assets with <span className="font-mono">npm run build</span> and start the Express server with <span className="font-mono">npm start</span> (<span className="font-mono">NODE_ENV=production</span>).
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
