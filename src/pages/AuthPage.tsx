import React, { useState } from 'react';
import { LogOut, Shield, User } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPKR } from '../lib/storage';

export function AuthPage() {
  const {
    auth,
    orders,
    signInCustomer,
    signUpCustomer,
    signInAdminDemo,
    logout,
    navigate,
    showToast,
  } = useStore();

  const [customerMode, setCustomerMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Lahore');
  const [address, setAddress] = useState('');

  const [adminEmail, setAdminEmail] = useState('admin@strideandsole.pk');

  const handleCustomerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    if (customerMode === 'signup') {
      if (!name.trim()) {
        showToast('Please enter your full name.', 'error');
        return;
      }
      signUpCustomer({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || '0300-0000000',
        whatsapp: phone.trim() || '0300-0000000',
        city: city.trim() || 'Lahore',
        address: address.trim() || 'Pakistan',
      });
    } else {
      signInCustomer(email.trim(), name.trim() || undefined);
    }
  };

  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminEmail.trim()) return;
    signInAdminDemo(adminEmail.trim());
  };

  const customerOrders = auth.customer
    ? orders.filter(
        (o) =>
          o.customerName.toLowerCase() === auth.customer!.name.toLowerCase() ||
          (auth.customer!.phone && o.phone === auth.customer!.phone)
      )
    : [];

  return (
    <main className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="pb-8 border-b border-[#E6DEC8]">
        <p className="text-xs uppercase tracking-[0.18em] text-[#8F6828]">Client &amp; Studio</p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#141413] mt-1">
          Account &amp; Atelier Access
        </h1>
      </div>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Customer Auth / Profile Panel */}
        <section className="lg:col-span-7 bg-white border border-[#E6DEC8] p-6 sm:p-8">
          {auth.customer ? (
            <div className="space-y-6">
              <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#F2ECE1]">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 bg-[#F2ECE1] flex items-center justify-center text-[#141413]">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-serif text-2xl font-semibold text-[#141413]">
                      {auth.customer.name}
                    </h2>
                    <p className="text-xs text-[#635E56]">
                      {auth.customer.email} · {auth.customer.city}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex items-center gap-2 px-4 py-2 border border-[#E6DEC8] hover:border-[#141413] text-xs font-medium text-[#141413]"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#635E56] mb-3">
                  Your Recent Orders
                </h3>
                {customerOrders.length === 0 ? (
                  <p className="text-sm text-[#635E56] bg-[#FAF7F2] border border-[#E6DEC8] p-4">
                    No orders found for this profile yet.
                  </p>
                ) : (
                  <ul className="divide-y divide-[#F2ECE1] border border-[#E6DEC8]">
                    {customerOrders.map((ord) => (
                      <li
                        key={ord.id}
                        className="p-4 flex items-center justify-between gap-4 text-sm"
                      >
                        <div>
                          <p className="font-mono font-medium text-[#141413]">
                            #{ord.orderNumber} · {ord.status}
                          </p>
                          <p className="text-xs text-[#635E56] mt-0.5">
                            {ord.items.length} item(s) · {ord.paymentMethod}
                          </p>
                        </div>
                        <span className="font-mono font-medium tabular-nums text-[#141413]">
                          {formatPKR(ord.total)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center gap-2 border-b border-[#E6DEC8] pb-4">
                <button
                  type="button"
                  onClick={() => setCustomerMode('signin')}
                  className={`px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] transition-colors ${
                    customerMode === 'signin'
                      ? 'bg-[#141413] text-[#FAF7F2]'
                      : 'text-[#635E56] hover:text-[#141413]'
                  }`}
                >
                  Customer Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setCustomerMode('signup')}
                  className={`px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] transition-colors ${
                    customerMode === 'signup'
                      ? 'bg-[#141413] text-[#FAF7F2]'
                      : 'text-[#635E56] hover:text-[#141413]'
                  }`}
                >
                  Create Account
                </button>
              </div>

              <form onSubmit={handleCustomerSubmit} className="space-y-4">
                {customerMode === 'signup' && (
                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-[#141413] mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ayesha Siddiqui"
                      className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#E6DEC8] text-sm focus:outline-none focus:border-[#A67C37]"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-[#141413] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ayesha@example.pk"
                    className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#E6DEC8] text-sm focus:outline-none focus:border-[#A67C37]"
                  />
                </div>

                {customerMode === 'signup' && (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium uppercase tracking-wider text-[#141413] mb-1.5">
                          Phone / WhatsApp
                        </label>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="0300-1234567"
                          className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#E6DEC8] text-sm focus:outline-none focus:border-[#A67C37]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium uppercase tracking-wider text-[#141413] mb-1.5">
                          City
                        </label>
                        <input
                          type="text"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="Lahore"
                          className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#E6DEC8] text-sm focus:outline-none focus:border-[#A67C37]"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium uppercase tracking-wider text-[#141413] mb-1.5">
                        Address
                      </label>
                      <input
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Gulberg III, Lahore"
                        className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#E6DEC8] text-sm focus:outline-none focus:border-[#A67C37]"
                      />
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  className="w-full py-3.5 bg-[#141413] hover:bg-[#2B2926] text-[#FAF7F2] text-xs font-medium uppercase tracking-[0.14em] transition-colors"
                >
                  {customerMode === 'signin' ? 'Sign In (Demo Profile)' : 'Create Client Profile'}
                </button>
              </form>
            </div>
          )}
        </section>

        {/* Right: Simulated Demo Admin Login */}
        <section className="lg:col-span-5 bg-[#141413] text-[#FAF7F2] p-6 sm:p-8 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#E3C58D]">
              <Shield className="w-4 h-4" />
              <span>Demo Mode Studio</span>
            </div>
            <h2 className="font-serif text-3xl font-semibold">Atelier Admin Login</h2>
            <p className="text-xs text-[#B8B2A6] leading-relaxed">
              Manage Stride &amp; Sole shoe products, categories, orders, inventory, analytics,
              and Footwear Assistant settings. Simulated demo authentication—no admin passwords are
              stored in localStorage.
            </p>
          </div>

          {auth.isAdminDemo ? (
            <div className="mt-8 space-y-3">
              <p className="text-xs text-[#E3C58D]">
                Active session: {auth.adminEmail || 'Atelier Manager'}
              </p>
              <button
                type="button"
                onClick={() => navigate('admin')}
                className="w-full py-3.5 bg-[#A67C37] hover:bg-[#8F6828] text-white text-xs font-semibold uppercase tracking-[0.14em] transition-colors"
              >
                Open Admin Dashboard
              </button>
              <button
                type="button"
                onClick={logout}
                className="w-full py-3 border border-[#3A362E] text-xs font-medium uppercase tracking-[0.14em] text-[#B8B2A6] hover:text-white"
              >
                End Demo Session
              </button>
            </div>
          ) : (
            <form onSubmit={handleAdminSubmit} className="mt-8 space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#B8B2A6] mb-1.5">
                  Staff Email (Demo)
                </label>
                <input
                  type="email"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#1F1E1B] border border-[#3A362E] text-sm text-[#FAF7F2] focus:outline-none focus:border-[#C69C53]"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3.5 bg-[#A67C37] hover:bg-[#8F6828] text-white text-xs font-semibold uppercase tracking-[0.14em] transition-colors"
              >
                Enter Admin Studio (Demo)
              </button>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}
