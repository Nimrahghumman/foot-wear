import React, { useEffect, useState } from 'react';
import { ArrowRight, Heart, ShoppingBag, Star, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatPKR } from '../../lib/storage';
import { ProductImage } from './ProductImage';

export function QuickViewModal() {
  const {
    products,
    quickViewProductId,
    setQuickViewProductId,
    addToCart,
    wishlist,
    toggleWishlist,
    navigate,
  } = useStore();

  const product = products.find((p) => p.id === quickViewProductId);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [activeImgIdx, setActiveImgIdx] = useState(0);

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes[0] || '42');
      setSelectedColor(product.colors[0]?.name || 'Signature');
      setActiveImgIdx(0);
    }
  }, [product?.id]);

  if (!product) return null;

  const isWishlisted = wishlist.includes(product.id);
  const effectivePrice = product.salePrice ?? product.price;
  const hasDiscount = product.originalPrice > effectivePrice;
  const isOut = product.stock === 0 || product.status === 'Out of Stock';
  const gallery = product.gallery.length > 0 ? product.gallery : product.images.map((url, idx) => ({
    url,
    angleLabel: `View ${idx + 1}`,
    objectPosition: 'center center',
  }));
  const currentView = gallery[activeImgIdx] || gallery[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141413]/65 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={`Quick view ${product.name}`}
      onClick={() => setQuickViewProductId(null)}
    >
      <div
        className="bg-white border border-[#E6DEC8] w-full max-w-3xl max-h-[90vh] overflow-y-auto grid grid-cols-1 md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left: Image & Angle Thumbnails */}
        <div className="bg-[#F2ECE1] p-4 flex flex-col justify-between gap-3">
          <div className="aspect-[4/3] overflow-hidden bg-white border border-[#E6DEC8]">
            <ProductImage
              src={currentView?.url || product.images[0]}
              objectPosition={currentView?.objectPosition}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="grid grid-cols-4 gap-2">
            {gallery.slice(0, 4).map((g, idx) => (
              <button
                key={`${g.angleLabel}-${idx}`}
                type="button"
                onClick={() => setActiveImgIdx(idx)}
                className={`aspect-[4/3] border overflow-hidden ${
                  activeImgIdx === idx ? 'border-[#141413] ring-1 ring-[#141413]' : 'border-[#E6DEC8] opacity-75'
                }`}
              >
                <ProductImage
                  src={g.url}
                  objectPosition={g.objectPosition}
                  alt={g.angleLabel}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Right: Quick Purchase */}
        <div className="p-6 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-start justify-between gap-2">
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#8F6828]">
                {product.brand} · {product.sku}
              </p>
              <button
                type="button"
                onClick={() => setQuickViewProductId(null)}
                aria-label="Close quick view"
                className="p-1 text-[#635E56] hover:text-[#141413]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <h2 className="font-serif text-2xl font-semibold text-[#141413] mt-1">
              {product.name}
            </h2>

            <div className="flex items-center gap-2 mt-1.5 text-xs text-[#635E56]">
              <span className="inline-flex items-center gap-1 text-[#141413] font-mono tabular-nums">
                <Star className="w-3.5 h-3.5 fill-[#A67C37] text-[#A67C37]" />
                {product.rating.toFixed(1)}
              </span>
              <span>({product.reviewCount} reviews)</span>
              <span>·</span>
              <span>{product.shoeType}</span>
            </div>

            <div className="mt-3 flex items-baseline gap-2.5">
              <span className="font-mono text-xl font-medium text-[#141413] tabular-nums">
                {formatPKR(effectivePrice)}
              </span>
              {hasDiscount && (
                <>
                  <span className="font-mono text-xs text-[#635E56] line-through tabular-nums">
                    {formatPKR(product.originalPrice)}
                  </span>
                  <span className="text-xs font-medium text-[#8B2635]">
                    Save {product.discountPercent}%
                  </span>
                </>
              )}
            </div>

            <p className="text-xs text-[#635E56] leading-relaxed mt-3">{product.description}</p>

            {/* Color Selector */}
            <div className="mt-4 space-y-1.5">
              <span className="text-[11px] font-medium uppercase tracking-wider text-[#141413]">
                Color: {selectedColor}
              </span>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => {
                      setSelectedColor(c.name);
                      if (typeof c.imageIndex === 'number' && gallery[c.imageIndex]) {
                        setActiveImgIdx(c.imageIndex);
                      }
                    }}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs border ${
                      selectedColor === c.name ? 'border-[#141413] bg-[#FAF7F2]' : 'border-[#E6DEC8]'
                    }`}
                  >
                    <span
                      className="w-3 h-3 border border-black/20"
                      style={{ backgroundColor: c.hex }}
                    />
                    <span>{c.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Size Selector */}
            <div className="mt-4 space-y-1.5">
              <span className="text-[11px] font-medium uppercase tracking-wider text-[#141413]">
                EU Size: {selectedSize}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSelectedSize(s)}
                    className={`min-w-[40px] px-2.5 py-1.5 text-xs font-mono border ${
                      selectedSize === s
                        ? 'bg-[#141413] text-white border-[#141413]'
                        : 'bg-white text-[#141413] border-[#E6DEC8]'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pt-3 border-t border-[#F2ECE1]">
            <div className="flex gap-2">
              <button
                type="button"
                disabled={isOut}
                onClick={() => {
                  addToCart(product, selectedSize, selectedColor, 1);
                  setQuickViewProductId(null);
                }}
                className="flex-1 py-3 px-4 bg-[#141413] hover:bg-[#2B2926] disabled:bg-[#8A8377] text-white text-xs font-medium uppercase tracking-[0.12em] flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{isOut ? 'Out of Stock' : 'Add to Cart'}</span>
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Toggle wishlist"
                className="w-11 border border-[#E6DEC8] hover:border-[#141413] flex items-center justify-center"
              >
                <Heart
                  className={`w-4 h-4 ${
                    isWishlisted ? 'fill-[#8B2635] text-[#8B2635]' : 'text-[#141413]'
                  }`}
                />
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                const id = product.id;
                setQuickViewProductId(null);
                navigate('product', { productId: id });
              }}
              className="w-full py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-[#141413] hover:text-[#8F6828] inline-flex items-center justify-center gap-1.5"
            >
              <span>View Full Specifications &amp; Reviews</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
