import React from 'react';
import { motion } from 'motion/react';
import { CartDrawer } from './components/CartDrawer';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { StoreProvider, useStore } from './context/StoreContext';
import { AccountPage } from './pages/AccountPage';
import { AdminPage } from './pages/AdminPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { OffersPage } from './pages/OffersPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ShopPage } from './pages/ShopPage';
import { TrackOrderPage } from './pages/TrackOrderPage';

function AppRouter() {
  const { currentPath } = useStore();
  const pathname = currentPath.split('?')[0] || '/';

  let page: React.ReactNode = <HomePage />;

  if (pathname === '/' || pathname === '') {
    page = <HomePage />;
  } else if (pathname === '/shop' || pathname === '/collections') {
    page = <ShopPage />;
  } else if (pathname.startsWith('/product/')) {
    const slug = decodeURIComponent(pathname.slice('/product/'.length));
    page = <ProductDetailPage slug={slug} />;
  } else if (pathname === '/offers' || pathname === '/exclusive-offers') {
    page = <OffersPage />;
  } else if (pathname === '/cart') {
    page = <CartPage />;
  } else if (pathname === '/checkout') {
    page = <CheckoutPage />;
  } else if (pathname === '/track-order') {
    page = <TrackOrderPage />;
  } else if (pathname === '/account') {
    page = <AccountPage />;
  } else if (pathname === '/contact') {
    page = <ContactPage />;
  } else if (pathname === '/admin') {
    page = <AdminPage />;
  } else {
    page = <HomePage />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0F172A]">
      <Navbar />
      <main className="flex-1">
        <motion.div
          key={pathname}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          {page}
        </motion.div>
      </main>
      <Footer />
      <CartDrawer />
      <FloatingWhatsApp />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppRouter />
    </StoreProvider>
  );
}
