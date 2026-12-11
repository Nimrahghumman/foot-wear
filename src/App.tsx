/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { CartDrawer } from './components/cart/CartDrawer';
import { QuickViewModal } from './components/products/QuickViewModal';
import { FashionChatbot } from './components/chatbot/FashionChatbot';
import { WhatsAppButton } from './components/layout/WhatsAppButton';
import { ScrollToTop } from './components/layout/ScrollToTop';
import { ToastViewport } from './components/layout/ToastViewport';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { WishlistPage } from './pages/WishlistPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { AuthPage } from './pages/AuthPage';
import { AdminDashboard } from './pages/AdminDashboard';

function AppShell() {
  const { currentRoute } = useStore();

  if (currentRoute === 'admin') {
    return (
      <>
        <AdminDashboard />
        <ToastViewport />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#141413]">
      <Navbar />

      <div className="flex-1">
        {currentRoute === 'home' && <HomePage />}
        {currentRoute === 'shop' && <ShopPage />}
        {currentRoute === 'product' && <ProductDetailPage />}
        {currentRoute === 'wishlist' && <WishlistPage />}
        {currentRoute === 'checkout' && <CheckoutPage />}
        {currentRoute === 'auth' && <AuthPage />}
      </div>

      <Footer />
      <CartDrawer />
      <QuickViewModal />
      <WhatsAppButton />
      <FashionChatbot />
      <ScrollToTop />
      <ToastViewport />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppShell />
    </StoreProvider>
  );
}
