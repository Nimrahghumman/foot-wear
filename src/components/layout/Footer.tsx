import React, { useState } from 'react';
import { ArrowRight, Mail, MapPin, Phone } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { buildWhatsAppUrl } from '../../lib/storage';

export function Footer() {
  const { storeSettings, categories, navigate, showToast } = useStore();
  const [email, setEmail] = useState('');

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    setEmail('');
    showToast('Subscribed to Stride & Sole footwear releases.');
  };

  return (
    <footer className="bg-[#141413] text-[#FAF7F2] border-t border-[#2A2824]">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-[#2A2824]">
          {/* Brand Column */}
          <div className="space-y-4">
            <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#FAF7F2]">
              {storeSettings.brandName}
            </h2>
            <p className="text-sm text-[#B8B2A6] leading-relaxed max-w-xs">
              {storeSettings.tagline}. Precision-lasted sneakers, athletic runners, and Goodyear-welted leather footwear.
            </p>
            <div className="space-y-2 pt-2 text-xs text-[#B8B2A6]">
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#C69C53] shrink-0 mt-0.5" />
                <span>{storeSettings.atelierAddress}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#C69C53] shrink-0" />
                <span>{storeSettings.supportEmail}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#C69C53] shrink-0" />
                <a
                  href={buildWhatsAppUrl(
                    storeSettings.whatsappOrderNumber,
                    `Assalam-o-Alaikum ${storeSettings.brandName} Concierge, I would like sizing or order assistance.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white underline underline-offset-4"
                >
                  WhatsApp Concierge
                </a>
              </p>
            </div>
          </div>

          {/* Collections */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C69C53] mb-4">
              Footwear Categories
            </h3>
            <ul className="space-y-2.5 text-sm text-[#B8B2A6]">
              {categories.slice(0, 6).map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => navigate('shop', { category: cat.name })}
                    className="hover:text-[#FAF7F2] transition-colors text-left"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Client Services */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C69C53] mb-4">
              Client Services
            </h3>
            <ul className="space-y-2.5 text-sm text-[#B8B2A6]">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('shop', { category: 'All' })}
                  className="hover:text-[#FAF7F2] transition-colors"
                >
                  All Shoes
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('wishlist')}
                  className="hover:text-[#FAF7F2] transition-colors"
                >
                  Saved Wishlist
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('checkout')}
                  className="hover:text-[#FAF7F2] transition-colors"
                >
                  Checkout &amp; COD
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('auth')}
                  className="hover:text-[#FAF7F2] transition-colors"
                >
                  Client Account
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('admin')}
                  className="hover:text-[#FAF7F2] transition-colors"
                >
                  Store Admin Studio
                </button>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C69C53] mb-4">
              Early Footwear Drops
            </h3>
            <p className="text-sm text-[#B8B2A6] leading-relaxed mb-4">
              Receive early access to limited sneaker drops, seasonal boots, and member offers.
            </p>
            <form onSubmit={handleNewsletter} className="flex">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                aria-label="Email address for newsletter"
                className="flex-1 min-w-0 bg-[#1F1E1B] border border-[#33302B] px-3.5 py-2.5 text-sm text-[#FAF7F2] placeholder:text-[#8A8377] focus:outline-none focus:border-[#C69C53]"
              />
              <button
                type="submit"
                aria-label="Subscribe to newsletter"
                className="px-4 py-2.5 bg-[#A67C37] hover:bg-[#8F6828] text-[#FAF7F2] transition-colors shrink-0 flex items-center justify-center"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8A8377]">
          <p>&copy; {new Date().getFullYear()} {storeSettings.brandName}. All rights reserved.</p>
          <p>Cash on Delivery · Bank Transfer · Easypaisa · JazzCash</p>
        </div>
      </div>
    </footer>
  );
}
