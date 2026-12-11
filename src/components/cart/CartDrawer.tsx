import React from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatPKR } from '../../lib/storage';
import { ProductImage } from '../products/ProductImage';

export function CartDrawer() {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    updateCartQuantity,
    removeFromCart,
    storeSettings,
    navigate,
  } = useStore();

  if (!isCartOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const freeThreshold = storeSettings.freeShippingThreshold;
  const remainingForFree = Math.max(0, freeThreshold - subtotal);
  const shippingFee = subtotal === 0 || subtotal >= freeThreshold ? 0 : storeSettings.standardShippingFee;
  const total = subtotal + shippingFee;

  const handleCheckout = () => {
    setIsCartOpen(false);
    navigate('checkout');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping Bag">
      <div
        className="fixed inset-0 bg-[#141413]/50 backdrop-blur-[2px] transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />

      <aside className="relative z-10 w-full max-w-md bg-[#FAF7F2] h-full flex flex-col border-l border-[#E6DEC8] shadow-2xl">
        <div className="px-6 py-5 border-b border-[#E6DEC8] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#141413]" />
            <h2 className="font-serif text-2xl font-semibold text-[#141413]">
              Shopping Bag
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close shopping bag"
            className="w-10 h-10 flex items-center justify-center text-[#635E56] hover:text-[#141413] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free shipping progress */}
        {cart.length > 0 && (
          <div className="px-6 py-3 bg-[#F2ECE1] border-b border-[#E6DEC8] text-xs text-[#141413]">
            {remainingForFree === 0 ? (
              <p className="font-medium">You have unlocked complimentary nationwide shipping.</p>
            ) : (
              <p>
                Add <span className="font-mono font-medium tabular-nums">{formatPKR(remainingForFree)}</span> more for complimentary nationwide shipping.
              </p>
            )}
          </div>
        )}

        {/* Cart items */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 flex items-center justify-center border border-[#E6DEC8] bg-white mb-4">
                <ShoppingBag className="w-6 h-6 text-[#A67C37]" />
              </div>
              <h3 className="font-serif text-2xl text-[#141413]">Your bag is empty</h3>
              <p className="text-sm text-[#635E56] mt-2 max-w-[28ch]">
                Explore our classic leather sneakers, performance runners, formal Oxfords, and boots.
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate('shop', { category: 'All' });
                }}
                className="mt-6 px-6 py-3 bg-[#141413] text-[#FAF7F2] text-xs font-medium tracking-wider uppercase hover:bg-[#2B2926] transition-colors"
              >
                Explore Footwear
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#E6DEC8]">
              {cart.map((item) => (
                <li key={item.id} className="py-4 flex gap-4">
                  <div className="w-24 h-20 shrink-0 bg-[#F2ECE1] border border-[#E6DEC8] overflow-hidden">
                    <ProductImage src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-serif text-base font-medium text-[#141413] leading-snug truncate">
                          {item.name}
                        </h4>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="text-[#635E56] hover:text-[#8B2635] transition-colors p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-[#635E56] mt-0.5">
                        {item.brand} · EU {item.size} · {item.color}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div className="inline-flex items-center border border-[#E6DEC8] bg-white">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="w-8 h-8 flex items-center justify-center text-[#141413] hover:bg-[#F2ECE1]"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center font-mono text-xs tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="w-8 h-8 flex items-center justify-center text-[#141413] hover:bg-[#F2ECE1]"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="font-mono text-sm font-medium text-[#141413] tabular-nums">
                        {formatPKR(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Summary footer */}
        {cart.length > 0 && (
          <div className="px-6 py-5 border-t border-[#E6DEC8] bg-white space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#635E56]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums text-[#141413]">{formatPKR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#635E56]">
                <span>Delivery</span>
                <span className="font-mono tabular-nums text-[#141413]">
                  {shippingFee === 0 ? 'Complimentary' : formatPKR(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#F2ECE1] text-base font-semibold text-[#141413]">
                <span>Total</span>
                <span className="font-mono tabular-nums">{formatPKR(total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              className="w-full py-3.5 px-6 bg-[#141413] hover:bg-[#2B2926] text-[#FAF7F2] text-xs font-medium tracking-[0.14em] uppercase transition-colors"
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
