import React from 'react';
import { Gem, Truck, RotateCcw, Headphones } from 'lucide-react';

export default function TrustBar({ compact = false }) {
  const items = [
    {
      icon: Gem,
      title: 'Certified Purity',
      subtitle: '100% Genuine',
    },
    {
      icon: Truck,
      title: 'Free Shipping',
      subtitle: 'Above ₹1,000',
    },
    {
      icon: RotateCcw,
      title: 'Easy Returns',
      subtitle: '7 Days Hassle-Free',
    },
    {
      icon: Headphones,
      title: 'Customer Support',
      subtitle: 'Quick & Friendly',
    },
  ];

  if (compact) {
    return (
      <div className="grid grid-cols-3 gap-2 py-4 px-3 bg-white/70 rounded-2xl border border-warm-cream/50 my-4 shadow-sm">
        <div className="flex flex-col items-center text-center">
          <Gem className="w-4 h-4 text-burgundy mb-1" strokeWidth={1.5} />
          <span className="text-[10px] font-medium text-stone-charcoal">Certified Purity</span>
        </div>
        <div className="flex flex-col items-center text-center border-x border-warm-cream/60 px-1">
          <RotateCcw className="w-4 h-4 text-burgundy mb-1" strokeWidth={1.5} />
          <span className="text-[10px] font-medium text-stone-charcoal">Easy Returns</span>
          <span className="text-[9px] text-rustic">(7 Days)</span>
        </div>
        <div className="flex flex-col items-center text-center">
          <Truck className="w-4 h-4 text-burgundy mb-1" strokeWidth={1.5} />
          <span className="text-[10px] font-medium text-stone-charcoal">Secure Payment</span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-butter/60 border-y border-warm-cream/60 py-3.5 px-4 my-3">
      <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        {items.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div key={idx} className="flex items-center gap-2.5 sm:gap-3 justify-start sm:justify-center">
              <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center text-burgundy shadow-sm border border-warm-cream/60 shrink-0">
                <Icon className="w-4 h-4 text-burgundy" strokeWidth={1.5} />
              </div>
              <div className="flex flex-col">
                <span className="text-xs sm:text-sm font-semibold text-stone-charcoal tracking-tight">
                  {item.title}
                </span>
                <span className="text-[11px] text-rustic">
                  {item.subtitle}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
