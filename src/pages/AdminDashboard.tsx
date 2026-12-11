import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Boxes,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Settings,
  Shield,
  ShoppingCart,
  Users,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPKR } from '../lib/storage';
import { AdminCharts } from '../components/admin/AdminCharts';
import { AdminProductsSection } from '../components/admin/AdminProductsSection';
import {
  AdminCategoriesSection,
  AdminCustomersSection,
  AdminInventorySection,
  AdminOrdersSection,
} from '../components/admin/AdminOperationsSection';
import {
  AdminChatbotSettingsSection,
  AdminWebsiteSettingsSection,
} from '../components/admin/AdminSettingsSection';

type AdminTab =
  | 'dashboard'
  | 'products'
  | 'categories'
  | 'orders'
  | 'customers'
  | 'inventory'
  | 'analytics'
  | 'chatbot'
  | 'settings';

const SIDEBAR_ITEMS: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'categories', label: 'Categories', icon: FolderKanban },
  { id: 'orders', label: 'Orders', icon: ShoppingCart },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'inventory', label: 'Inventory', icon: Boxes },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'chatbot', label: 'Chatbot Settings', icon: MessageSquare },
  { id: 'settings', label: 'Website Settings', icon: Settings },
];

export function AdminDashboard() {
  const {
    products,
    orders,
    customers,
    storeSettings,
    auth,
    signInAdminDemo,
    logout,
    navigate,
  } = useStore();

  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [demoEmailInput, setDemoEmailInput] = useState('admin@strideandsole.pk');

  const stats = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'Cancelled');
    const totalSales = validOrders.reduce((s, o) => s + o.total, 0);
    const pendingOrders = orders.filter((o) => o.status === 'Pending').length;
    const completedOrders = orders.filter((o) => o.status === 'Delivered').length;
    const lowStockProducts = products.filter((p) => p.stock <= 5).length;

    return {
      totalSales,
      totalOrders: orders.length,
      totalProducts: products.length,
      totalCustomers: customers.length,
      pendingOrders,
      completedOrders,
      lowStockProducts,
    };
  }, [orders, products, customers]);

  const monthlyData = useMemo(() => {
    const base = [
      { month: 'Jun', revenue: 145000, orders: 14 },
      { month: 'Jul', revenue: 178000, orders: 17 },
      { month: 'Aug', revenue: 212000, orders: 21 },
      { month: 'Sep', revenue: 249000, orders: 24 },
      { month: 'Oct', revenue: 294000, orders: 28 },
    ];
    const novRevenue = orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((s, o) => s + o.total, 0);
    return [...base, { month: 'Nov', revenue: Math.max(novRevenue, 95000), orders: orders.length }];
  }, [orders]);

  const topSellingProducts = useMemo(
    () => [...products].sort((a, b) => b.salesCount - a.salesCount).slice(0, 5),
    [products]
  );

  const categoryBreakdown = useMemo(() => {
    const map: Record<string, { revenue: number; units: number }> = {};
    for (const p of products) {
      if (!map[p.category]) map[p.category] = { revenue: 0, units: 0 };
      map[p.category].units += p.salesCount;
      map[p.category].revenue += (p.salePrice ?? p.price) * p.salesCount;
    }
    return Object.entries(map).sort((a, b) => b[1].revenue - a[1].revenue);
  }, [products]);

  const paymentBreakdown = useMemo(() => {
    const map: Record<string, number> = {
      'Cash on Delivery': 0,
      'Bank Transfer': 0,
      Easypaisa: 0,
      JazzCash: 0,
    };
    for (const o of orders) {
      map[o.paymentMethod] = (map[o.paymentMethod] || 0) + 1;
    }
    return Object.entries(map);
  }, [orders]);

  if (!auth.isAdminDemo) {
    return (
      <main className="min-h-screen bg-[#F5F3EE] flex items-center justify-center p-4">
        <div className="bg-white border border-neutral-200 w-full max-w-md p-8 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#8F6828]">
              <Shield className="w-4 h-4" />
              <span>Demo Admin Access</span>
            </div>
            <h1 className="font-serif text-3xl font-semibold text-[#141413]">
              {storeSettings.brandName} Studio
            </h1>
            <p className="text-xs text-[#635E56] leading-relaxed">
              Sign in to the simulated Store Admin Dashboard to manage shoe products, orders,
              inventory, analytics, and chatbot settings in localStorage demo mode.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              signInAdminDemo(demoEmailInput.trim() || 'admin@strideandsole.pk');
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider mb-1.5">
                Store Manager Email (Demo)
              </label>
              <input
                type="email"
                required
                value={demoEmailInput}
                onChange={(e) => setDemoEmailInput(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-neutral-200 text-sm focus:outline-none focus:border-[#A67C37]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-[#141413] hover:bg-[#2B2926] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.14em]"
            >
              Enter Admin Dashboard
            </button>
          </form>

          <button
            type="button"
            onClick={() => navigate('home')}
            className="w-full py-2.5 border border-neutral-200 text-xs font-medium text-[#635E56] hover:text-[#141413] inline-flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Storefront</span>
          </button>
        </div>
      </main>
    );
  }

  const activeLabel = SIDEBAR_ITEMS.find((i) => i.id === activeTab)?.label || 'Dashboard';

  return (
    <div className="min-h-screen bg-[#F5F3EE] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 bg-[#141413] text-[#FAF7F2] flex-col justify-between border-r border-[#2A2824]">
        <div>
          <div className="px-6 h-16 border-b border-[#2A2824] flex items-center justify-between">
            <span className="font-serif text-xl font-semibold tracking-tight">
              {storeSettings.brandName}
            </span>
          </div>

          <nav aria-label="Admin navigation" className="p-3 space-y-1">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#A67C37] text-white'
                      : 'text-[#B8B2A6] hover:bg-[#1F1E1B] hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-3 border-t border-[#2A2824] space-y-1">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-medium text-[#B8B2A6] hover:bg-[#1F1E1B] hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>View Storefront</span>
          </button>
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-medium text-[#E06C75] hover:bg-[#1F1E1B] transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#141413]/50"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <aside className="relative z-10 w-64 bg-[#141413] text-[#FAF7F2] h-full flex flex-col justify-between">
            <div>
              <div className="px-5 h-16 border-b border-[#2A2824] flex items-center justify-between">
                <span className="font-serif text-xl font-semibold">{storeSettings.brandName}</span>
                <button
                  type="button"
                  onClick={() => setMobileSidebarOpen(false)}
                  aria-label="Close admin sidebar"
                  className="p-1 text-[#B8B2A6]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="p-3 space-y-1">
                {SIDEBAR_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileSidebarOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-medium ${
                        activeTab === item.id ? 'bg-[#A67C37] text-white' : 'text-[#B8B2A6]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
            <div className="p-3 border-t border-[#2A2824] space-y-1">
              <button
                type="button"
                onClick={() => navigate('home')}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 text-xs text-[#B8B2A6]"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>View Storefront</span>
              </button>
              <button
                type="button"
                onClick={logout}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 text-xs text-[#E06C75]"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Viewport */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-neutral-200 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden p-2 border border-neutral-200 text-[#141413]"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="text-xs text-[#635E56] flex items-center gap-2 truncate">
              <span>Atelier Admin</span>
              <span aria-hidden="true">/</span>
              <span className="font-medium text-[#141413]">{activeLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline text-xs text-[#635E56]">{auth.adminEmail}</span>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="px-3.5 py-2 border border-neutral-200 hover:border-[#141413] text-xs font-medium text-[#141413] whitespace-nowrap"
            >
              Storefront
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-[1400px] w-full mx-auto">
          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              <div>
                <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#141413]">
                  Atelier Overview
                </h1>
                <p className="text-xs text-[#635E56]">
                  Live storefront metrics persisted in demo localStorage.
                </p>
              </div>

              {/* 7 KPI Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-4">
                {[
                  { label: 'Total Sales', value: formatPKR(stats.totalSales) },
                  { label: 'Total Orders', value: String(stats.totalOrders) },
                  { label: 'Total Products', value: String(stats.totalProducts) },
                  { label: 'Customers', value: String(stats.totalCustomers) },
                  { label: 'Pending Orders', value: String(stats.pendingOrders) },
                  { label: 'Completed', value: String(stats.completedOrders) },
                  { label: 'Low Stock', value: String(stats.lowStockProducts) },
                ].map((kpi) => (
                  <div key={kpi.label} className="bg-white border border-neutral-200 p-4">
                    <p className="text-[11px] uppercase tracking-wider text-[#635E56] truncate">
                      {kpi.label}
                    </p>
                    <p className="font-mono text-lg font-semibold text-[#141413] mt-2 tabular-nums truncate">
                      {kpi.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Charts */}
              <AdminCharts monthlyData={monthlyData} />

              {/* Recent Orders & Top-Selling Products */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                <div className="xl:col-span-7 bg-white border border-neutral-200 p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-xl font-semibold text-[#141413]">
                      Recent Orders
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('orders')}
                      className="text-xs font-medium text-[#8F6828] hover:underline"
                    >
                      Manage Orders
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-neutral-200 text-[#635E56]">
                          <th className="py-2 font-medium">Ref</th>
                          <th className="py-2 font-medium">Customer</th>
                          <th className="py-2 font-medium">Status</th>
                          <th className="py-2 font-medium text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100">
                        {orders.slice(0, 5).map((ord) => (
                          <tr key={ord.id}>
                            <td className="py-2.5 font-mono font-medium">#{ord.orderNumber}</td>
                            <td className="py-2.5">
                              {ord.customerName} · {ord.city}
                            </td>
                            <td className="py-2.5">{ord.status}</td>
                            <td className="py-2.5 text-right font-mono tabular-nums">
                              {formatPKR(ord.total)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="xl:col-span-5 bg-white border border-neutral-200 p-6 space-y-4">
                  <h3 className="font-serif text-xl font-semibold text-[#141413]">
                    Top-Selling Footwear
                  </h3>
                  <ul className="divide-y divide-neutral-100 text-xs">
                    {topSellingProducts.map((prod) => (
                      <li key={prod.id} className="py-2.5 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-medium text-[#141413] truncate">{prod.name}</p>
                          <p className="text-[#635E56]">{prod.category}</p>
                        </div>
                        <div className="text-right shrink-0 font-mono tabular-nums">
                          <p className="font-medium text-[#141413]">{prod.salesCount} sold</p>
                          <p className="text-[#635E56]">{formatPKR(prod.salePrice ?? prod.price)}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'products' && <AdminProductsSection />}
          {activeTab === 'categories' && <AdminCategoriesSection />}
          {activeTab === 'orders' && <AdminOrdersSection />}
          {activeTab === 'customers' && <AdminCustomersSection />}
          {activeTab === 'inventory' && <AdminInventorySection />}

          {activeTab === 'analytics' && (
            <div className="space-y-8">
              <div>
                <h2 className="font-serif text-3xl font-semibold text-[#141413]">
                  Sales &amp; Product Analytics
                </h2>
                <p className="text-xs text-[#635E56]">
                  Revenue performance across collections and Pakistani payment methods.
                </p>
              </div>

              <AdminCharts monthlyData={monthlyData} />

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-neutral-200 p-6 space-y-4">
                  <h3 className="font-serif text-xl font-semibold text-[#141413]">
                    Revenue by Collection
                  </h3>
                  <ul className="divide-y divide-neutral-100 text-xs">
                    {categoryBreakdown.map(([cat, data]) => (
                      <li key={cat} className="py-3 flex items-center justify-between">
                        <div>
                          <p className="font-medium text-[#141413]">{cat}</p>
                          <p className="text-[#635E56]">{data.units} pairs sold</p>
                        </div>
                        <span className="font-mono font-medium tabular-nums text-[#141413]">
                          {formatPKR(data.revenue)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-white border border-neutral-200 p-6 space-y-4">
                  <h3 className="font-serif text-xl font-semibold text-[#141413]">
                    Payment Channel Mix
                  </h3>
                  <ul className="divide-y divide-neutral-100 text-xs">
                    {paymentBreakdown.map(([method, count]) => (
                      <li key={method} className="py-3 flex items-center justify-between">
                        <span className="font-medium text-[#141413]">{method}</span>
                        <span className="font-mono tabular-nums text-[#635E56]">
                          {count} {count === 1 ? 'order' : 'orders'}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'chatbot' && <AdminChatbotSettingsSection />}
          {activeTab === 'settings' && <AdminWebsiteSettingsSection />}
        </main>
      </div>
    </div>
  );
}
