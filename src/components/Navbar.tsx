import React, { useState } from 'react';
import { Menu, MessageCircle, Search, ShoppingBag, User, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppGeneralUrl } from '../lib/format';

export function Navbar() {
  const { currentPath, navigate, storefront, cartCount, setIsCartOpen, user } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const brandName = storefront?.settings?.brand_name || 'NAHID FASHION DESIGNER';
  const whatsappUrl = buildWhatsAppGeneralUrl(storefront?.settings?.whatsapp_number);

  const navItems = [
    { label: 'Home', path: '/' },
    { label: 'Collections', path: '/shop' },
    { label: 'New Arrivals', path: '/shop?tag=new_arrival' },
    { label: 'Offers', path: '/offers' },
    { label: 'About', path: '/#about' },
    { label: 'Contact', path: '/contact' },
  ];

  const handleNavClick = (path: string) => {
    if (path === '/#about') {
      if (currentPath !== '/') {
        navigate('/');
        window.setTimeout(() => {
          document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      } else {
        document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }
    navigate(path);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    navigate(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
  };

  return (
    <div className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md">
      <header className="border-b border-[#E2E8F0]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Left: Brand Logo */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#0F172A] hover:bg-[#F4F8FF] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigate('/');
              }}
              className="font-serif text-lg font-bold tracking-[0.06em] text-[#0F172A] whitespace-nowrap shrink-0 sm:text-xl"
            >
              {brandName}
            </a>
          </div>

          {/* Center: Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6" aria-label="Primary Navigation">
            {navItems.map((item) => {
              const active =
                (item.path === '/' && currentPath === '/') ||
                (item.path === '/shop' && currentPath === '/shop') ||
                (item.path === '/shop?tag=new_arrival' && currentPath === '/shop?tag=new_arrival') ||
                (item.path === '/offers' && currentPath === '/offers') ||
                (item.path === '/contact' && currentPath === '/contact');

              return (
                <a
                  key={item.label}
                  href={item.path}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.path);
                  }}
                  className={`relative py-1 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    active ? 'text-[#1D4ED8]' : 'text-[#334E68] hover:text-[#1D4ED8]'
                  }`}
                >
                  {item.label}
                  {active && <span className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#1D4ED8]" />}
                </a>
              );
            })}
          </nav>

          {/* Right: Utility Icons + WhatsApp + Shop Now */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search catalog"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#334E68] transition-colors hover:bg-[#F4F8FF] hover:text-[#1D4ED8]"
            >
              <Search className="h-4 w-4" />
            </button>

            <a
              href="/account"
              onClick={(e) => {
                e.preventDefault();
                navigate('/account');
              }}
              aria-label="Customer account"
              title={user ? user.name : 'Account'}
              className="inline-flex h-9 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-[#334E68] transition-colors hover:bg-[#F4F8FF] hover:text-[#1D4ED8] whitespace-nowrap shrink-0"
            >
              <User className="h-4 w-4" />
              <span className="hidden xl:inline">{user ? user.name.split(' ')[0] : 'Account'}</span>
            </a>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label="Open shopping bag"
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-[#F4F8FF] px-3 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8] whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="h-4 w-4 text-[#1D4ED8]" />
              <span className="tabular-nums">{cartCount}</span>
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#1D4ED8] bg-white px-3.5 text-xs font-semibold text-[#1D4ED8] transition-colors hover:bg-[#EFF5FF] whitespace-nowrap shrink-0"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="hidden md:inline-flex h-9 items-center rounded-lg bg-[#1D4ED8] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#1E40AF] whitespace-nowrap shrink-0"
            >
              Shop Now
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="border-t border-[#E2E8F0] bg-[#F4F8FF] px-4 py-3 sm:px-6 lg:px-8">
            <form onSubmit={handleSearchSubmit} className="mx-auto flex max-w-2xl items-center gap-3">
              <Search className="h-4 w-4 text-[#64748B]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search bridal lehengas, sherwanis, Banarasi sarees..."
                autoFocus
                className="w-full rounded-md border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1D4ED8] focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-md bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] whitespace-nowrap shrink-0"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="p-1.5 text-[#64748B] hover:text-[#0F172A]"
              >
                <X className="h-4 w-4" />
              </button>
            </form>
          </div>
        )}
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-[#0F172A]/40" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col justify-between bg-white p-6 shadow-2xl">
            <div>
              <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
                <span className="font-serif text-lg font-bold tracking-wide text-[#0F172A]">
                  {brandName}
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="p-2 text-[#0F172A]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="mt-4 flex flex-col">
                {[
                  ...navItems,
                  { label: 'Track Order', path: '/track-order' },
                  { label: 'Shopping Bag', path: '/cart' },
                  { label: 'My Account', path: '/account' },
                  { label: 'Admin Portal', path: '/admin' },
                ].map((link) => (
                  <a
                    key={link.label}
                    href={link.path}
                    onClick={(e) => {
                      e.preventDefault();
                      setMobileMenuOpen(false);
                      handleNavClick(link.path);
                    }}
                    className="border-b border-[#F1F5F9] py-3.5 text-sm font-medium text-[#0F172A] hover:text-[#1D4ED8]"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            </div>
            <div className="space-y-3 pt-6">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#1D4ED8] py-2.5 text-xs font-semibold text-[#1D4ED8]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp (+91 7500491429)</span>
              </a>
              <p className="text-xs text-[#64748B]">
                Kasba Kandhala, District Shamli, Uttar Pradesh, India
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
