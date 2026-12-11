import React, { useState } from 'react';
import { AlertTriangle, Eye, Plus, Trash2, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatPKR, IMAGES } from '../../lib/storage';
import { CustomerProfile, Order, OrderStatus } from '../../types';

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export function AdminCategoriesSection() {
  const { categories, products, addCategory, deleteCategory } = useStore();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addCategory({
      name: name.trim(),
      description: description.trim() || 'Curated footwear capsule.',
      image: IMAGES.whiteSneakers,
    });
    setName('');
    setDescription('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl font-semibold text-[#141413]">Categories</h2>
        <p className="text-xs text-[#635E56]">Organize collections across storefront filters.</p>
      </div>

      <form onSubmit={handleAdd} className="bg-white border border-neutral-200 p-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New category name"
          required
          className="px-3 py-2 border border-neutral-200 text-xs"
        />
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Short editorial description"
          className="px-3 py-2 border border-neutral-200 text-xs"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#141413] text-[#FAF7F2] text-xs font-medium uppercase tracking-wider"
        >
          <Plus className="w-4 h-4" />
          <span>Add Category</span>
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => {
          const count = products.filter((p) => p.category === cat.name).length;
          return (
            <div
              key={cat.id}
              className="bg-white border border-neutral-200 p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-serif text-xl font-semibold text-[#141413]">{cat.name}</h3>
                  <button
                    type="button"
                    onClick={() => deleteCategory(cat.id)}
                    aria-label={`Delete ${cat.name}`}
                    className="text-[#635E56] hover:text-[#DC2626] p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-[#635E56] mt-1">{cat.description}</p>
              </div>
              <p className="font-mono text-xs text-[#141413] pt-3 border-t border-neutral-100 tabular-nums">
                {count} {count === 1 ? 'Product' : 'Products'}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function AdminOrdersSection() {
  const { orders, updateOrderStatus } = useStore();
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const filtered = orders.filter((o) => statusFilter === 'All' || o.status === statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl font-semibold text-[#141413]">Order Queue</h2>
          <p className="text-xs text-[#635E56]">
            Inspect WhatsApp &amp; standard checkout orders and update dispatch status.
          </p>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 bg-white border border-neutral-200 text-xs font-medium"
        >
          <option value="All">All Statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white border border-neutral-200 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-neutral-200 bg-neutral-50 text-[11px] uppercase tracking-wider text-[#635E56]">
              <th className="py-3 px-4 font-medium">Order</th>
              <th className="py-3 px-4 font-medium">Customer</th>
              <th className="py-3 px-4 font-medium">Date</th>
              <th className="py-3 px-4 font-medium">Payment</th>
              <th className="py-3 px-4 font-medium text-right">Total</th>
              <th className="py-3 px-4 font-medium">Status</th>
              <th className="py-3 px-4 font-medium text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200 text-xs">
            {filtered.map((ord) => (
              <tr key={ord.id} className="hover:bg-neutral-50/70">
                <td className="py-3 px-4 font-mono font-medium text-[#141413] whitespace-nowrap">
                  #{ord.orderNumber}
                </td>
                <td className="py-3 px-4">
                  <p className="font-medium text-[#141413]">{ord.customerName}</p>
                  <p className="text-[#635E56]">{ord.city} · {ord.phone}</p>
                </td>
                <td className="py-3 px-4 text-[#635E56] whitespace-nowrap font-mono tabular-nums">
                  {new Date(ord.createdAt).toLocaleDateString('en-PK')}
                </td>
                <td className="py-3 px-4 whitespace-nowrap text-[#141413]">
                  {ord.paymentMethod}
                </td>
                <td className="py-3 px-4 text-right font-mono font-medium tabular-nums whitespace-nowrap">
                  {formatPKR(ord.total)}
                </td>
                <td className="py-3 px-4">
                  <select
                    value={ord.status}
                    onChange={(e) => updateOrderStatus(ord.id, e.target.value as OrderStatus)}
                    aria-label={`Status for order ${ord.orderNumber}`}
                    className="px-2.5 py-1.5 border border-neutral-200 bg-white text-xs font-medium"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="py-3 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => setSelectedOrder(ord)}
                    aria-label={`View order ${ord.orderNumber}`}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-neutral-200 hover:border-[#141413] text-xs"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141413]/60">
          <div className="bg-white border border-neutral-200 w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
              <h3 className="font-serif text-2xl font-semibold text-[#141413]">
                Order #{selectedOrder.orderNumber}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="p-1 text-[#635E56] hover:text-[#141413]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="text-xs space-y-1 bg-[#FAF7F2] border border-[#E6DEC8] p-4">
              <p className="font-semibold text-[#141413]">{selectedOrder.customerName}</p>
              <p className="text-[#635E56]">Phone: {selectedOrder.phone} · WhatsApp: {selectedOrder.whatsapp}</p>
              <p className="text-[#635E56]">{selectedOrder.address}, {selectedOrder.city}</p>
              <p className="text-[#635E56]">
                Payment: {selectedOrder.paymentMethod} · Channel: {selectedOrder.orderedVia}
              </p>
            </div>
            <ul className="divide-y divide-neutral-200 border border-neutral-200 text-xs">
              {selectedOrder.items.map((item, idx) => (
                <li key={idx} className="p-3 flex justify-between">
                  <div>
                    <p className="font-medium text-[#141413]">{item.name}</p>
                    <p className="text-[#635E56]">
                      Size {item.size} · {item.color} · Qty {item.quantity}
                    </p>
                  </div>
                  <span className="font-mono tabular-nums">
                    {formatPKR(item.unitPrice * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="flex justify-between font-mono text-sm font-semibold pt-2">
              <span>Total</span>
              <span className="tabular-nums">{formatPKR(selectedOrder.total)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminCustomersSection() {
  const { customers, orders } = useStore();
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerProfile | null>(null);

  const getCustomerOrders = (cust: CustomerProfile) =>
    orders.filter(
      (o) =>
        o.customerName.toLowerCase() === cust.name.toLowerCase() ||
        (cust.phone && o.phone.replace(/\D/g, '') === cust.phone.replace(/\D/g, ''))
    );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl font-semibold text-[#141413]">Client Directory</h2>
        <p className="text-xs text-[#635E56]">Customer profiles, contact numbers, and order history.</p>
      </div>

      <div className="bg-white border border-neutral-200 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-neutral-200 bg-neutral-50 text-[11px] uppercase tracking-wider text-[#635E56]">
              <th className="py-3 px-4 font-medium">Client</th>
              <th className="py-3 px-4 font-medium">Contact</th>
              <th className="py-3 px-4 font-medium">City</th>
              <th className="py-3 px-4 font-medium text-right">Orders</th>
              <th className="py-3 px-4 font-medium text-right">Lifetime Spend</th>
              <th className="py-3 px-4 font-medium text-right">History</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200 text-xs">
            {customers.map((cust) => {
              const custOrders = getCustomerOrders(cust);
              const totalSpend = custOrders.reduce((s, o) => s + o.total, 0);
              return (
                <tr key={cust.id} className="hover:bg-neutral-50/70">
                  <td className="py-3 px-4">
                    <p className="font-medium text-[#141413]">{cust.name}</p>
                    <p className="text-[#635E56]">{cust.email}</p>
                  </td>
                  <td className="py-3 px-4 text-[#635E56] whitespace-nowrap">
                    {cust.phone || '—'}
                  </td>
                  <td className="py-3 px-4 text-[#141413] whitespace-nowrap">{cust.city}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">
                    {custOrders.length}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-medium tabular-nums">
                    {formatPKR(totalSpend)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedCustomer(cust)}
                      className="px-2.5 py-1.5 border border-neutral-200 hover:border-[#141413] text-xs"
                    >
                      View Orders
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141413]/60">
          <div className="bg-white border border-neutral-200 w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
              <h3 className="font-serif text-2xl font-semibold text-[#141413]">
                {selectedCustomer.name}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                className="p-1 text-[#635E56]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-[#635E56]">
              {selectedCustomer.address}, {selectedCustomer.city} · WhatsApp: {selectedCustomer.whatsapp}
            </p>
            <div className="divide-y divide-neutral-200 border border-neutral-200 max-h-64 overflow-y-auto">
              {getCustomerOrders(selectedCustomer).length === 0 ? (
                <p className="p-4 text-xs text-[#635E56]">No orders recorded yet.</p>
              ) : (
                getCustomerOrders(selectedCustomer).map((ord) => (
                  <div key={ord.id} className="p-3 flex justify-between text-xs">
                    <div>
                      <p className="font-mono font-medium text-[#141413]">
                        #{ord.orderNumber} · {ord.status}
                      </p>
                      <p className="text-[#635E56]">
                        {new Date(ord.createdAt).toLocaleDateString('en-PK')} · {ord.paymentMethod}
                      </p>
                    </div>
                    <span className="font-mono tabular-nums">{formatPKR(ord.total)}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminInventorySection() {
  const { products, updateStock } = useStore();
  const [filter, setFilter] = useState<'all' | 'low' | 'out'>('all');

  const lowStockCount = products.filter((p) => p.stock > 0 && p.stock <= 5).length;
  const outOfStockCount = products.filter((p) => p.stock === 0).length;

  const filtered = products.filter((p) => {
    if (filter === 'low') return p.stock > 0 && p.stock <= 5;
    if (filter === 'out') return p.stock === 0;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl font-semibold text-[#141413]">Inventory Control</h2>
          <p className="text-xs text-[#635E56]">
            {lowStockCount} low-stock alerts · {outOfStockCount} out-of-stock items
          </p>
        </div>

        <div className="inline-flex border border-neutral-200 bg-white p-1">
          {[
            { id: 'all', label: 'All Stock' },
            { id: 'low', label: `Low Stock (${lowStockCount})` },
            { id: 'out', label: `Out of Stock (${outOfStockCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id as typeof filter)}
              className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                filter === tab.id ? 'bg-[#141413] text-white' : 'text-[#635E56]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {(lowStockCount > 0 || outOfStockCount > 0) && (
        <div className="bg-[#FFFBEB] border border-[#FDE68A] p-4 flex items-center gap-3 text-xs text-[#92400E]">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>
            Inventory alert: {outOfStockCount} shoe(s) are out of stock and {lowStockCount}{' '}
            shoe(s) have 5 or fewer pairs remaining.
          </span>
        </div>
      )}

      <div className="bg-white border border-neutral-200 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-neutral-200 bg-neutral-50 text-[11px] uppercase tracking-wider text-[#635E56]">
              <th className="py-3 px-4 font-medium">Shoe</th>
              <th className="py-3 px-4 font-medium">Category</th>
              <th className="py-3 px-4 font-medium">Status</th>
              <th className="py-3 px-4 font-medium text-right">Adjust Stock</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200 text-xs">
            {filtered.map((prod) => (
              <tr key={prod.id}>
                <td className="py-3 px-4 font-medium text-[#141413]">{prod.name}</td>
                <td className="py-3 px-4 text-[#635E56]">{prod.category}</td>
                <td className="py-3 px-4">
                  <span
                    className={`font-medium ${
                      prod.stock === 0
                        ? 'text-[#DC2626]'
                        : prod.stock <= 5
                        ? 'text-[#D97706]'
                        : 'text-[#16A34A]'
                    }`}
                  >
                    {prod.stock === 0 ? 'Out of Stock' : prod.stock <= 5 ? 'Low Stock' : 'In Stock'}
                  </span>
                </td>
                <td className="py-3 px-4 text-right">
                  <div className="inline-flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      value={prod.stock}
                      onChange={(e) => updateStock(prod.id, Number(e.target.value) || 0)}
                      aria-label={`Stock quantity for ${prod.name}`}
                      className="w-20 px-2.5 py-1.5 border border-neutral-200 text-right font-mono tabular-nums"
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
