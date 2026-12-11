import React, { useState } from 'react';
import { Edit3, Plus, Search, Trash2, Upload, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatPKR, IMAGES } from '../../lib/storage';
import { Product, ProductStatus } from '../../types';
import { ProductImage } from '../products/ProductImage';

const PRESET_SHOE_IMAGES = [
  { label: 'White Classic Sneakers', url: IMAGES.whiteSneakers },
  { label: 'Black Running Shoes', url: IMAGES.blackRunning },
  { label: 'Leather Formal / Loafers', url: IMAGES.leatherFormal },
  { label: "Women's Pink / Sandals", url: IMAGES.womenPinkSandal },
  { label: 'Brown Boots / High-Tops', url: IMAGES.bootsHighTop },
  { label: 'Sneaker & Runner Duo', url: IMAGES.heroBanner },
];

export function AdminProductsSection() {
  const { products, categories, addProduct, updateProduct, deleteProduct, showToast } =
    useStore();

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('Stride & Sole');
  const [sku, setSku] = useState('');
  const [shoeType, setShoeType] = useState('Low-Top Sneaker');
  const [category, setCategory] = useState(categories[0]?.name || 'Sneakers');
  const [price, setPrice] = useState('9800');
  const [originalPrice, setOriginalPrice] = useState('11500');
  const [stock, setStock] = useState('18');
  const [status, setStatus] = useState<ProductStatus>('Active');
  const [material, setMaterial] = useState('Full-Grain Leather & Breathable Lining');
  const [soleMaterial, setSoleMaterial] = useState('High-Density Natural Rubber Cupsole');
  const [weight, setWeight] = useState('340g (per shoe)');
  const [description, setDescription] = useState('');
  const [featuresText, setFeaturesText] = useState(
    'Breathable padded lining\nCushioned EVA footbed\nNon-marking traction outsole'
  );
  const [sizesText, setSizesText] = useState('39, 40, 41, 42, 43, 44');
  const [colorsText, setColorsText] = useState('Chalk White:#F7F5F0, Obsidian:#181819');
  const [imageUrlsText, setImageUrlsText] = useState(`${IMAGES.whiteSneakers}\n${IMAGES.heroBanner}`);
  const [featured, setFeatured] = useState(true);
  const [newArrival, setNewArrival] = useState(true);

  const openCreateModal = () => {
    setEditingId(null);
    setName('');
    setBrand('Stride & Sole');
    setSku(`SS-${Math.floor(100 + Math.random() * 899)}`);
    setShoeType('Low-Top Sneaker');
    setCategory(categories[0]?.name || 'Sneakers');
    setPrice('9800');
    setOriginalPrice('11500');
    setStock('18');
    setStatus('Active');
    setMaterial('Full-Grain Calfskin Leather');
    setSoleMaterial('Stitched Rubber Cupsole');
    setWeight('340g (per shoe)');
    setDescription('');
    setFeaturesText('Cushioned Ortholite footbed\nBreathable upper construction\nDurable traction outsole');
    setSizesText('39, 40, 41, 42, 43, 44');
    setColorsText('Chalk White:#F7F5F0, Obsidian:#181819');
    setImageUrlsText(`${IMAGES.whiteSneakers}\n${IMAGES.heroBanner}`);
    setFeatured(true);
    setNewArrival(true);
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingId(product.id);
    setName(product.name);
    setBrand(product.brand);
    setSku(product.sku);
    setShoeType(product.shoeType);
    setCategory(product.category);
    setPrice(String(product.salePrice ?? product.price));
    setOriginalPrice(String(product.originalPrice));
    setStock(String(product.stock));
    setStatus(product.status);
    setMaterial(product.material);
    setSoleMaterial(product.soleMaterial);
    setWeight(product.weight);
    setDescription(product.description);
    setFeaturesText(product.features.join('\n'));
    setSizesText(product.sizes.join(', '));
    setColorsText(product.colors.map((c) => `${c.name}:${c.hex}`).join(', '));
    setImageUrlsText(product.images.join('\n'));
    setFeatured(product.featured);
    setNewArrival(product.newArrival);
    setModalOpen(true);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrlsText((prev) => `${reader.result}\n${prev}`.trim());
        showToast('Shoe photo uploaded and added to gallery.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const numPrice = Number(price);
    const numOriginal = Math.max(numPrice, Number(originalPrice) || numPrice);
    if (!name.trim() || numPrice <= 0) {
      showToast('Please enter a valid shoe name and price.', 'error');
      return;
    }

    const discountPercent =
      numOriginal > numPrice ? Math.round(((numOriginal - numPrice) / numOriginal) * 100) : 0;

    const parsedSizes = sizesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const parsedColors = colorsText
      .split(',')
      .map((entry, idx) => {
        const [cName, cHex] = entry.split(':').map((s) => s.trim());
        return {
          name: cName || 'Signature',
          hex: cHex && cHex.startsWith('#') ? cHex : '#181819',
          imageIndex: idx,
        };
      })
      .filter((c) => c.name);

    const parsedImages = imageUrlsText
      .split(/\r?\n|,/)
      .map((u) => u.trim())
      .filter(Boolean);
    const finalImages = parsedImages.length > 0 ? parsedImages : [IMAGES.whiteSneakers];
    const angleLabels = ['Side Profile', 'Front View', 'Back & Heel', 'Top View'];
    const gallery = [0, 1, 2, 3].map((idx) => ({
      url: finalImages[idx % finalImages.length],
      angleLabel: angleLabels[idx],
      objectPosition: idx === 2 ? 'right center' : idx === 3 ? 'left top' : 'center center',
    }));

    const parsedFeatures = featuresText
      .split(/\r?\n/)
      .map((f) => f.trim())
      .filter(Boolean);

    const numStock = Math.max(0, Number(stock) || 0);
    const resolvedStatus: ProductStatus = numStock === 0 ? 'Out of Stock' : status;

    const payload = {
      name: name.trim(),
      brand: brand.trim() || 'Stride & Sole',
      sku: sku.trim() || `SS-${Date.now().toString().slice(-4)}`,
      shoeType: shoeType.trim() || 'Casual Footwear',
      category,
      price: numPrice,
      originalPrice: numOriginal,
      salePrice: discountPercent > 0 ? numPrice : undefined,
      discountPercent,
      stock: numStock,
      status: resolvedStatus,
      material: material.trim() || 'Full-Grain Leather',
      soleMaterial: soleMaterial.trim() || 'Natural Rubber Outsole',
      weight: weight.trim() || '340g',
      description:
        description.trim() ||
        'Precision-lasted footwear engineered for ergonomic arch support and all-day comfort.',
      features:
        parsedFeatures.length > 0
          ? parsedFeatures
          : ['Cushioned insole', 'Durable traction outsole'],
      deliveryInfo: '2–4 working days nationwide delivery across Pakistan.',
      returnInfo: '7-day easy EU size exchange guarantee.',
      rating: 4.8,
      reviewCount: 1,
      reviews: [],
      images: finalImages,
      gallery,
      sizes: parsedSizes.length > 0 ? parsedSizes : ['40', '41', '42', '43'],
      colors:
        parsedColors.length > 0
          ? parsedColors
          : [{ name: 'Signature', hex: '#181819', imageIndex: 0 }],
      featured,
      newArrival,
      bestSeller: featured,
    };

    if (editingId) {
      updateProduct(editingId, payload);
    } else {
      addProduct(payload);
    }
    setModalOpen(false);
  };

  const filtered = products.filter((p) => {
    if (catFilter !== 'All' && p.category !== catFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl font-semibold text-[#141413]">Footwear Catalog</h2>
          <p className="text-xs text-[#635E56]">
            Add or edit shoes, multiple images, materials, and pricing—updates appear live on the storefront.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#141413] hover:bg-[#2B2926] text-[#FAF7F2] text-xs font-medium uppercase tracking-[0.12em] whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Shoe</span>
        </button>
      </div>

      <div className="bg-white border border-neutral-200 p-4 flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#635E56] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by name, brand, or SKU..."
            className="w-full pl-9 pr-3 py-2 border border-neutral-200 text-xs focus:outline-none focus:border-[#A67C37]"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="px-3 py-2 border border-neutral-200 text-xs bg-white"
        >
          <option value="All">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white border border-neutral-200 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-neutral-200 bg-neutral-50 text-[11px] uppercase tracking-wider text-[#635E56]">
              <th className="py-3 px-4 font-medium">Shoe</th>
              <th className="py-3 px-4 font-medium">SKU / Category</th>
              <th className="py-3 px-4 font-medium text-right">Price</th>
              <th className="py-3 px-4 font-medium text-right">Stock</th>
              <th className="py-3 px-4 font-medium">Status</th>
              <th className="py-3 px-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200 text-sm">
            {filtered.map((prod) => (
              <tr key={prod.id} className="hover:bg-neutral-50/70">
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-10 bg-[#F2ECE1] border border-neutral-200 shrink-0 overflow-hidden">
                      <ProductImage
                        src={prod.images[0]}
                        objectPosition={prod.gallery?.[0]?.objectPosition}
                        alt={prod.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-[#141413] truncate max-w-[220px]">
                        {prod.name}
                      </p>
                      <p className="text-xs text-[#635E56]">{prod.brand} · {prod.material}</p>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4 text-xs text-[#635E56] whitespace-nowrap">
                  <span className="font-mono text-[#141413] block">{prod.sku}</span>
                  <span>{prod.category}</span>
                </td>
                <td className="py-3 px-4 text-right font-mono text-xs tabular-nums whitespace-nowrap">
                  <span className="font-medium text-[#141413]">
                    {formatPKR(prod.salePrice ?? prod.price)}
                  </span>
                  {prod.discountPercent > 0 && (
                    <span className="block text-[10px] text-[#8B2635]">
                      -{prod.discountPercent}% ({formatPKR(prod.originalPrice)})
                    </span>
                  )}
                </td>
                <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                  <span
                    className={
                      prod.stock === 0
                        ? 'text-[#DC2626] font-semibold'
                        : prod.stock <= 5
                        ? 'text-[#D97706] font-semibold'
                        : 'text-[#16A34A]'
                    }
                  >
                    {prod.stock}
                  </span>
                </td>
                <td className="py-3 px-4 text-xs text-[#141413] whitespace-nowrap">
                  {prod.status}
                </td>
                <td className="py-3 px-4 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(prod)}
                      aria-label={`Edit ${prod.name}`}
                      className="p-2 text-[#635E56] hover:text-[#141413]"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteProduct(prod.id)}
                      aria-label={`Delete ${prod.name}`}
                      className="p-2 text-[#635E56] hover:text-[#DC2626]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141413]/60">
          <div className="bg-white border border-neutral-200 w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-200">
              <h3 className="font-serif text-2xl font-semibold text-[#141413]">
                {editingId ? 'Edit Shoe Details' : 'Add New Shoe Product'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="p-1 text-[#635E56] hover:text-[#141413]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider mb-1">
                    Shoe Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Suede Desert Boots"
                    className="w-full px-3 py-2 border border-neutral-200 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider mb-1">
                    Brand
                  </label>
                  <input
                    type="text"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-200 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider mb-1">
                    SKU
                  </label>
                  <input
                    type="text"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-200 text-sm font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider mb-1">
                    Shoe Type
                  </label>
                  <input
                    type="text"
                    value={shoeType}
                    onChange={(e) => setShoeType(e.target.value)}
                    placeholder="e.g. Low-Top Court Sneaker"
                    className="w-full px-3 py-2 border border-neutral-200 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-200 text-sm bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider mb-1">
                    Product Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ProductStatus)}
                    className="w-full px-3 py-2 border border-neutral-200 text-sm bg-white"
                  >
                    <option value="Active">Active</option>
                    <option value="Draft">Draft</option>
                    <option value="Out of Stock">Out of Stock</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider mb-1">
                    Selling Price (PKR) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-200 text-sm font-mono tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider mb-1">
                    Original Price (PKR, for Discount)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={originalPrice}
                    onChange={(e) => setOriginalPrice(e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-200 text-sm font-mono tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider mb-1">
                    Stock Quantity
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-200 text-sm font-mono tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider mb-1">
                    Shoe Weight
                  </label>
                  <input
                    type="text"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    placeholder="e.g. 340g (per shoe, EU 42)"
                    className="w-full px-3 py-2 border border-neutral-200 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider mb-1">
                    Upper Material
                  </label>
                  <input
                    type="text"
                    value={material}
                    onChange={(e) => setMaterial(e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-200 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider mb-1">
                    Sole Material
                  </label>
                  <input
                    type="text"
                    value={soleMaterial}
                    onChange={(e) => setSoleMaterial(e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-200 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider mb-1">
                    EU Sizes (comma separated)
                  </label>
                  <input
                    type="text"
                    value={sizesText}
                    onChange={(e) => setSizesText(e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-200 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider mb-1">
                    Colors (Name:#HEX, ...)
                  </label>
                  <input
                    type="text"
                    value={colorsText}
                    onChange={(e) => setColorsText(e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-200 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium uppercase tracking-wider mb-1">
                    Product Description
                  </label>
                  <textarea
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-200 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium uppercase tracking-wider mb-1">
                    Key Features (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={featuresText}
                    onChange={(e) => setFeaturesText(e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-200 text-xs"
                  />
                </div>

                <div className="sm:col-span-2 space-y-2 border-t border-neutral-200 pt-3">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-medium uppercase tracking-wider">
                      Multiple Product Image URLs (one per line)
                    </label>
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-neutral-200 hover:border-[#141413] text-xs font-medium cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Photo</span>
                      <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                    </label>
                  </div>
                  <textarea
                    rows={2}
                    value={imageUrlsText}
                    onChange={(e) => setImageUrlsText(e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-200 text-xs font-mono"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {PRESET_SHOE_IMAGES.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() =>
                          setImageUrlsText((prev) =>
                            prev ? `${preset.url}\n${prev}` : preset.url
                          )
                        }
                        className="px-2.5 py-1 text-[11px] border bg-neutral-50 hover:bg-[#141413] hover:text-white border-neutral-200 transition-colors"
                      >
                        + {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="sm:col-span-2 flex items-center gap-6 pt-2">
                  <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={featured}
                      onChange={(e) => setFeatured(e.target.checked)}
                      className="accent-[#141413]"
                    />
                    <span>Featured Product</span>
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newArrival}
                      onChange={(e) => setNewArrival(e.target.checked)}
                      className="accent-[#141413]"
                    />
                    <span>New Arrival</span>
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-neutral-200">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 border border-neutral-200 text-xs font-medium uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#141413] text-[#FAF7F2] text-xs font-medium uppercase tracking-wider"
                >
                  {editingId ? 'Save Shoe Changes' : 'Publish Shoe'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
