import React, { useEffect, useState } from 'react';
import { Heart, LogOut, MapPin, Package, Plus, Trash2, User } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../lib/format';
import type { Address, Order, Product } from '../types';

export function AccountPage() {
  const { authToken, user, setCustomerSession, navigate, showToast } = useStore();

  const [authMode, setAuthMode] = useState<'login' | 'register' | 'reset'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<'orders' | 'wishlist' | 'addresses' | 'profile'>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [wishlistProducts, setWishlistProducts] = useState<Product[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);

  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrName, setAddrName] = useState('');
  const [addrPhone, setAddrPhone] = useState('');
  const [addrLine, setAddrLine] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrDistrict, setAddrDistrict] = useState('');
  const [addrState, setAddrState] = useState('Uttar Pradesh');
  const [addrPin, setAddrPin] = useState('');

  const [profileName, setProfileName] = useState(user?.name || '');
  const [profilePhone, setProfilePhone] = useState(user?.phone || '');

  useEffect(() => {
    document.title = 'My Account — NAHID FASHION DESIGNER';
  }, []);

  useEffect(() => {
    if (!authToken) return;
    if (user) {
      setProfileName(user.name);
      setProfilePhone(user.phone || '');
    }

    const headers = { Authorization: `Bearer ${authToken}` };
    fetch('/api/account/orders', { headers })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { orders?: Order[] } | null) => d?.orders && setOrders(d.orders))
      .catch(() => {});
    fetch('/api/account/wishlist', { headers })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { products?: Product[] } | null) => d?.products && setWishlistProducts(d.products))
      .catch(() => {});
    fetch('/api/account/addresses', { headers })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { addresses?: Address[] } | null) => d?.addresses && setAddresses(d.addresses))
      .catch(() => {});
  }, [authToken, user]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (authMode === 'login') {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || 'Login failed.', 'error');
          return;
        }
        setCustomerSession(data.token, data.user);
        showToast(`Welcome back, ${data.user.name}.`);
      } else if (authMode === 'register') {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, phone, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || 'Registration failed.', 'error');
          return;
        }
        setCustomerSession(data.token, data.user);
        showToast('Your account has been created.');
      } else {
        const res = await fetch('/api/auth/reset-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, phone, newPassword: password }),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || 'Password reset failed.', 'error');
          return;
        }
        showToast(data.message || 'Password updated. Please sign in.');
        setAuthMode('login');
        setPassword('');
      }
    } catch {
      showToast('Network error.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken) return;
    const res = await fetch('/api/account/addresses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        label: addrLabel,
        full_name: addrName,
        phone: addrPhone,
        address_line: addrLine,
        city: addrCity,
        district: addrDistrict,
        state: addrState,
        pin_code: addrPin,
        is_default: addresses.length === 0,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || 'Could not save address.', 'error');
      return;
    }
    setAddresses((prev) => [data.address, ...prev]);
    setAddrName('');
    setAddrPhone('');
    setAddrLine('');
    setAddrCity('');
    setAddrDistrict('');
    setAddrPin('');
    showToast('Address saved.');
  };

  const handleDeleteAddress = async (id: number) => {
    if (!authToken) return;
    await fetch(`/api/account/addresses/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    setAddresses((prev) => prev.filter((a) => a.id !== id));
    showToast('Address removed.', 'info');
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken) return;
    const res = await fetch('/api/auth/profile', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ name: profileName, phone: profilePhone }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || 'Unable to update profile.', 'error');
      return;
    }
    setCustomerSession(authToken, data.user);
    showToast('Profile updated.');
  };

  if (!authToken || !user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-8 shadow-xs">
          <p className="text-xs font-semibold tracking-[0.16em] text-[#1D4ED8] uppercase">
            Client Account
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#0F172A]">
            {authMode === 'login'
              ? 'Sign In'
              : authMode === 'register'
                ? 'Create Account'
                : 'Reset Password'}
          </h1>

          <div className="mt-5 flex border-b border-[#E2E8F0] text-xs font-semibold">
            {[
              { id: 'login', label: 'Sign In' },
              { id: 'register', label: 'Register' },
              { id: 'reset', label: 'Reset Password' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setAuthMode(m.id as 'login' | 'register' | 'reset')}
                className={`border-b-2 px-3 py-2.5 transition-colors ${
                  authMode === m.id
                    ? 'border-[#1D4ED8] text-[#1D4ED8]'
                    : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
            {authMode === 'register' && (
              <div>
                <label className="block text-xs font-medium text-[#334E68]">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-[#F4F8FF]/40 px-3.5 py-2.5 text-sm focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#334E68]">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-[#F4F8FF]/40 px-3.5 py-2.5 text-sm focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
              />
            </div>

            {(authMode === 'register' || authMode === 'reset') && (
              <div>
                <label className="block text-xs font-medium text-[#334E68]">
                  {authMode === 'reset' ? 'Registered Phone Number (for verification)' : 'Mobile Phone Number'}
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-[#F4F8FF]/40 px-3.5 py-2.5 text-sm focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#334E68]">
                {authMode === 'reset' ? 'New Password (min 8 chars)' : 'Password'}
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-[#F4F8FF]/40 px-3.5 py-2.5 text-sm focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-[#1D4ED8] py-3.5 text-xs font-semibold text-white hover:bg-[#1E40AF] disabled:opacity-50"
            >
              {submitting
                ? 'Please wait...'
                : authMode === 'login'
                  ? 'Sign In'
                  : authMode === 'register'
                    ? 'Create Account'
                    : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E2E8F0] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-[#1D4ED8] uppercase">
            Client Portal
          </p>
          <h1 className="mt-1 font-serif text-4xl font-semibold text-[#0F172A]">
            Welcome, {user.name}
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">{user.email}</p>
        </div>

        <button
          type="button"
          onClick={() => {
            setCustomerSession(null, null);
            showToast('Signed out.', 'info');
          }}
          className="inline-flex items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] hover:border-[#1D4ED8] hover:text-[#1D4ED8] self-start"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign Out</span>
        </button>
      </div>

      <div className="mt-6 flex gap-2 overflow-x-auto border-b border-[#E2E8F0] pb-3">
        {[
          { id: 'orders', label: `Order History (${orders.length})`, icon: Package },
          { id: 'wishlist', label: `Wishlist (${wishlistProducts.length})`, icon: Heart },
          { id: 'addresses', label: `Saved Addresses (${addresses.length})`, icon: MapPin },
          { id: 'profile', label: 'Profile Settings', icon: User },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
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
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F4F8FF] p-10 text-center">
                <p className="font-serif text-xl font-semibold text-[#0F172A]">No orders placed yet</p>
                <button
                  type="button"
                  onClick={() => navigate('/shop')}
                  className="mt-4 rounded-lg bg-[#1D4ED8] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#1E40AF]"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              orders.map((order) => (
                <div key={order.id} className="rounded-xl border border-[#E2E8F0] bg-white p-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F1F5F9] pb-4">
                    <div>
                      <span className="font-mono text-sm font-semibold text-[#0F172A]">
                        {order.order_code}
                      </span>
                      <span className="ml-3 text-xs text-[#64748B]">
                        {new Date(order.created_at).toLocaleDateString('en-IN')}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs">
                      <span className="font-semibold text-[#1D4ED8]">{order.order_status}</span>
                      <span className="font-bold text-[#0F172A] tabular-nums">
                        {formatINR(order.total_amount)}
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 space-y-1.5 text-sm text-[#334E68]">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between">
                        <span>
                          {item.name} ({item.size}, {item.color}) × {item.quantity}
                        </span>
                        <span className="font-medium tabular-nums">{formatINR(item.lineTotal)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'wishlist' && (
          <div>
            {wishlistProducts.length === 0 ? (
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F4F8FF] p-10 text-center">
                <p className="font-serif text-xl font-semibold text-[#0F172A]">Your wishlist is empty</p>
                <button
                  type="button"
                  onClick={() => navigate('/shop')}
                  className="mt-4 rounded-lg bg-[#1D4ED8] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#1E40AF]"
                >
                  Explore Creations
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {wishlistProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'addresses' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-6">
              {addresses.length === 0 ? (
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F4F8FF] p-8 text-sm text-[#334E68]">
                  No saved addresses yet. Add a delivery address on the right for faster checkout.
                </div>
              ) : (
                addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="flex items-start justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white p-5"
                  >
                    <div className="text-sm">
                      <p className="font-semibold text-[#0F172A]">
                        {addr.label} — {addr.full_name}
                      </p>
                      <p className="mt-1 text-[#334E68]">{addr.address_line}</p>
                      <p className="text-[#334E68]">
                        {addr.city}, {addr.district}, {addr.state} — {addr.pin_code}
                      </p>
                      <p className="mt-1 text-xs text-[#64748B] tabular-nums">{addr.phone}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteAddress(addr.id)}
                      aria-label="Delete address"
                      className="p-1 text-[#94A3B8] hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={handleAddAddress}
              className="space-y-3 rounded-xl border border-[#E2E8F0] bg-[#F4F8FF] p-6 lg:col-span-6"
            >
              <h2 className="flex items-center gap-2 font-serif text-xl font-semibold text-[#0F172A]">
                <Plus className="h-4 w-4 text-[#1D4ED8]" />
                <span>Add New Address</span>
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={addrLabel}
                  onChange={(e) => setAddrLabel(e.target.value)}
                  placeholder="Label (Home / Studio)"
                  className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm focus:border-[#1D4ED8] focus:outline-none"
                />
                <input
                  type="text"
                  required
                  value={addrName}
                  onChange={(e) => setAddrName(e.target.value)}
                  placeholder="Recipient Full Name *"
                  className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm focus:border-[#1D4ED8] focus:outline-none"
                />
                <input
                  type="tel"
                  required
                  value={addrPhone}
                  onChange={(e) => setAddrPhone(e.target.value)}
                  placeholder="10-digit Phone *"
                  className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm focus:border-[#1D4ED8] focus:outline-none"
                />
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={addrPin}
                  onChange={(e) => setAddrPin(e.target.value.replace(/\D/g, ''))}
                  placeholder="6-digit PIN Code *"
                  className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm focus:border-[#1D4ED8] focus:outline-none"
                />
                <input
                  type="text"
                  required
                  value={addrLine}
                  onChange={(e) => setAddrLine(e.target.value)}
                  placeholder="Full Street / House Address *"
                  className="sm:col-span-2 rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm focus:border-[#1D4ED8] focus:outline-none"
                />
                <input
                  type="text"
                  required
                  value={addrCity}
                  onChange={(e) => setAddrCity(e.target.value)}
                  placeholder="City *"
                  className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm focus:border-[#1D4ED8] focus:outline-none"
                />
                <input
                  type="text"
                  required
                  value={addrDistrict}
                  onChange={(e) => setAddrDistrict(e.target.value)}
                  placeholder="District *"
                  className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm focus:border-[#1D4ED8] focus:outline-none"
                />
                <input
                  type="text"
                  required
                  value={addrState}
                  onChange={(e) => setAddrState(e.target.value)}
                  placeholder="State *"
                  className="sm:col-span-2 rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1E40AF]"
              >
                Save Address
              </button>
            </form>
          </div>
        )}

        {activeTab === 'profile' && (
          <form
            onSubmit={handleUpdateProfile}
            className="max-w-lg space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-6"
          >
            <h2 className="font-serif text-2xl font-semibold text-[#0F172A]">Profile Information</h2>
            <div>
              <label className="block text-xs font-medium text-[#334E68]">Full Name</label>
              <input
                type="text"
                required
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-[#F4F8FF]/40 px-3.5 py-2.5 text-sm focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#334E68]">Mobile Phone</label>
              <input
                type="tel"
                required
                value={profilePhone}
                onChange={(e) => setProfilePhone(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-[#F4F8FF]/40 px-3.5 py-2.5 text-sm focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-[#1D4ED8] px-6 py-3 text-xs font-semibold text-white hover:bg-[#1E40AF]"
            >
              Save Changes
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
