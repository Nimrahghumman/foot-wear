import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl, formatPKR } from '../lib/storage';
import { Order, OrderItem, PaymentMethod } from '../types';
import { ProductImage } from '../components/products/ProductImage';

const PAKISTANI_CITIES = [
  'Lahore',
  'Karachi',
  'Islamabad',
  'Rawalpindi',
  'Faisalabad',
  'Multan',
  'Peshawar',
  'Quetta',
  'Sialkot',
  'Gujranwala',
];

const PAYMENT_OPTIONS: { method: PaymentMethod; note: string }[] = [
  { method: 'Cash on Delivery', note: 'Pay in cash upon parcel arrival nationwide' },
  { method: 'Bank Transfer', note: 'HBL / Meezan Bank direct IBFT transfer' },
  { method: 'Easypaisa', note: 'Instant mobile wallet confirmation' },
  { method: 'JazzCash', note: 'Quick mobile account transfer' },
];

export function CheckoutPage() {
  const {
    cart,
    products,
    storeSettings,
    auth,
    createOrder,
    clearCart,
    navigate,
    showToast,
  } = useStore();

  // Direct express selection fallback if cart is empty
  const firstAvailableProduct = products.find((p) => p.stock > 0) || products[0];
  const [expressProductId, setExpressProductId] = useState(firstAvailableProduct?.id || '');
  const selectedExpressProduct =
    products.find((p) => p.id === expressProductId) || firstAvailableProduct;

  const [expressSize, setExpressSize] = useState(selectedExpressProduct?.sizes[0] || 'M');
  const [expressColor, setExpressColor] = useState(
    selectedExpressProduct?.colors[0]?.name || 'Signature'
  );
  const [expressQty, setExpressQty] = useState(1);

  const [fullName, setFullName] = useState(auth.customer?.name || '');
  const [phone, setPhone] = useState(auth.customer?.phone || '');
  const [whatsapp, setWhatsapp] = useState(auth.customer?.whatsapp || '');
  const [city, setCity] = useState(auth.customer?.city || 'Lahore');
  const [address, setAddress] = useState(auth.customer?.address || '');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash on Delivery');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [whatsappLink, setWhatsappLink] = useState<string>('');
  const [whatsappPreviewMessage, setWhatsappPreviewMessage] = useState<string>('');

  const checkoutItems: OrderItem[] = useMemo(() => {
    if (cart.length > 0) {
      return cart.map((item) => ({
        productId: item.productId,
        name: item.name,
        image: item.image,
        size: item.size,
        color: item.color,
        quantity: item.quantity,
        unitPrice: item.price,
      }));
    }
    if (!selectedExpressProduct) return [];
    return [
      {
        productId: selectedExpressProduct.id,
        name: selectedExpressProduct.name,
        image: selectedExpressProduct.images[0] || '',
        size: expressSize,
        color: expressColor,
        quantity: expressQty,
        unitPrice: selectedExpressProduct.salePrice ?? selectedExpressProduct.price,
      },
    ];
  }, [cart, selectedExpressProduct, expressSize, expressColor, expressQty]);

  const subtotal = checkoutItems.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  const shippingFee =
    subtotal === 0 || subtotal >= storeSettings.freeShippingThreshold
      ? 0
      : storeSettings.standardShippingFee;
  const total = subtotal + shippingFee;

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (!fullName.trim()) nextErrors.fullName = 'Full name is required.';
    if (!phone.trim() || phone.replace(/\D/g, '').length < 10) {
      nextErrors.phone = 'Enter a valid Pakistani mobile number (e.g. 0300-1234567).';
    }
    if (!whatsapp.trim() || whatsapp.replace(/\D/g, '').length < 10) {
      nextErrors.whatsapp = 'Enter a valid WhatsApp number for order updates.';
    }
    if (!city.trim()) nextErrors.city = 'City is required.';
    if (!address.trim() || address.trim().length < 8) {
      nextErrors.address = 'Please provide your complete street/house address.';
    }
    if (checkoutItems.length === 0) {
      nextErrors.items = 'Please select at least one pair of shoes to order.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const formatWhatsAppOrderMessage = (orderNumber: string) => {
    const lines = checkoutItems
      .map(
        (item, index) =>
          `${index + 1}. *${item.name}*\n   EU Size: ${item.size} | Color: ${item.color} | Qty: ${item.quantity}\n   Price: ${formatPKR(item.unitPrice * item.quantity)}`
      )
      .join('\n');

    return [
      `*NEW FOOTWEAR ORDER — ${storeSettings.brandName.toUpperCase()}*`,
      `Order Ref: *${orderNumber}*`,
      ``,
      `*Customer Details:*`,
      `Name: ${fullName.trim()}`,
      `Phone: ${phone.trim()}`,
      `WhatsApp: ${whatsapp.trim()}`,
      `City: ${city.trim()}`,
      `Address: ${address.trim()}`,
      ``,
      `*Ordered Footwear:*`,
      lines,
      ``,
      `Subtotal: ${formatPKR(subtotal)}`,
      `Delivery: ${shippingFee === 0 ? 'Complimentary' : formatPKR(shippingFee)}`,
      `*Total Payable: ${formatPKR(total)}*`,
      `Payment Method: *${paymentMethod}*`,
      notes.trim() ? `Notes: ${notes.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  };

  const submitOrder = (viaWhatsApp: boolean) => {
    if (!validate()) {
      showToast('Please complete all required checkout fields.', 'error');
      return;
    }

    const created = createOrder({
      customerName: fullName.trim(),
      phone: phone.trim(),
      whatsapp: whatsapp.trim(),
      city: city.trim(),
      address: address.trim(),
      items: checkoutItems,
      subtotal,
      shippingFee,
      total,
      paymentMethod,
      orderedVia: viaWhatsApp ? 'WhatsApp' : 'Standard Checkout',
      notes: notes.trim() || undefined,
    });

    if (cart.length > 0) {
      clearCart();
    }

    const message = formatWhatsAppOrderMessage(created.orderNumber);
    const waUrl = buildWhatsAppUrl(storeSettings.whatsappOrderNumber, message);
    setWhatsappPreviewMessage(message);
    setWhatsappLink(waUrl);
    setConfirmedOrder(created);

    if (viaWhatsApp) {
      showToast(`Order ${created.orderNumber} prepared for WhatsApp.`);
      const win = window.open(waUrl, '_blank', 'noopener,noreferrer');
      if (!win) {
        // Fallback button is visible on the confirmation receipt
      }
    } else {
      showToast(`Order ${created.orderNumber} confirmed.`);
    }
  };

  if (confirmedOrder) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
        <div className="bg-white border border-[#E6DEC8] p-8 sm:p-10 space-y-6">
          <div className="flex items-start gap-4 pb-6 border-b border-[#E6DEC8]">
            <div className="w-12 h-12 bg-[#1B5E3A]/10 text-[#1B5E3A] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-[#8F6828]">
                Order Confirmation
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#141413] mt-1">
                Order #{confirmedOrder.orderNumber} Confirmed
              </h1>
              <p className="text-sm text-[#635E56] mt-1">
                Preparing dispatch for {confirmedOrder.customerName} in {confirmedOrder.city}.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-[#FAF7F2] border border-[#E6DEC8] p-5">
            <div>
              <p className="text-xs uppercase tracking-wider text-[#635E56]">Delivery To</p>
              <p className="font-medium text-[#141413] mt-1">{confirmedOrder.customerName}</p>
              <p className="text-[#635E56] text-xs mt-0.5">{confirmedOrder.address}</p>
              <p className="text-[#635E56] text-xs">{confirmedOrder.city} · {confirmedOrder.phone}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-[#635E56]">Payment &amp; Status</p>
              <p className="font-medium text-[#141413] mt-1">{confirmedOrder.paymentMethod}</p>
              <p className="text-xs text-[#635E56] mt-0.5">
                Method: {confirmedOrder.orderedVia} · Status: {confirmedOrder.status}
              </p>
              <p className="font-mono text-sm font-semibold text-[#141413] mt-1 tabular-nums">
                Total: {formatPKR(confirmedOrder.total)}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#635E56]">
              Ordered Items
            </h2>
            <ul className="divide-y divide-[#F2ECE1] border border-[#E6DEC8]">
              {confirmedOrder.items.map((item, i) => (
                <li key={`${item.productId}-${i}`} className="p-3.5 flex items-center justify-between gap-4 text-sm">
                  <div>
                    <p className="font-medium text-[#141413]">{item.name}</p>
                    <p className="text-xs text-[#635E56]">
                      Size {item.size} · {item.color} · Qty {item.quantity}
                    </p>
                  </div>
                  <span className="font-mono text-sm tabular-nums text-[#141413]">
                    {formatPKR(item.unitPrice * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {whatsappLink && (
            <div className="bg-[#1B5E3A]/5 border border-[#1B5E3A]/25 p-5 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#1B5E3A]">
                WhatsApp Order Dispatch Message
              </p>
              <pre className="text-xs text-[#141413] whitespace-pre-wrap font-sans bg-white border border-[#E6DEC8] p-3.5 max-h-44 overflow-y-auto">
                {whatsappPreviewMessage}
              </pre>
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#1B5E3A] hover:bg-[#14472B] text-white text-xs font-medium uppercase tracking-[0.14em] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Send Order on WhatsApp</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}

          <div className="pt-2 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('shop', { category: 'All' })}
              className="px-6 py-3 bg-[#141413] text-[#FAF7F2] text-xs font-medium uppercase tracking-[0.14em]"
            >
              Continue Shopping
            </button>
            <button
              type="button"
              onClick={() => navigate('admin')}
              className="px-6 py-3 border border-[#E6DEC8] hover:border-[#141413] text-[#141413] text-xs font-medium uppercase tracking-[0.14em]"
            >
              View in Admin Dashboard
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="pb-8 border-b border-[#E6DEC8]">
        <p className="text-xs uppercase tracking-[0.18em] text-[#8F6828]">Nationwide Dispatch</p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#141413] mt-1">
          Checkout &amp; WhatsApp Order
        </h1>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Customer & Delivery Form */}
        <div className="lg:col-span-7 bg-white border border-[#E6DEC8] p-6 sm:p-8 space-y-6">
          <h2 className="font-serif text-2xl font-semibold text-[#141413] pb-4 border-b border-[#F2ECE1]">
            Recipient &amp; Delivery Details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium uppercase tracking-wider text-[#141413] mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Ayesha Siddiqui"
                className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#E6DEC8] text-sm focus:outline-none focus:border-[#A67C37]"
              />
              {errors.fullName && <p className="text-xs text-[#8B2635] mt-1">{errors.fullName}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#141413] mb-1.5">
                Phone Number *
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0300-1234567"
                className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#E6DEC8] text-sm focus:outline-none focus:border-[#A67C37]"
              />
              {errors.phone && <p className="text-xs text-[#8B2635] mt-1">{errors.phone}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#141413] mb-1.5">
                WhatsApp Number *
              </label>
              <input
                type="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="0300-1234567"
                className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#E6DEC8] text-sm focus:outline-none focus:border-[#A67C37]"
              />
              {errors.whatsapp && <p className="text-xs text-[#8B2635] mt-1">{errors.whatsapp}</p>}
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium uppercase tracking-wider text-[#141413] mb-1.5">
                City *
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <select
                  value={PAKISTANI_CITIES.includes(city) ? city : 'Other'}
                  onChange={(e) => {
                    if (e.target.value !== 'Other') setCity(e.target.value);
                  }}
                  aria-label="Select Pakistani city"
                  className="sm:w-48 px-3.5 py-2.5 bg-[#FAF7F2] border border-[#E6DEC8] text-sm focus:outline-none focus:border-[#A67C37]"
                >
                  {PAKISTANI_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                  <option value="Other">Other City</option>
                </select>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Enter city name"
                  className="flex-1 px-3.5 py-2.5 bg-[#FAF7F2] border border-[#E6DEC8] text-sm focus:outline-none focus:border-[#A67C37]"
                />
              </div>
              {errors.city && <p className="text-xs text-[#8B2635] mt-1">{errors.city}</p>}
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium uppercase tracking-wider text-[#141413] mb-1.5">
                Complete Delivery Address *
              </label>
              <textarea
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House / Street / Block / Sector / Landmark"
                className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#E6DEC8] text-sm focus:outline-none focus:border-[#A67C37]"
              />
              {errors.address && <p className="text-xs text-[#8B2635] mt-1">{errors.address}</p>}
            </div>
          </div>

          {/* Express product configuration when bag is empty */}
          {cart.length === 0 && selectedExpressProduct && (
            <div className="pt-4 border-t border-[#F2ECE1] space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-xl font-semibold text-[#141413]">
                  Select Footwear to Order
                </h3>
                <span className="text-xs text-[#635E56]">Express Single-Item Checkout</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium uppercase tracking-wider text-[#141413] mb-1.5">
                    Product Name
                  </label>
                  <select
                    value={selectedExpressProduct.id}
                    onChange={(e) => {
                      const prod = products.find((p) => p.id === e.target.value);
                      setExpressProductId(e.target.value);
                      if (prod) {
                        setExpressSize(prod.sizes[0] || 'M');
                        setExpressColor(prod.colors[0]?.name || 'Signature');
                      }
                    }}
                    className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#E6DEC8] text-sm focus:outline-none focus:border-[#A67C37]"
                  >
                    {products
                      .filter((p) => p.stock > 0)
                      .map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} — {formatPKR(p.salePrice ?? p.price)}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-[#141413] mb-1.5">
                    Size
                  </label>
                  <select
                    value={expressSize}
                    onChange={(e) => setExpressSize(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#E6DEC8] text-sm focus:outline-none focus:border-[#A67C37]"
                  >
                    {selectedExpressProduct.sizes.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-[#141413] mb-1.5">
                    Color
                  </label>
                  <select
                    value={expressColor}
                    onChange={(e) => setExpressColor(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#E6DEC8] text-sm focus:outline-none focus:border-[#A67C37]"
                  >
                    {selectedExpressProduct.colors.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-[#141413] mb-1.5">
                    Quantity
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={Math.max(selectedExpressProduct.stock, 1)}
                    value={expressQty}
                    onChange={(e) =>
                      setExpressQty(
                        Math.max(1, Math.min(selectedExpressProduct.stock, Number(e.target.value) || 1))
                      )
                    }
                    className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#E6DEC8] text-sm font-mono tabular-nums focus:outline-none focus:border-[#A67C37]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Payment Methods */}
          <div className="pt-4 border-t border-[#F2ECE1] space-y-3">
            <h3 className="font-serif text-xl font-semibold text-[#141413]">Payment Method</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PAYMENT_OPTIONS.map((opt) => {
                const selected = paymentMethod === opt.method;
                return (
                  <button
                    key={opt.method}
                    type="button"
                    onClick={() => setPaymentMethod(opt.method)}
                    className={`p-3.5 text-left border transition-colors ${
                      selected
                        ? 'border-[#141413] bg-[#FAF7F2]'
                        : 'border-[#E6DEC8] bg-white hover:border-[#141413]'
                    }`}
                  >
                    <p className="text-sm font-semibold text-[#141413]">{opt.method}</p>
                    <p className="text-xs text-[#635E56] mt-0.5">{opt.note}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-[#141413] mb-1.5">
              Tailoring or Delivery Notes (Optional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Preferred delivery timing or sleeve length note"
              className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#E6DEC8] text-sm focus:outline-none focus:border-[#A67C37]"
            />
          </div>
        </div>

        {/* Right: Order Summary & Actions */}
        <aside className="lg:col-span-5 bg-white border border-[#E6DEC8] p-6 sm:p-8 space-y-6 lg:sticky lg:top-24">
          <div className="flex items-center justify-between pb-4 border-b border-[#F2ECE1]">
            <h2 className="font-serif text-2xl font-semibold text-[#141413]">Order Summary</h2>
            <ShoppingBag className="w-5 h-5 text-[#A67C37]" />
          </div>

          <ul className="divide-y divide-[#F2ECE1]">
            {checkoutItems.map((item, idx) => (
              <li key={`${item.productId}-${idx}`} className="py-3.5 flex gap-3.5">
                <div className="w-16 h-20 bg-[#F2ECE1] border border-[#E6DEC8] shrink-0 overflow-hidden">
                  <ProductImage src={item.image} alt={item.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-serif text-base font-medium text-[#141413] truncate">
                    {item.name}
                  </h4>
                  <p className="text-xs text-[#635E56] mt-0.5">
                    Size {item.size} · {item.color} · Qty {item.quantity}
                  </p>
                  <p className="font-mono text-xs font-medium text-[#141413] mt-1.5 tabular-nums">
                    {formatPKR(item.unitPrice * item.quantity)}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <div className="space-y-2 pt-4 border-t border-[#E6DEC8] text-sm">
            <div className="flex justify-between text-[#635E56]">
              <span>Subtotal</span>
              <span className="font-mono tabular-nums text-[#141413]">{formatPKR(subtotal)}</span>
            </div>
            <div className="flex justify-between text-[#635E56]">
              <span>Delivery Charges</span>
              <span className="font-mono tabular-nums text-[#141413]">
                {shippingFee === 0 ? 'Complimentary' : formatPKR(shippingFee)}
              </span>
            </div>
            <div className="flex justify-between text-base font-semibold text-[#141413] pt-2 border-t border-[#F2ECE1]">
              <span>Total Payable</span>
              <span className="font-mono tabular-nums">{formatPKR(total)}</span>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <button
              type="button"
              onClick={() => submitOrder(true)}
              className="w-full py-3.5 px-6 bg-[#1B5E3A] hover:bg-[#14472B] text-white text-xs font-semibold uppercase tracking-[0.14em] flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Place Order on WhatsApp</span>
            </button>

            <button
              type="button"
              onClick={() => submitOrder(false)}
              className="w-full py-3.5 px-6 bg-[#141413] hover:bg-[#2B2926] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.14em] transition-colors"
            >
              Confirm Order ({paymentMethod})
            </button>
          </div>

          <p className="text-xs text-[#635E56] flex items-center gap-2 pt-2">
            <ShieldCheck className="w-4 h-4 text-[#A67C37] shrink-0" />
            <span>
              Orders placed via WhatsApp or standard checkout are logged directly to your atelier
              order queue.
            </span>
          </p>
        </aside>
      </div>
    </main>
  );
}
