import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/products/ProductCard';

type PriceRange = 'all' | 'under-10k' | '10k-15k' | 'above-15k';
type SortOption = 'featured' | 'newest' | 'rating' | 'price-asc' | 'price-desc';

export function ShopPage() {
  const {
    products,
    categories,
    shopCategoryFilter,
    setShopCategoryFilter,
    shopSearchQuery,
    setShopSearchQuery,
  } = useStore();

  const [priceRange, setPriceRange] = useState<PriceRange>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const categoryTabs = useMemo(
    () => ['All', ...categories.map((c) => c.name)],
    [categories]
  );

  const filteredProducts = useMemo(() => {
    const q = shopSearchQuery.trim().toLowerCase();

    const list = products.filter((product) => {
      if (product.status === 'Draft') return false;

      if (shopCategoryFilter !== 'All' && product.category !== shopCategoryFilter) {
        return false;
      }

      if (q) {
        const matchesSearch =
          product.name.toLowerCase().includes(q) ||
          product.brand.toLowerCase().includes(q) ||
          product.sku.toLowerCase().includes(q) ||
          product.category.toLowerCase().includes(q) ||
          product.shoeType.toLowerCase().includes(q) ||
          product.material.toLowerCase().includes(q) ||
          product.description.toLowerCase().includes(q);
        if (!matchesSearch) return false;
      }

      const effectivePrice = product.salePrice ?? product.price;
      if (priceRange === 'under-10k' && effectivePrice >= 10000) return false;
      if (priceRange === '10k-15k' && (effectivePrice < 10000 || effectivePrice > 15000)) {
        return false;
      }
      if (priceRange === 'above-15k' && effectivePrice <= 15000) return false;

      return true;
    });

    return [...list].sort((a, b) => {
      const priceA = a.salePrice ?? a.price;
      const priceB = b.salePrice ?? b.price;
      if (sortBy === 'price-asc') return priceA - priceB;
      if (sortBy === 'price-desc') return priceB - priceA;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'newest') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return b.salesCount - a.salesCount;
    });
  }, [products, shopCategoryFilter, shopSearchQuery, priceRange, sortBy]);

  const resetFilters = () => {
    setShopCategoryFilter('All');
    setShopSearchQuery('');
    setPriceRange('all');
    setSortBy('featured');
  };

  return (
    <main className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="pb-8 border-b border-[#E6DEC8]">
        <p className="text-xs uppercase tracking-[0.18em] text-[#8F6828]">
          Performance, Leather &amp; Everyday Footwear
        </p>
        <div className="mt-2 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#141413]">
            {shopCategoryFilter === 'All' ? 'All Footwear' : shopCategoryFilter}
          </h1>
          <p className="text-xs text-[#635E56] font-mono tabular-nums">
            Showing {filteredProducts.length} of {products.filter((p) => p.status !== 'Draft').length} styles
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="py-6 space-y-4 border-b border-[#E6DEC8]">
        <div className="flex flex-col lg:flex-row gap-4 justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#635E56] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={shopSearchQuery}
              onChange={(e) => setShopSearchQuery(e.target.value)}
              placeholder="Search sneakers, boots, loafers, leather, SKU..."
              aria-label="Search shoes"
              className="w-full pl-10 pr-9 py-2.5 bg-white border border-[#E6DEC8] text-sm text-[#141413] placeholder:text-[#635E56] focus:outline-none focus:border-[#A67C37]"
            />
            {shopSearchQuery && (
              <button
                type="button"
                onClick={() => setShopSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#635E56] hover:text-[#141413]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#635E56]" />
              <select
                value={priceRange}
                onChange={(e) => setPriceRange(e.target.value as PriceRange)}
                aria-label="Filter by price range"
                className="px-3 py-2.5 bg-white border border-[#E6DEC8] text-xs font-medium text-[#141413] focus:outline-none focus:border-[#A67C37]"
              >
                <option value="all">All Prices</option>
                <option value="under-10k">Under PKR 10,000</option>
                <option value="10k-15k">PKR 10,000 – 15,000</option>
                <option value="above-15k">Above PKR 15,000</option>
              </select>
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort shoes"
              className="px-3 py-2.5 bg-white border border-[#E6DEC8] text-xs font-medium text-[#141413] focus:outline-none focus:border-[#A67C37]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="rating">Sort: Top Rated</option>
              <option value="newest">Sort: Newest Releases</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {categoryTabs.map((cat) => {
            const active = shopCategoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setShopCategoryFilter(cat)}
                className={`px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 border ${
                  active
                    ? 'bg-[#141413] text-[#FAF7F2] border-[#141413]'
                    : 'bg-white text-[#635E56] border-[#E6DEC8] hover:border-[#141413] hover:text-[#141413]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="py-20 text-center bg-white border border-[#E6DEC8] mt-8 px-6">
          <h2 className="font-serif text-3xl text-[#141413]">No matching shoes found</h2>
          <p className="text-sm text-[#635E56] mt-2 max-w-md mx-auto">
            Adjust your category, price range, or search keyword to explore our full footwear lineup.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-6 px-6 py-3 bg-[#141413] text-[#FAF7F2] text-xs font-medium uppercase tracking-[0.14em]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </main>
  );
}
