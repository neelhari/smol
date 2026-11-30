import React from 'react';
import { ShieldCheck, Sparkles, Heart } from 'lucide-react';
import SmolLogo from './SmolLogo';
import { useShop } from '../context/ShopContext';

export default function Footer() {
  const { setCurrentView, setActiveCategory, triggerSplash } = useShop();

  return (
    <footer className="bg-stone-charcoal text-white pt-12 pb-24 md:pb-12 border-t border-rustic/40">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Brand Col */}
          <div className="space-y-3">
            <div className="bg-white/95 p-3 rounded-2xl inline-block">
              <SmolLogo className="h-9" />
            </div>
            <p className="text-xs text-soft-cream/80 leading-relaxed">
              Everyday Gold, Made to Stay. Handcrafted fine jewellery designed for timeless elegance and everyday moments.
            </p>
            <div className="flex items-center gap-2 text-xs text-golden pt-1">
              <ShieldCheck className="w-4 h-4" />
              <span>100% BIS Hallmarked & Certified Purity</span>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-serif text-sm font-semibold tracking-wider text-golden uppercase mb-3">
              Shop Categories
            </h4>
            <ul className="space-y-2 text-xs text-soft-cream/75">
              <li>
                <button 
                  onClick={() => setActiveCategory('rings')}
                  className="hover:text-white transition"
                >
                  Classic & Solitaire Rings
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setActiveCategory('earrings')}
                  className="hover:text-white transition"
                >
                  Floral & Drop Earrings
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setActiveCategory('necklaces')}
                  className="hover:text-white transition"
                >
                  Minimal Gold Necklaces
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setActiveCategory('bracelets')}
                  className="hover:text-white transition"
                >
                  Twist & Link Bracelets
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setActiveCategory('bangles')}
                  className="hover:text-white transition"
                >
                  Engraved Bangles
                </button>
              </li>
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h4 className="font-serif text-sm font-semibold tracking-wider text-golden uppercase mb-3">
              Customer Experience
            </h4>
            <ul className="space-y-2 text-xs text-soft-cream/75">
              <li>Track Your Order</li>
              <li>7-Day Hassle-Free Returns</li>
              <li>Lifetime Plating Warranty</li>
              <li>Ring Sizing Guide</li>
              <li>FAQs & Jewellery Care</li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="font-serif text-sm font-semibold tracking-wider text-golden uppercase mb-3">
              The SMOL Circle
            </h4>
            <p className="text-xs text-soft-cream/75 mb-3 leading-relaxed">
              Subscribe to receive exclusive access to private vaults, secret sales, and new arrivals.
            </p>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="Enter your email"
                className="bg-white/10 border border-white/20 rounded-full px-3.5 py-2 text-xs text-white placeholder:text-soft-cream/50 outline-none focus:border-golden flex-1"
              />
              <button className="bg-golden text-stone-charcoal font-semibold px-4 py-2 rounded-full text-xs hover:bg-golden-light transition">
                Join
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-soft-cream/60">
          <p>© 2026 SMOL Jewellery Pvt. Ltd. All rights reserved.</p>
          <div className="flex items-center gap-4 flex-wrap">
            <button
              onClick={triggerSplash}
              className="text-butter hover:text-golden hover:underline font-medium flex items-center gap-1"
              title="Watch the brand splash screen intro video"
            >
              <span>▶ Replay Splash Screen</span>
            </button>
            <span>•</span>
            <button
              onClick={() => setCurrentView('admin')}
              className="text-golden hover:underline font-semibold"
            >
              ⚙ Admin Panel
            </button>
            <span>•</span>
            <span>Privacy Policy</span>
            <span>•</span>
            <span>Terms of Service</span>
            <span>•</span>
            <span>BIS Certificate</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
