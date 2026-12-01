import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { smoothScrollToTop } from '../lib/scroll';
import type { CartItem, Product, StorefrontData, UserProfile } from '../types';

interface ToastState {
  id: number;
  message: string;
  tone: 'success' | 'error' | 'info';
}

interface StoreContextValue {
  currentPath: string;
  navigate: (path: string) => void;
  storefront: StorefrontData | null;
  loadingStorefront: boolean;
  refreshStorefront: () => Promise<void>;
  cart: CartItem[];
  addToCart: (product: Product, options?: { size?: string; color?: string; quantity?: number; openDrawer?: boolean }) => void;
  updateCartQty: (productId: number, size: string, color: string, quantity: number) => void;
  removeFromCart: (productId: number, size: string, color: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  appliedCoupon: { code: string; discountAmount: number; offerTitle?: string } | null;
  setAppliedCoupon: (coupon: { code: string; discountAmount: number; offerTitle?: string } | null) => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  authToken: string | null;
  user: UserProfile | null;
  setCustomerSession: (token: string | null, user: UserProfile | null) => void;
  adminToken: string | null;
  adminUser: UserProfile | null;
  setAdminSession: (token: string | null, user: UserProfile | null) => void;
  wishlistIds: number[];
  toggleWishlist: (productId: number) => Promise<void>;
  showToast: (message: string, tone?: 'success' | 'error' | 'info') => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_STORAGE_KEY = 'nfd_shopping_bag_v1';

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [currentPath, setCurrentPath] = useState<string>(() => window.location.pathname + window.location.search);
  const [storefront, setStorefront] = useState<StorefrontData | null>(null);
  const [loadingStorefront, setLoadingStorefront] = useState<boolean>(true);
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountAmount: number;
    offerTitle?: string;
  } | null>(null);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);

  // Auth tokens kept strictly in React memory (never persisted in localStorage/sessionStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminUser, setAdminUser] = useState<UserProfile | null>(null);

  const [wishlistIds, setWishlistIds] = useState<number[]>([]);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback((message: string, tone: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now();
    setToast({ id, message, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 3600);
  }, []);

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

  const refreshStorefront = useCallback(async () => {
    try {
      const res = await fetch('/api/storefront');
      if (res.ok) {
        const data = (await res.json()) as StorefrontData;
        setStorefront(data);
      }
    } catch {
      // ignore transient network failure
    } finally {
      setLoadingStorefront(false);
    }
  }, []);

  useEffect(() => {
    refreshStorefront();
  }, [refreshStorefront]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  const setCustomerSession = useCallback((token: string | null, nextUser: UserProfile | null) => {
    setAuthToken(token);
    setUser(nextUser);
    if (!token) {
      setWishlistIds([]);
    }
  }, []);

  const setAdminSession = useCallback((token: string | null, nextUser: UserProfile | null) => {
    setAdminToken(token);
    setAdminUser(nextUser);
  }, []);

  useEffect(() => {
    if (!authToken) return;
    fetch('/api/account/wishlist', {
      headers: { Authorization: `Bearer ${authToken}` },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.productIds) setWishlistIds(data.productIds);
      })
      .catch(() => {});
  }, [authToken]);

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

  const updateCartQty = useCallback((productId: number, size: string, color: string, quantity: number) => {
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
  }, []);

  const removeFromCart = useCallback((productId: number, size: string, color: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.productId === productId && item.size === size && item.color === color))
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedCoupon(null);
  }, []);

  const toggleWishlist = useCallback(
    async (productId: number) => {
      if (!authToken) {
        showToast('Please sign in to save pieces to your wishlist.', 'info');
        navigate('/account');
        return;
      }
      try {
        const res = await fetch('/api/account/wishlist', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({ productId }),
        });
        const data = (await res.json()) as { saved?: boolean; error?: string };
        if (!res.ok) {
          showToast(data.error || 'Unable to update wishlist.', 'error');
          return;
        }
        setWishlistIds((prev) =>
          data.saved ? Array.from(new Set([...prev, productId])) : prev.filter((id) => id !== productId)
        );
        showToast(data.saved ? 'Saved to your wishlist.' : 'Removed from wishlist.', 'info');
      } catch {
        showToast('Network error updating wishlist.', 'error');
      }
    },
    [authToken, navigate, showToast]
  );

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        currentPath,
        navigate,
        storefront,
        loadingStorefront,
        refreshStorefront,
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
        authToken,
        user,
        setCustomerSession,
        adminToken,
        adminUser,
        setAdminSession,
        wishlistIds,
        toggleWishlist,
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
