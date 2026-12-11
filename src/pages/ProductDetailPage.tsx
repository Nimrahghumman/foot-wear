import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Heart,
  Maximize2,
  MessageCircle,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  X,
  ZoomIn,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl, formatPKR } from '../lib/storage';
import { ProductImage } from '../components/products/ProductImage';
import { ProductCard } from '../components/products/ProductCard';

export function ProductDetailPage() {
  const {
    products,
    selectedProductId,
    navigate,
    addToCart,
    wishlist,
    toggleWishlist,
    addReview,
    storeSettings,
  } = useStore();

  const product = products.find((p) => p.id === selectedProductId) || products[0];

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState(product?.sizes[0] || '42');
  const [selectedColor, setSelectedColor] = useState(product?.colors[0]?.name || 'Signature');
  const [quantity, setQuantity] = useState(1);

  // Interactive zoom states
  const [isHoverZoomed, setIsHoverZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [lightboxOpen, setLightboxOpen] = useState(false);

  // Review form state
  const [revName, setRevName] = useState('');
  const [revCity, setRevCity] = useState('Lahore');
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');

  useEffect(() => {
    if (product) {
      setSelectedImageIdx(0);
      setSelectedSize(product.sizes[0] || '42');
      setSelectedColor(product.colors[0]?.name || 'Signature');
      setQuantity(1);
      setIsHoverZoomed(false);
      setLightboxOpen(false);
    }
  }, [product?.id]);

  if (!product) {
    return (
      <main className="max-w-[1320px] mx-auto px-4 py-20 text-center">
        <h1 className="font-serif text-3xl">Shoe not found</h1>
        <button
          type="button"
          onClick={() => navigate('shop')}
          className="mt-4 px-6 py-3 bg-[#141413] text-[#FAF7F2] text-xs uppercase tracking-widest"
        >
          Back to Footwear
        </button>
      </main>
    );
  }

  const gallery =
    product.gallery && product.gallery.length > 0
      ? product.gallery
      : product.images.map((url, idx) => ({
          url,
          angleLabel: ['Side Profile', 'Front View', 'Back & Heel', 'Top View'][idx] || `Angle ${idx + 1}`,
          objectPosition: 'center center',
        }));

  const currentGalleryItem = gallery[selectedImageIdx] || gallery[0];
  const isWishlisted = wishlist.includes(product.id);
  const effectivePrice = product.salePrice ?? product.price;
  const hasDiscount = product.originalPrice > effectivePrice;
  const isOut = product.stock === 0 || product.status === 'Out of Stock';

  const related = products
    .filter((p) => p.id !== product.id && (p.category === product.category || p.featured))
    .slice(0, 3);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });
  };

  const handleBuyNow = () => {
    if (isOut) return;
    addToCart(product, selectedSize, selectedColor, quantity, false);
    navigate('checkout');
  };

  const handleColorSelect = (colorName: string, imageIndex?: number) => {
    setSelectedColor(colorName);
    if (typeof imageIndex === 'number' && gallery[imageIndex]) {
      setSelectedImageIdx(imageIndex);
    }
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revName.trim() || !revComment.trim()) return;
    addReview(product.id, {
      author: revName.trim(),
      city: revCity.trim() || 'Pakistan',
      rating: revRating,
      comment: revComment.trim(),
    });
    setRevName('');
    setRevComment('');
    setRevRating(5);
  };

  const whatsappDirectUrl = buildWhatsAppUrl(
    storeSettings.whatsappOrderNumber,
    `Assalam-o-Alaikum ${storeSettings.brandName}!\nI would like to order:\n• Shoe: ${product.name} (${product.sku})\n• EU Size: ${selectedSize}\n• Color: ${selectedColor}\n• Quantity: ${quantity}\n• Total: ${formatPKR(effectivePrice * quantity)}`
  );

  return (
    <main className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <button
        type="button"
        onClick={() => navigate('shop', { category: product.category })}
        className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-[#635E56] hover:text-[#141413] mb-8 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to {product.category}</span>
      </button>

      {/* Contiguous Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Sticky Multi-Angle Zoom Gallery */}
        <div className="lg:col-span-7 lg:sticky lg:top-24 space-y-4">
          <div
            onMouseEnter={() => setIsHoverZoomed(true)}
            onMouseLeave={() => setIsHoverZoomed(false)}
            onMouseMove={handleMouseMove}
            onClick={() => setLightboxOpen(true)}
            className="relative aspect-[4/3] w-full bg-[#F2ECE1] border border-[#E6DEC8] overflow-hidden cursor-zoom-in group"
          >
            <div
              className="w-full h-full transition-transform duration-150"
              style={{
                transform: isHoverZoomed ? 'scale(1.85)' : 'scale(1)',
                transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
              }}
            >
              <ProductImage
                src={currentGalleryItem?.url || product.images[0]}
                objectPosition={currentGalleryItem?.objectPosition}
                alt={`${product.name} — ${currentGalleryItem?.angleLabel || 'View'}`}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="absolute bottom-3 left-3 bg-[#FAF7F2]/95 px-3 py-1.5 text-[11px] font-medium text-[#141413] flex items-center gap-1.5 pointer-events-none">
              <ZoomIn className="w-3.5 h-3.5 text-[#A67C37]" />
              <span>{currentGalleryItem?.angleLabel} · Hover to zoom</span>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxOpen(true);
              }}
              aria-label="Open full-screen zoom"
              className="absolute top-3 right-3 w-9 h-9 bg-[#FAF7F2]/95 hover:bg-white flex items-center justify-center text-[#141413]"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>

          {/* Thumbnails */}
          <div className="grid grid-cols-4 gap-3">
            {gallery.map((item, idx) => (
              <button
                key={`${item.angleLabel}-${idx}`}
                type="button"
                onClick={() => setSelectedImageIdx(idx)}
                className={`group text-left border overflow-hidden transition-all ${
                  selectedImageIdx === idx
                    ? 'border-[#141413] ring-1 ring-[#141413]'
                    : 'border-[#E6DEC8] opacity-75 hover:opacity-100'
                }`}
              >
                <div className="aspect-[4/3] bg-[#F2ECE1] overflow-hidden">
                  <ProductImage
                    src={item.url}
                    objectPosition={item.objectPosition}
                    alt={`${product.name} ${item.angleLabel}`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="px-2 py-1.5 bg-white text-[10px] font-medium uppercase tracking-wider text-[#635E56] truncate">
                  {item.angleLabel}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right: Purchase & Spec Panel */}
        <div className="lg:col-span-5 bg-white border border-[#E6DEC8] p-6 sm:p-8 space-y-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs uppercase tracking-[0.14em] text-[#8F6828]">
              <span>
                {product.brand} · {product.shoeType}
              </span>
              <span className="font-mono text-[#635E56]">SKU: {product.sku}</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#141413] mt-2 leading-tight">
              {product.name}
            </h1>

            <div className="mt-2.5 flex items-center gap-3 text-xs">
              <div className="inline-flex items-center gap-1 font-mono font-medium text-[#141413] tabular-nums">
                <Star className="w-4 h-4 fill-[#A67C37] text-[#A67C37]" />
                <span>{product.rating.toFixed(1)}</span>
              </div>
              <span className="text-[#635E56]">({product.reviewCount} verified reviews)</span>
              <span aria-hidden="true">·</span>
              <span
                className={`font-medium ${
                  isOut
                    ? 'text-[#DC2626]'
                    : product.stock <= 5
                    ? 'text-[#D97706]'
                    : 'text-[#16A34A]'
                }`}
              >
                {isOut
                  ? 'Out of Stock'
                  : product.stock <= 5
                  ? `Only ${product.stock} pairs left`
                  : `${product.stock} pairs in stock`}
              </span>
            </div>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="font-mono text-2xl font-semibold text-[#141413] tabular-nums">
                {formatPKR(effectivePrice)}
              </span>
              {hasDiscount && (
                <>
                  <span className="font-mono text-sm text-[#635E56] line-through tabular-nums">
                    {formatPKR(product.originalPrice)}
                  </span>
                  <span className="text-xs font-semibold text-[#8B2635]">
                    {product.discountPercent}% OFF
                  </span>
                </>
              )}
            </div>
          </div>

          <p className="text-sm text-[#635E56] leading-relaxed border-t border-[#F2ECE1] pt-5">
            {product.description}
          </p>

          {/* Key Features */}
          {product.features && product.features.length > 0 && (
            <ul className="space-y-1.5 text-xs text-[#141413]">
              {product.features.map((feat) => (
                <li key={feat} className="flex items-start gap-2">
                  <Check className="w-3.5 h-3.5 text-[#A67C37] shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          )}

          {/* Color-based Image Selector */}
          <div className="space-y-2.5 pt-2 border-t border-[#F2ECE1]">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium uppercase tracking-[0.12em] text-[#141413]">
                Colorway
              </span>
              <span className="text-[#635E56]">{selectedColor}</span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {product.colors.map((color) => (
                <button
                  key={color.name}
                  type="button"
                  onClick={() => handleColorSelect(color.name, color.imageIndex)}
                  className={`inline-flex items-center gap-2 px-3 py-2 text-xs border transition-colors ${
                    selectedColor === color.name
                      ? 'border-[#141413] bg-[#FAF7F2] font-medium'
                      : 'border-[#E6DEC8] bg-white hover:border-[#141413]'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 border border-[#141413]/25"
                    style={{ backgroundColor: color.hex }}
                  />
                  <span>{color.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* EU Size Selector */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium uppercase tracking-[0.12em] text-[#141413]">
                Select Size (EU)
              </span>
              <span className="text-[#635E56]">EU {selectedSize}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setSelectedSize(size)}
                  className={`min-w-[46px] px-3 py-2 text-xs font-mono font-medium border transition-colors ${
                    selectedSize === size
                      ? 'bg-[#141413] text-[#FAF7F2] border-[#141413]'
                      : 'bg-white text-[#141413] border-[#E6DEC8] hover:border-[#141413]'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity + Add to Cart + Buy Now + Wishlist */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-[#E6DEC8] bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-11 h-11 flex items-center justify-center text-[#141413] hover:bg-[#F2ECE1]"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center font-mono text-sm tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(Math.max(product.stock, 1), q + 1))
                  }
                  aria-label="Increase quantity"
                  className="w-11 h-11 flex items-center justify-center text-[#141413] hover:bg-[#F2ECE1]"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={isOut}
                onClick={() => addToCart(product, selectedSize, selectedColor, quantity)}
                className="flex-1 h-11 px-5 bg-[#141413] hover:bg-[#2B2926] disabled:bg-[#8A8377] text-[#FAF7F2] text-xs font-medium uppercase tracking-[0.14em] flex items-center justify-center gap-2 transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{isOut ? 'Out of Stock' : 'Add to Cart'}</span>
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                className="w-11 h-11 border border-[#E6DEC8] hover:border-[#141413] flex items-center justify-center transition-colors"
              >
                <Heart
                  className={`w-4 h-4 ${
                    isWishlisted ? 'fill-[#8B2635] text-[#8B2635]' : 'text-[#141413]'
                  }`}
                />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={isOut}
                onClick={handleBuyNow}
                className="h-11 px-4 bg-[#A67C37] hover:bg-[#8F6828] disabled:bg-[#8A8377] text-white text-xs font-semibold uppercase tracking-[0.14em] transition-colors"
              >
                Buy Now
              </button>
              <a
                href={whatsappDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="h-11 px-4 bg-[#1B5E3A] hover:bg-[#14472B] text-white text-xs font-medium uppercase tracking-[0.14em] flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Order</span>
              </a>
            </div>
          </div>

          {/* Specifications Table */}
          <div className="pt-4 border-t border-[#F2ECE1] space-y-2.5">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#141413]">
              Technical Specifications
            </h2>
            <dl className="divide-y divide-[#F2ECE1] text-xs border border-[#E6DEC8] bg-[#FAF7F2]">
              <div className="px-3.5 py-2.5 flex justify-between gap-4">
                <dt className="text-[#635E56]">Upper Material</dt>
                <dd className="font-medium text-[#141413] text-right">{product.material}</dd>
              </div>
              <div className="px-3.5 py-2.5 flex justify-between gap-4">
                <dt className="text-[#635E56]">Sole Material</dt>
                <dd className="font-medium text-[#141413] text-right">{product.soleMaterial}</dd>
              </div>
              <div className="px-3.5 py-2.5 flex justify-between gap-4">
                <dt className="text-[#635E56]">Shoe Weight</dt>
                <dd className="font-mono font-medium text-[#141413] text-right">{product.weight}</dd>
              </div>
              <div className="px-3.5 py-2.5 flex justify-between gap-4">
                <dt className="text-[#635E56]">Category</dt>
                <dd className="font-medium text-[#141413] text-right">{product.category}</dd>
              </div>
            </dl>
          </div>

          {/* Delivery & Returns */}
          <div className="pt-2 space-y-2 text-xs text-[#635E56]">
            <p className="flex items-start gap-2">
              <Truck className="w-4 h-4 text-[#A67C37] shrink-0 mt-0.5" />
              <span>
                <strong className="text-[#141413]">Delivery:</strong> {product.deliveryInfo}
              </span>
            </p>
            <p className="flex items-start gap-2">
              <RotateCcw className="w-4 h-4 text-[#A67C37] shrink-0 mt-0.5" />
              <span>
                <strong className="text-[#141413]">Returns:</strong> {product.returnInfo}
              </span>
            </p>
            <p className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-[#A67C37] shrink-0 mt-0.5" />
              <span>100% Authentic Footwear Guarantee · COD, Easypaisa, JazzCash &amp; Bank Transfer</span>
            </p>
          </div>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <section className="mt-16 pt-12 border-t border-[#E6DEC8] grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-5">
          <div className="flex items-baseline justify-between">
            <h2 className="font-serif text-3xl font-semibold text-[#141413]">
              Customer Reviews ({product.reviewCount})
            </h2>
            <span className="font-mono text-sm font-medium text-[#141413] flex items-center gap-1.5">
              <Star className="w-4 h-4 fill-[#A67C37] text-[#A67C37]" />
              {product.rating.toFixed(1)} / 5.0
            </span>
          </div>

          {product.reviews.length === 0 ? (
            <p className="text-sm text-[#635E56] bg-white border border-[#E6DEC8] p-6">
              Be the first verified buyer to leave a fit and comfort review for {product.name}.
            </p>
          ) : (
            <div className="space-y-4">
              {product.reviews.map((rev) => (
                <article key={rev.id} className="bg-white border border-[#E6DEC8] p-5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#141413]">
                      {rev.author} · {rev.city}
                    </span>
                    <span className="font-mono text-[#635E56]">{rev.date}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="w-3.5 h-3.5 fill-[#A67C37] text-[#A67C37]" />
                    ))}
                  </div>
                  <p className="text-sm text-[#141413] leading-relaxed">{rev.comment}</p>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Write a Review */}
        <form
          onSubmit={handleReviewSubmit}
          className="lg:col-span-5 bg-white border border-[#E6DEC8] p-6 space-y-4 self-start"
        >
          <h3 className="font-serif text-2xl font-semibold text-[#141413]">Write a Review</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={revName}
              onChange={(e) => setRevName(e.target.value)}
              placeholder="Your Name"
              className="px-3 py-2 bg-[#FAF7F2] border border-[#E6DEC8] text-xs"
            />
            <input
              type="text"
              value={revCity}
              onChange={(e) => setRevCity(e.target.value)}
              placeholder="City (e.g. Lahore)"
              className="px-3 py-2 bg-[#FAF7F2] border border-[#E6DEC8] text-xs"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-[#635E56] mb-1">
              Rating
            </label>
            <select
              value={revRating}
              onChange={(e) => setRevRating(Number(e.target.value))}
              className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E6DEC8] text-xs"
            >
              <option value={5}>5 Stars — Exceptional Comfort &amp; Build</option>
              <option value={4}>4 Stars — Very Good</option>
              <option value={3}>3 Stars — Average</option>
              <option value={2}>2 Stars — Below Expectations</option>
              <option value={1}>1 Star — Poor</option>
            </select>
          </div>
          <textarea
            rows={3}
            required
            value={revComment}
            onChange={(e) => setRevComment(e.target.value)}
            placeholder="Share notes on comfort, leather/knit quality, and EU sizing fit..."
            className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E6DEC8] text-xs"
          />
          <button
            type="submit"
            className="w-full py-3 bg-[#141413] hover:bg-[#2B2926] text-white text-xs font-medium uppercase tracking-[0.14em]"
          >
            Submit Review
          </button>
        </form>
      </section>

      {/* Related Shoes */}
      {related.length > 0 && (
        <section className="mt-16 pt-12 border-t border-[#E6DEC8]">
          <h2 className="font-serif text-3xl font-semibold text-[#141413] mb-8">
            Related Footwear
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Lightbox Fullscreen Zoom Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#141413]/90 flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed product view"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close zoom modal"
            className="absolute top-5 right-5 w-11 h-11 bg-white text-[#141413] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
          <div
            className="max-w-4xl w-full bg-[#F2ECE1] border border-[#E6DEC8] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="aspect-[4/3]">
              <ProductImage
                src={currentGalleryItem?.url || product.images[0]}
                objectPosition={currentGalleryItem?.objectPosition}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="bg-white px-5 py-3 flex items-center justify-between text-xs">
              <span className="font-medium text-[#141413]">
                {product.name} — {currentGalleryItem?.angleLabel}
              </span>
              <div className="flex gap-2">
                {gallery.map((g, i) => (
                  <button
                    key={g.angleLabel}
                    type="button"
                    onClick={() => setSelectedImageIdx(i)}
                    className={`px-2.5 py-1 border ${
                      selectedImageIdx === i
                        ? 'bg-[#141413] text-white border-[#141413]'
                        : 'border-[#E6DEC8] text-[#635E56]'
                    }`}
                  >
                    {g.angleLabel}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
