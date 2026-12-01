import React, { useState } from 'react';
import {
  User,
  Package,
  Heart,
  MapPin,
  CreditCard,
  Gift,
  Headphones,
  Settings,
  LogOut,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { useShop } from '../context/ShopContext';

export default function AccountView() {
  const { user, orders, coupons, setCurrentView, wishlist, showToast } = useShop();
  const [activeSection, setActiveSection] = useState(null); // 'orders' | 'addresses' | null
  const activeCoupons = (coupons || []).filter((c) => c.is_active);

  const menuItems = [
    {
      id: 'orders',
      title: 'My Orders',
      subtitle: 'Track, return or reorder',
      icon: Package,
      action: () => setActiveSection('orders'),
    },
    {
      id: 'wishlist',
      title: 'My Wishlist',
      subtitle: `${wishlist.length} saved items`,
      icon: Heart,
      action: () => setCurrentView('wishlist'),
    },
    {
      id: 'addresses',
      title: 'Addresses',
      subtitle: 'Manage delivery addresses',
      icon: MapPin,
      action: () => setCurrentView('checkout'),
    },
    {
      id: 'payments',
      title: 'Payment Methods',
      subtitle: 'Cards, UPI & more',
      icon: CreditCard,
      action: () => showToast('Payment settings loaded'),
    },
    {
      id: 'offers',
      title: 'Offers & Coupons',
      subtitle: 'View available offers',
      icon: Gift,
      action: () =>
        showToast(
          activeCoupons.length > 0
            ? `Active coupon: ${activeCoupons.map((c) => c.code).join(', ')}`
            : 'No active coupon codes right now'
        ),
    },
    {
      id: 'support',
      title: 'Help & Support',
      subtitle: 'Get assistance',
      icon: Headphones,
      action: () => showToast('Support line: support@smoljewellery.com'),
    },
    {
      id: 'settings',
      title: 'Settings',
      subtitle: 'Notifications, privacy & more',
      icon: Settings,
      action: () => showToast('Settings preferences saved'),
    },
  ];

  return (
    <div className="pb-24 md:pb-16 max-w-xl mx-auto px-4 sm:px-6 pt-3 space-y-5">
      {/* Profile Header Card (Matches Image 2 Screen 5) */}
      <div className="rounded-3xl burgundy-gradient text-white p-5 sm:p-6 shadow-card relative overflow-hidden">
        {/* Subtle decorative circles */}
        <div className="absolute -top-12 -right-12 w-36 h-36 rounded-full bg-white/5 pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-28 h-28 rounded-full bg-golden/10 pointer-events-none" />

        <div className="flex items-center justify-between relative z-10">
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-full bg-white/20 border-2 border-golden/50 flex items-center justify-center overflow-hidden">
              <img
                src={user.avatar}
                alt={user.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-[0.2em] text-soft-cream/75 block">Welcome back</span>
              <h2 className="font-serif text-2xl sm:text-3xl font-normal text-white tracking-tight">
                Hello, <span className="italic">{user.name}</span>
              </h2>
              <p className="text-xs text-golden/90 font-medium">{user.email}</p>
            </div>
          </div>

          <ChevronRight className="w-5 h-5 text-white/50" />
        </div>
      </div>

      {/* Orders Drawer/Card if selected */}
      {activeSection === 'orders' && (
        <div className="bg-white rounded-3xl p-5 border border-warm-cream/80 shadow-soft space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-warm-cream">
            <h3 className="font-serif text-base font-bold text-stone-charcoal">Recent Orders</h3>
            <button
              onClick={() => setActiveSection(null)}
              className="text-xs text-burgundy font-semibold"
            >
              Close
            </button>
          </div>
          {(orders && orders.length > 0 ? orders : user.orders).map((order) => (
            <div
              key={order.id}
              className="p-3 bg-butter/30 rounded-2xl border border-warm-cream flex items-center justify-between text-xs"
            >
              <div>
                <span className="font-bold text-stone-charcoal">{order.id}</span>
                <p className="text-[11px] text-rustic">
                  {order.created_at ? order.created_at.slice(0, 10) : order.date} •{' '}
                  {Array.isArray(order.items) ? order.items.length : order.itemsCount || 1} Items
                </p>
              </div>
              <div className="text-right">
                <span className="font-bold text-stone-charcoal">₹{Number(order.total || 0).toLocaleString('en-IN')}</span>
                <span className="block text-[10px] text-green-700 font-semibold">{order.status}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Menu Options List (Matches Image 2 screen 5) */}
      <div className="bg-white rounded-3xl p-2 border border-warm-cream/80 shadow-soft divide-y divide-warm-cream/50">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={item.action}
              className="w-full flex items-center justify-between p-3.5 sm:p-4 hover:bg-butter/40 rounded-2xl transition text-left group"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-2xl bg-butter/60 border border-warm-cream/60 flex items-center justify-center text-burgundy group-hover:bg-burgundy group-hover:text-white transition">
                  <Icon className="w-5 h-5 transition-colors" strokeWidth={1.7} />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-stone-charcoal group-hover:text-burgundy transition-colors">
                    {item.title}
                  </h4>
                  <p className="text-xs text-rustic">{item.subtitle}</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-rustic group-hover:text-burgundy transition-transform group-hover:translate-x-0.5" />
            </button>
          );
        })}
      </div>

      {/* Logout Action (Matches Image 2 screen 5) */}
      <div className="pt-2">
        <button
          onClick={() => showToast('Logged out of demo account')}
          className="w-full py-3.5 px-6 rounded-2xl border border-warm-cream bg-white hover:bg-butter/40 text-stone-charcoal font-semibold text-xs tracking-wider uppercase flex items-center justify-center gap-2 transition shadow-soft"
        >
          <LogOut className="w-4 h-4 text-rustic" />
          <span>Logout</span>
        </button>
      </div>

      {/* Certified declaration */}
      <div className="text-center pt-2 text-[11px] text-rustic flex items-center justify-center gap-1.5">
        <ShieldCheck className="w-4 h-4 text-golden" />
        <span>SMOL Fine Jewellery Member • Authenticity Assured</span>
      </div>
    </div>
  );
}
