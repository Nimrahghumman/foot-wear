import React from 'react';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPKR } from '../lib/storage';
import { ProductImage } from '../components/products/ProductImage';

export function WishlistPage() {
  const { products, wishlist, toggleWishlist, addToCart, navigate } = useStore();

  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <main className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="pb-8 border-b border-[#E6DEC8] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-[#8F6828]">Curated Favorites</p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#141413] mt-1">
            Saved Wishlist
          </h1>
        </div>
        <p className="font-mono text-xs text-[#635E56] tabular-nums">
          {savedProducts.length} {savedProducts.length === 1 ? 'Pair' : 'Pairs'}
        </p>
      </div>

      {savedProducts.length === 0 ? (
        <div className="mt-10 bg-white border border-[#E6DEC8] py-20 px-6 text-center">
          <div className="w-14 h-14 mx-auto bg-[#FAF7F2] border border-[#E6DEC8] flex items-center justify-center mb-4">
            <Heart className="w-6 h-6 text-[#A67C37]" />
          </div>
          <h2 className="font-serif text-3xl text-[#141413]">Your wishlist is empty</h2>
          <p className="text-sm text-[#635E56] mt-2 max-w-md mx-auto">
            Save your preferred sneakers, running shoes, formal Oxfords, or leather boots to
            revisit them anytime.
          </p>
          <button
            type="button"
            onClick={() => navigate('shop', { category: 'All' })}
            className="mt-6 px-7 py-3 bg-[#141413] hover:bg-[#2B2926] text-[#FAF7F2] text-xs font-medium uppercase tracking-[0.14em] transition-colors"
          >
            Discover Footwear
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {savedProducts.map((product) => {
            const effectivePrice = product.salePrice ?? product.price;
            return (
              <div
                key={product.id}
                className="bg-white border border-[#E6DEC8] flex flex-col justify-between"
              >
                <div
                  onClick={() => navigate('product', { productId: product.id })}
                  className="aspect-[4/3] bg-[#F2ECE1] overflow-hidden cursor-pointer"
                >
                  <ProductImage
                    src={product.images[0]}
                    objectPosition={product.gallery?.[0]?.objectPosition}
                    alt={product.name}
                    className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-500"
                  />
                </div>
                <div className="p-5 space-y-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.12em] text-[#635E56]">
                      {product.category}
                    </p>
                    <h3
                      onClick={() => navigate('product', { productId: product.id })}
                      className="font-serif text-xl font-medium text-[#141413] mt-1 cursor-pointer hover:text-[#8F6828]"
                    >
                      {product.name}
                    </h3>
                    <p className="font-mono text-sm font-medium text-[#141413] mt-1.5 tabular-nums">
                      {formatPKR(effectivePrice)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-3 border-t border-[#F2ECE1]">
                    <button
                      type="button"
                      disabled={product.stock === 0}
                      onClick={() =>
                        addToCart(
                          product,
                          product.sizes[0] || 'M',
                          product.colors[0]?.name || 'Signature',
                          1
                        )
                      }
                      className="flex-1 py-2.5 px-4 bg-[#141413] hover:bg-[#2B2926] disabled:bg-[#8A8377] text-[#FAF7F2] text-xs font-medium uppercase tracking-[0.12em] flex items-center justify-center gap-2 transition-colors"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>{product.stock === 0 ? 'Sold Out' : 'Move to Bag'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product.id)}
                      aria-label={`Remove ${product.name} from wishlist`}
                      className="w-10 h-10 border border-[#E6DEC8] hover:border-[#8B2635] text-[#635E56] hover:text-[#8B2635] flex items-center justify-center transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
