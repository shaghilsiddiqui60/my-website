import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Info,
  Home,
  MapPin,
  Menu,
  MessageCircle,
  PackageSearch,
  Phone,
  Search,
  Shield,
  ShoppingBag,
  Sparkles,
  Tag,
  User,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useStore } from '../context/StoreContext';
import { BRAND_DP_LOGO } from '../data/fallbackCatalog';
import { buildWhatsAppGeneralUrl } from '../lib/format';
import { smoothScrollToId } from '../lib/scroll';

export function Navbar() {
  const { currentPath, navigate, storefront, cartCount, setIsCartOpen, profile } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const brandName = storefront?.settings?.brand_name || 'NAHID FASHION DESIGNER';
  const whatsappUrl = buildWhatsAppGeneralUrl(storefront?.settings?.whatsapp_number);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileMenuOpen]);

  const navItems = [
    { label: 'Home', path: '/', icon: Home },
    { label: 'Collections', path: '/shop', icon: Sparkles },
    { label: 'New Arrivals', path: '/shop?tag=new_arrival', icon: PackageSearch },
    { label: 'Offers', path: '/offers', icon: Tag },
    { label: 'About', path: '/#about', icon: Info },
    { label: 'Contact', path: '/contact', icon: Phone },
  ];

  const drawerItems = [
    ...navItems,
    { label: 'Track Order', path: '/track-order', icon: MapPin },
    { label: 'Shopping Bag', path: '/cart', icon: ShoppingBag },
    { label: 'My Account', path: '/account', icon: User },
    { label: 'Admin Portal', path: '/admin', icon: Shield },
  ];

  const isPathActive = (path: string) => {
    const pathname = currentPath.split('?')[0] || '/';
    if (path === '/') return currentPath === '/';
    if (path === '/shop') return pathname === '/shop' && currentPath !== '/shop?tag=new_arrival';
    if (path === '/shop?tag=new_arrival') return currentPath === '/shop?tag=new_arrival';
    if (path === '/#about') return false;
    return pathname === path;
  };

  const handleNavClick = (path: string) => {
    if (path === '/#about') {
      if (currentPath !== '/') {
        navigate('/');
        window.setTimeout(() => {
          smoothScrollToId('about');
        }, 160);
      } else {
        smoothScrollToId('about');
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

  const mobileDrawer =
    typeof document !== 'undefined'
      ? createPortal(
          <AnimatePresence>
            {mobileMenuOpen && (
              <div
                className="fixed inset-0 z-[70] flex lg:hidden"
                role="dialog"
                aria-modal="true"
                aria-label="Mobile Navigation Drawer"
              >
                {/* Dimmed Backdrop */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  onClick={() => setMobileMenuOpen(false)}
                  className="fixed inset-0 bg-[#0F172A]/60 backdrop-blur-[2px]"
                />

                {/* Solid White Drawer Panel (Structured like reference drawer) */}
                <motion.aside
                  initial={{ x: '-100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '-100%' }}
                  transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                  className="relative z-10 flex h-dvh w-[84vw] max-w-[330px] flex-col bg-white shadow-2xl border-r border-[#E2E8F0]"
                >
                  {/* Drawer Brand Header */}
                  <div className="px-5 pt-5 pb-4 border-b border-[#E2E8F0]">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={BRAND_DP_LOGO}
                          alt="Nahid Fashion Designer DP"
                          className="h-11 w-11 shrink-0 rounded-full object-cover border border-[#CBD5E1] shadow-xs"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-serif text-base font-bold tracking-wide text-[#0F172A]">
                            {brandName}
                          </p>
                          <p className="truncate text-[11px] font-medium text-[#64748B]">
                            Couture &amp; Designer Atelier
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setMobileMenuOpen(false)}
                        aria-label="Close navigation menu"
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F4F8FF] text-[#0F172A] hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Atelier Switch / Location Pill Card */}
                    <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-[#F4F8FF] px-3.5 py-2.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <MapPin className="h-4 w-4 shrink-0 text-[#1D4ED8]" />
                        <span className="truncate text-xs font-semibold text-[#0F172A]">
                          Kasba Kandhala Atelier
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          navigate('/contact');
                        }}
                        className="text-xs font-semibold text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0"
                      >
                        Visit
                      </button>
                    </div>
                  </div>

                  {/* Scrollable Menu Items */}
                  <nav className="flex-1 overflow-y-auto px-3.5 py-4 space-y-1" aria-label="Mobile Menu">
                    {drawerItems.map((link) => {
                      const Icon = link.icon;
                      const active = isPathActive(link.path);
                      return (
                        <a
                          key={link.label}
                          href={link.path}
                          onClick={(e) => {
                            e.preventDefault();
                            setMobileMenuOpen(false);
                            handleNavClick(link.path);
                          }}
                          className={`flex items-center justify-between gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition-colors ${
                            active
                              ? 'bg-[#1D4ED8] text-white shadow-sm'
                              : 'text-[#0F172A] hover:bg-[#EFF5FF] hover:text-[#1D4ED8]'
                          }`}
                        >
                          <span className="flex items-center gap-3.5 min-w-0">
                            <Icon
                              className={`h-[18px] w-[18px] shrink-0 ${
                                active ? 'text-white' : 'text-[#1D4ED8]'
                              }`}
                            />
                            <span className="truncate">{link.label}</span>
                          </span>
                          {link.label === 'Shopping Bag' && cartCount > 0 && (
                            <span
                              className={`rounded-md px-2 py-0.5 text-xs font-bold tabular-nums ${
                                active
                                  ? 'bg-white/20 text-white'
                                  : 'bg-[#EFF5FF] text-[#1D4ED8]'
                              }`}
                            >
                              {cartCount}
                            </span>
                          )}
                        </a>
                      );
                    })}
                  </nav>

                  {/* Bottom WhatsApp & Address Footer */}
                  <div className="border-t border-[#E2E8F0] bg-[#F4F8FF]/70 p-4 space-y-2.5">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] py-3 text-xs font-semibold text-white shadow-sm hover:bg-[#1E40AF]"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>WhatsApp (+91 7500491429)</span>
                    </a>
                    <p className="text-center text-[11px] text-[#64748B]">
                      Kasba Kandhala, District Shamli, UP, India
                    </p>
                  </div>
                </motion.aside>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )
      : null;

  return (
    <>
      <div className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md">
        <header className="border-b border-[#E2E8F0]">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            {/* Left: Brand Logo */}
            <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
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
                className="flex items-center gap-2.5 shrink-0"
              >
                <img
                  src={BRAND_DP_LOGO}
                  alt="Nahid Fashion Designer Logo"
                  className="h-9 w-9 sm:h-10 sm:w-10 rounded-full object-cover border border-[#CBD5E1] shadow-xs shrink-0"
                />
                <span className="font-serif text-[15px] font-bold tracking-[0.05em] text-[#0F172A] whitespace-nowrap sm:text-xl sm:tracking-[0.06em]">
                  {brandName}
                </span>
              </a>
            </div>

            {/* Center: Navigation Links */}
            <nav className="hidden lg:flex items-center gap-6" aria-label="Primary Navigation">
              {navItems.map((item) => {
                const active = isPathActive(item.path);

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
                title={profile.name || 'Account'}
                className="inline-flex h-9 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-[#334E68] transition-colors hover:bg-[#F4F8FF] hover:text-[#1D4ED8] whitespace-nowrap shrink-0"
              >
                <User className="h-4 w-4" />
                <span className="hidden xl:inline">
                  {profile.name ? profile.name.split(' ')[0] : 'Account'}
                </span>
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

          <AnimatePresence>
            {searchOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden border-t border-[#E2E8F0] bg-[#F4F8FF]"
              >
                <div className="px-4 py-3 sm:px-6 lg:px-8">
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
              </motion.div>
            )}
          </AnimatePresence>
        </header>
      </div>
      {mobileDrawer}
    </>
  );
}
