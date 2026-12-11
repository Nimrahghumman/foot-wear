import React, { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export function Navbar() {
  const {
    currentRoute,
    navigate,
    cart,
    wishlist,
    storeSettings,
    setIsCartOpen,
  } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const navItems: { label: string; route: 'home' | 'shop' | 'wishlist' | 'auth' | 'admin'; badge?: number }[] = [
    { label: 'Home', route: 'home' },
    { label: 'Collections', route: 'shop' },
    { label: 'Wishlist', route: 'wishlist', badge: wishlist.length },
    { label: 'Account', route: 'auth' },
    { label: 'Admin', route: 'admin' },
  ];

  const handleNavClick = (route: 'home' | 'shop' | 'wishlist' | 'auth' | 'admin') => {
    if (route === 'shop') {
      navigate('shop', { category: 'All' });
    } else {
      navigate(route);
    }
    setMobileMenuOpen(false);
  };

  return (
    <div className="sticky top-0 z-40">
      {storeSettings.announcementEnabled && !bannerDismissed && (
        <div className="bg-[#141413] text-[#FAF7F2] h-9 px-4 flex items-center justify-between text-xs tracking-wide">
          <span className="w-6" aria-hidden="true" />
          <p className="truncate text-center">{storeSettings.announcementText}</p>
          <button
            type="button"
            onClick={() => setBannerDismissed(true)}
            aria-label="Dismiss announcement"
            className="w-6 h-6 flex items-center justify-center text-[#FAF7F2]/70 hover:text-white transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <header className="bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E6DEC8]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="font-serif text-2xl font-semibold tracking-tight text-[#141413] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#A67C37]"
          >
            {storeSettings.brandName}
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
            {navItems.map((item) => {
              const isActive = currentRoute === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNavClick(item.route)}
                  className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'text-[#141413] after:absolute after:inset-x-0 after:bottom-0 after:h-[1.5px] after:bg-[#A67C37]'
                      : 'text-[#635E56] hover:text-[#141413]'
                  }`}
                >
                  {item.label}
                  {typeof item.badge === 'number' && item.badge > 0 ? ` (${item.badge})` : ''}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action (Bag) + mobile menu toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#141413] hover:bg-[#2B2926] text-[#FAF7F2] text-xs font-medium tracking-wide transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="tabular-nums">Bag ({cartCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden w-11 h-11 flex items-center justify-center border border-[#E6DEC8] text-[#141413]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden bg-[#FAF7F2] border-t border-[#E6DEC8] px-4 py-3 flex flex-col gap-1"
          >
            {navItems.map((item) => (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNavClick(item.route)}
                className={`w-full text-left px-3 py-2.5 text-sm font-medium transition-colors ${
                  currentRoute === item.route
                    ? 'bg-[#F2ECE1] text-[#141413]'
                    : 'text-[#635E56] hover:text-[#141413]'
                }`}
              >
                {item.label}
                {typeof item.badge === 'number' && item.badge > 0 ? ` (${item.badge})` : ''}
              </button>
            ))}
          </nav>
        )}
      </header>
    </div>
  );
}
