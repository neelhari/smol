import React from 'react';
import { Home, LayoutGrid, Heart, User } from 'lucide-react';
import { useShop } from '../context/ShopContext';

export default function MobileBottomNav() {
  const { currentView, setCurrentView, wishlist } = useShop();

  const navItems = [
    {
      id: 'home',
      label: 'Home',
      icon: Home,
      isActive: currentView === 'home',
    },
    {
      id: 'category',
      label: 'Categories',
      icon: LayoutGrid,
      isActive: currentView === 'category',
    },
    {
      id: 'wishlist',
      label: 'Wishlist',
      icon: Heart,
      isActive: currentView === 'wishlist',
      badge: wishlist.length > 0 ? wishlist.length : null,
    },
    {
      id: 'account',
      label: 'Account',
      icon: User,
      isActive: currentView === 'account',
    },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-t border-warm-cream/80 px-4 py-2 shadow-nav">
      <div className="flex items-center justify-around max-w-md mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id)}
              className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all relative ${
                item.isActive
                  ? 'text-burgundy font-semibold scale-105'
                  : 'text-stone-charcoal/70 hover:text-burgundy'
              }`}
            >
              <div className="relative">
                <Icon
                  className={`w-5 h-5 ${item.isActive ? 'stroke-[2.2]' : 'stroke-[1.6]'}`}
                />
                {item.badge && (
                  <span className="absolute -top-1 -right-2 bg-burgundy text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center ring-2 ring-white">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] mt-1 tracking-tight">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
