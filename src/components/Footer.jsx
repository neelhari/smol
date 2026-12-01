import React from 'react';
import { useShop } from '../context/ShopContext';

export default function Footer() {
  const { setCurrentView, setActiveCategory, triggerSplash, showToast, storeSettings } = useShop();

  return (
    <footer className="bg-white text-stone-charcoal pt-12 sm:pt-16 pb-24 md:pb-12 border-t border-warm-cream">
      <div className="max-w-7xl mx-auto px-6 sm:px-10">
        {/* Elevated Centered Brand Hero (Matches Image 3, White Background + Burgundy Transparent Logo) */}
        <div className="flex flex-col items-center text-center pb-10 sm:pb-14">
          <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.28em] text-rustic font-medium mb-4 sm:mb-5">
            {storeSettings.footer_est || 'Est. 2026'}
          </span>

          {/* Wide, unboxed transparent SMOL logo — blends directly onto white so it reads as elevated lettering */}
          <div
            onClick={() => setCurrentView('home')}
            className="cursor-pointer select-none transition-opacity hover:opacity-90"
          >
            <img
              src={storeSettings.footer_logo || '/assets/smol-logo-with-tagline-transparent.png'}
              alt={storeSettings.store_name || 'SMOL — Beauty Beyond Trends'}
              className="w-[260px] sm:w-[420px] md:w-[520px] h-auto object-contain block mx-auto"
              loading="lazy"
            />
          </div>
        </div>

        {/* Thin Horizontal Divider */}
        <div className="border-t border-warm-cream pt-8 sm:pt-10 pb-8 sm:pb-10">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-10">
            {/* Left 3 Columns: SHOP / HELP / FOLLOW */}
            <div className="grid grid-cols-3 gap-8 sm:gap-16 md:gap-20">
              {/* SHOP */}
              <div>
                <h4 className="text-[10px] font-semibold tracking-[0.22em] text-rustic uppercase mb-3.5">
                  Shop
                </h4>
                <ul className="space-y-2 text-xs text-stone-charcoal/85">
                  <li>
                    <button
                      onClick={() => setActiveCategory('rings')}
                      className="hover:text-burgundy transition"
                    >
                      Rings
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => setActiveCategory('necklaces')}
                      className="hover:text-burgundy transition"
                    >
                      Necklaces
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => setActiveCategory('earrings')}
                      className="hover:text-burgundy transition"
                    >
                      Earrings
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => setActiveCategory('bracelets')}
                      className="hover:text-burgundy transition"
                    >
                      Bracelets
                    </button>
                  </li>
                </ul>
              </div>

              {/* HELP */}
              <div>
                <h4 className="text-[10px] font-semibold tracking-[0.22em] text-rustic uppercase mb-3.5">
                  Help
                </h4>
                <ul className="space-y-2 text-xs text-stone-charcoal/85">
                  <li>
                    <button
                      onClick={() => showToast('Store with love — keep away from harsh perfumes')}
                      className="hover:text-burgundy transition text-left"
                    >
                      Jewellery care
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => showToast('Free shipping above ₹1,000 • 7-day easy returns')}
                      className="hover:text-burgundy transition text-left"
                    >
                      Shipping &amp; returns
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => showToast('100% BIS Hallmarked & 6-Month Anti-Tarnish Warranty')}
                      className="hover:text-burgundy transition text-left"
                    >
                      Warranty
                    </button>
                  </li>
                </ul>
              </div>

              {/* FOLLOW */}
              <div>
                <h4 className="text-[10px] font-semibold tracking-[0.22em] text-rustic uppercase mb-3.5">
                  Follow
                </h4>
                <ul className="space-y-2 text-xs text-stone-charcoal/85">
                  <li>
                    <button
                      onClick={() => showToast('Follow us @smoljewellery on Instagram')}
                      className="hover:text-burgundy transition"
                    >
                      Instagram
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => showToast('Explore our moodboards on Pinterest')}
                      className="hover:text-burgundy transition"
                    >
                      Pinterest
                    </button>
                  </li>
                </ul>
              </div>
            </div>

            {/* Right Editorial Quote */}
            <div className="md:text-right">
              <p className="font-serif italic text-xl sm:text-2xl font-normal text-stone-charcoal leading-snug max-w-xs md:ml-auto">
                {storeSettings.footer_quote || 'Minimal pieces, made to be lived in.'}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Utility Row */}
        <div className="pt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] text-rustic">
          <p>{storeSettings.footer_copyright || '© 2026 SMOL'}</p>
          <div className="flex items-center gap-4 flex-wrap">
            <button
              onClick={triggerSplash}
              className="text-stone-charcoal/80 hover:text-burgundy hover:underline font-medium transition"
              title="Watch the brand splash screen intro video"
            >
              ▶ Replay Splash Screen
            </button>
            <span>•</span>
            <button
              onClick={() => setCurrentView('admin')}
              className="text-burgundy hover:underline font-semibold"
            >
              ⚙ Admin Panel
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
