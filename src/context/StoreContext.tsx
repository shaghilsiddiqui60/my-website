import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getFallbackStorefront } from '../data/fallbackCatalog';
import { smoothScrollToTop } from '../lib/scroll';
import type { Address, CartItem, Order, Product, Review, StorefrontData } from '../types';

interface ToastState {
  id: number;
  message: string;
  tone: 'success' | 'error' | 'info';
}

export interface ClientProfile {
  name: string;
  email: string;
  phone: string;
}

interface StoreContextValue {
  currentPath: string;
  navigate: (path: string) => void;
  storefront: StorefrontData;
  loadingStorefront: boolean;
  updateStorefrontData: (updater: (prev: StorefrontData) => StorefrontData) => void;
  resetStorefrontData: () => void;
  cart: CartItem[];
  addToCart: (
    product: Product,
    options?: { size?: string; color?: string; quantity?: number; openDrawer?: boolean }
  ) => void;
  updateCartQty: (productId: number, size: string, color: string, quantity: number) => void;
  removeFromCart: (productId: number, size: string, color: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  appliedCoupon: { code: string; discountAmount: number; offerTitle?: string } | null;
  setAppliedCoupon: (coupon: { code: string; discountAmount: number; offerTitle?: string } | null) => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  wishlistIds: number[];
  toggleWishlist: (productId: number) => void;
  orders: Order[];
  saveOrder: (order: Order) => void;
  updateOrderStatus: (orderId: number, orderStatus: string) => void;
  addresses: Address[];
  addAddress: (addr: Omit<Address, 'id'>) => void;
  deleteAddress: (id: number) => void;
  profile: ClientProfile;
  updateProfile: (next: ClientProfile) => void;
  addReview: (review: Omit<Review, 'id' | 'created_at' | 'is_verified_purchase' | 'is_approved'>) => void;
  showToast: (message: string, tone?: 'success' | 'error' | 'info') => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_STORAGE_KEY = 'nfd_shopping_bag_v1';
const WISHLIST_STORAGE_KEY = 'nfd_wishlist_v1';
const ORDERS_STORAGE_KEY = 'nfd_orders_v1';
const ADDRESSES_STORAGE_KEY = 'nfd_addresses_v1';
const PROFILE_STORAGE_KEY = 'nfd_client_profile_v1';
const STOREFRONT_STORAGE_KEY = 'nfd_studio_storefront_v2';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

function buildInitialStorefront(): StorefrontData {
  const defaults = getFallbackStorefront();
  const saved = readJson<Partial<StorefrontData> | null>(STOREFRONT_STORAGE_KEY, null);
  if (!saved || !Array.isArray(saved.products) || saved.products.length === 0) {
    return defaults;
  }
  const products = saved.products;
  return {
    settings: { ...defaults.settings, ...(saved.settings || {}) },
    categories: saved.categories?.length ? saved.categories : defaults.categories,
    banners: defaults.banners,
    offers: saved.offers?.length ? saved.offers : defaults.offers,
    products,
    newArrivals: products.filter((p) => p.is_active && p.is_new_arrival),
    trending: products.filter((p) => p.is_active && p.is_trending),
    bestSellers: products.filter((p) => p.is_active && p.is_best_seller),
    reviews: saved.reviews?.length ? saved.reviews : defaults.reviews,
  };
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [currentPath, setCurrentPath] = useState<string>(
    () => window.location.pathname + window.location.search
  );
  const [storefront, setStorefront] = useState<StorefrontData>(() => buildInitialStorefront());
  const [cart, setCart] = useState<CartItem[]>(() => readJson<CartItem[]>(CART_STORAGE_KEY, []));
  const [wishlistIds, setWishlistIds] = useState<number[]>(() =>
    readJson<number[]>(WISHLIST_STORAGE_KEY, [])
  );
  const [orders, setOrders] = useState<Order[]>(() => readJson<Order[]>(ORDERS_STORAGE_KEY, []));
  const [addresses, setAddresses] = useState<Address[]>(() =>
    readJson<Address[]>(ADDRESSES_STORAGE_KEY, [])
  );
  const [profile, setProfile] = useState<ClientProfile>(() =>
    readJson<ClientProfile>(PROFILE_STORAGE_KEY, { name: '', email: '', phone: '' })
  );

  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountAmount: number;
    offerTitle?: string;
  } | null>(null);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback(
    (message: string, tone: 'success' | 'error' | 'info' = 'success') => {
      const id = Date.now();
      setToast({ id, message, tone });
      window.setTimeout(() => {
        setToast((prev) => (prev && prev.id === id ? null : prev));
      }, 3600);
    },
    []
  );

  const navigate = useCallback((path: string) => {
    if (path !== window.location.pathname + window.location.search) {
      window.history.pushState({}, '', path);
      setCurrentPath(path);
    }
    smoothScrollToTop();
  }, []);

  useEffect(() => {
    const handlePop = () => {
      setCurrentPath(window.location.pathname + window.location.search);
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  useEffect(() => {
    writeJson(CART_STORAGE_KEY, cart);
  }, [cart]);

  useEffect(() => {
    writeJson(WISHLIST_STORAGE_KEY, wishlistIds);
  }, [wishlistIds]);

  useEffect(() => {
    writeJson(ORDERS_STORAGE_KEY, orders);
  }, [orders]);

  useEffect(() => {
    writeJson(ADDRESSES_STORAGE_KEY, addresses);
  }, [addresses]);

  useEffect(() => {
    writeJson(PROFILE_STORAGE_KEY, profile);
  }, [profile]);

  const updateStorefrontData = useCallback((updater: (prev: StorefrontData) => StorefrontData) => {
    setStorefront((prev) => {
      const next = updater(prev);
      const synced: StorefrontData = {
        ...next,
        newArrivals: next.products.filter((p) => p.is_active && p.is_new_arrival),
        trending: next.products.filter((p) => p.is_active && p.is_trending),
        bestSellers: next.products.filter((p) => p.is_active && p.is_best_seller),
      };
      writeJson(STOREFRONT_STORAGE_KEY, synced);
      return synced;
    });
  }, []);

  const resetStorefrontData = useCallback(() => {
    try {
      localStorage.removeItem(STOREFRONT_STORAGE_KEY);
    } catch {
      // ignore
    }
    setStorefront(getFallbackStorefront());
  }, []);

  const addToCart = useCallback(
    (
      product: Product,
      options?: { size?: string; color?: string; quantity?: number; openDrawer?: boolean }
    ) => {
      if (product.stock <= 0) {
        showToast('This piece is currently out of stock.', 'error');
        return;
      }
      const size = options?.size || product.sizes[0] || 'Standard';
      const color = options?.color || product.colors[0] || 'Original';
      const qty = Math.max(1, options?.quantity || 1);

      setCart((prev) => {
        const idx = prev.findIndex(
          (i) => i.productId === product.id && i.size === size && i.color === color
        );
        if (idx >= 0) {
          const updated = [...prev];
          const nextQty = Math.min(product.stock, updated[idx].quantity + qty);
          updated[idx] = { ...updated[idx], quantity: nextQty, maxStock: product.stock };
          return updated;
        }
        return [
          ...prev,
          {
            productId: product.id,
            slug: product.slug,
            name: product.name,
            sku: product.sku,
            image: product.images[0] || '',
            price: product.effective_price,
            regularPrice: product.regular_price,
            size,
            color,
            quantity: Math.min(product.stock, qty),
            maxStock: product.stock,
          },
        ];
      });

      if (options?.openDrawer !== false) {
        setIsCartOpen(true);
      }
      showToast(`Added "${product.name}" to your bag.`);
    },
    [showToast]
  );

  const updateCartQty = useCallback(
    (productId: number, size: string, color: string, quantity: number) => {
      setCart((prev) =>
        prev
          .map((item) => {
            if (item.productId === productId && item.size === size && item.color === color) {
              return { ...item, quantity: Math.max(0, Math.min(item.maxStock, quantity)) };
            }
            return item;
          })
          .filter((item) => item.quantity > 0)
      );
    },
    []
  );

  const removeFromCart = useCallback((productId: number, size: string, color: string) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && item.size === size && item.color === color)
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedCoupon(null);
  }, []);

  const toggleWishlist = useCallback(
    (productId: number) => {
      setWishlistIds((prev) => {
        const exists = prev.includes(productId);
        showToast(
          exists ? 'Removed from your wishlist.' : 'Saved to your wishlist.',
          exists ? 'info' : 'success'
        );
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [showToast]
  );

  const saveOrder = useCallback((order: Order) => {
    setOrders((prev) => [order, ...prev]);
  }, []);

  const updateOrderStatus = useCallback((orderId: number, orderStatus: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, order_status: orderStatus, updated_at: new Date().toISOString() }
          : o
      )
    );
  }, []);

  const addAddress = useCallback((addr: Omit<Address, 'id'>) => {
    setAddresses((prev) => [{ ...addr, id: Date.now() }, ...prev]);
  }, []);

  const deleteAddress = useCallback((id: number) => {
    setAddresses((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const updateProfile = useCallback((next: ClientProfile) => {
    setProfile(next);
  }, []);

  const addReview = useCallback(
    (rev: Omit<Review, 'id' | 'created_at' | 'is_verified_purchase' | 'is_approved'>) => {
      const nextReview: Review = {
        ...rev,
        id: Date.now(),
        is_verified_purchase: 1,
        is_approved: 1,
        created_at: new Date().toISOString(),
      };
      updateStorefrontData((prev) => ({
        ...prev,
        reviews: [nextReview, ...prev.reviews],
      }));
    },
    [updateStorefrontData]
  );

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        currentPath,
        navigate,
        storefront,
        loadingStorefront: false,
        updateStorefrontData,
        resetStorefrontData,
        cart,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        cartCount,
        cartSubtotal,
        appliedCoupon,
        setAppliedCoupon,
        isCartOpen,
        setIsCartOpen,
        wishlistIds,
        toggleWishlist,
        orders,
        saveOrder,
        updateOrderStatus,
        addresses,
        addAddress,
        deleteAddress,
        profile,
        updateProfile,
        addReview,
        showToast,
      }}
    >
      {children}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed top-20 right-4 z-50 max-w-sm rounded-lg border px-5 py-3.5 text-sm font-medium shadow-lg transition-all duration-200 ${
            toast.tone === 'error'
              ? 'border-red-300 bg-red-50 text-red-900'
              : toast.tone === 'info'
                ? 'border-[#BFDBFE] bg-[#F4F8FF] text-[#0F172A]'
                : 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
          }`}
        >
          {toast.message}
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
