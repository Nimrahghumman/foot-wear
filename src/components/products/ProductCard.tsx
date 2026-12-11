import React, { useState } from 'react';
import { Eye, Heart, ShoppingBag, Star } from 'lucide-react';
import { Product } from '../../types';
import { formatPKR } from '../../lib/storage';
import { useStore } from '../../context/StoreContext';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { navigate, addToCart, wishlist, toggleWishlist, setQuickViewProductId } = useStore();
  const [hovered, setHovered] = useState(false);

  const isWishlisted = wishlist.includes(product.id);
  const effectivePrice = product.salePrice ?? product.price;
  const hasDiscount = product.originalPrice > effectivePrice;
  const primaryGallery = product.gallery[0];
  const secondaryGallery = product.gallery[1] || product.gallery[0];

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    const defaultSize = product.sizes[0] || '42';
    const defaultColor = product.colors[0]?.name || 'Signature';
    addToCart(product, defaultSize, defaultColor, 1);
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.stopPropagation();
    setQuickViewProductId(product.id);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  const isOut = product.stock === 0 || product.status === 'Out of Stock';

  return (
    <article
      onClick={() => navigate('product', { productId: product.id })}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group cursor-pointer flex flex-col bg-white border border-[#E6DEC8] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_-12px_rgba(20,20,19,0.12)]"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[#F2ECE1]">
        <ProductImage
          src={
            hovered && secondaryGallery
              ? secondaryGallery.url
              : primaryGallery?.url || product.images[0]
          }
          objectPosition={
            hovered && secondaryGallery
              ? secondaryGallery.objectPosition
              : primaryGallery?.objectPosition
          }
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />

        {/* Single unboxed status tag */}
        {(isOut || hasDiscount || product.newArrival) && (
          <div className="absolute top-3 left-3 bg-[#FAF7F2]/95 px-2.5 py-1 text-[11px] font-medium tracking-wider uppercase text-[#141413]">
            {isOut
              ? 'Out of Stock'
              : hasDiscount
              ? `${product.discountPercent}% Off`
              : 'New Arrival'}
          </div>
        )}

        {/* Top-right Wishlist + Quick View */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={handleWishlist}
            aria-label={
              isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`
            }
            className="w-9 h-9 flex items-center justify-center bg-[#FAF7F2]/95 hover:bg-white text-[#141413] transition-colors"
          >
            <Heart
              className={`w-4 h-4 transition-colors ${
                isWishlisted ? 'fill-[#8B2635] text-[#8B2635]' : 'text-[#141413]'
              }`}
            />
          </button>
          <button
            type="button"
            onClick={handleQuickView}
            aria-label={`Quick view ${product.name}`}
            className="w-9 h-9 flex items-center justify-center bg-[#FAF7F2]/95 hover:bg-white text-[#141413] transition-colors"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>

        {/* Bottom quick actions */}
        <div className="absolute inset-x-3 bottom-3 flex gap-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-200">
          <button
            type="button"
            disabled={isOut}
            onClick={handleQuickAdd}
            className="flex-1 py-2.5 px-3 bg-[#141413]/95 hover:bg-[#141413] disabled:bg-[#635E56]/80 text-[#FAF7F2] text-xs font-medium tracking-wide flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{isOut ? 'Sold Out' : 'Add to Cart'}</span>
          </button>
          <button
            type="button"
            onClick={handleQuickView}
            className="py-2.5 px-3 bg-[#FAF7F2]/95 hover:bg-white text-[#141413] text-xs font-medium transition-colors whitespace-nowrap"
          >
            Quick View
          </button>
        </div>
      </div>

      <div className="p-4 flex flex-col flex-1 justify-between gap-2.5">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.11em] text-[#635E56]">
            <span className="truncate">
              {product.brand} · {product.category}
            </span>
            <span className="inline-flex items-center gap-1 text-[#141413] font-mono shrink-0 tabular-nums">
              <Star className="w-3 h-3 fill-[#A67C37] text-[#A67C37]" />
              {product.rating.toFixed(1)}
            </span>
          </div>

          <h3 className="font-serif text-lg font-medium text-[#141413] mt-1 leading-snug line-clamp-1">
            {product.name}
          </h3>

          <p className="text-[11px] text-[#635E56] mt-1 truncate">
            EU Sizes: {product.sizes.join(' · ')}
          </p>
        </div>

        <div className="flex items-baseline justify-between gap-2 pt-2 border-t border-[#F2ECE1]">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-sm font-medium text-[#141413] tabular-nums">
              {formatPKR(effectivePrice)}
            </span>
            {hasDiscount && (
              <span className="font-mono text-xs text-[#635E56] line-through tabular-nums">
                {formatPKR(product.originalPrice)}
              </span>
            )}
          </div>
          <span className="text-[11px] text-[#635E56] tabular-nums">
            {isOut ? 'Restocking' : `${product.stock} left`}
          </span>
        </div>
      </div>
    </article>
  );
}
