import React from 'react';
import { useShop } from '../context/ShopContext';

export default function Footer() {
  const { setCurrentView, setActiveCategory, showToast, storeSettings } = useShop();

  const supportPhone = storeSettings.support_phone || '+91 96035 63863';
  const supportEmail = storeSettings.support_email || 'bhargavishetty2406@gmail.com';
  const storeAddress =
    storeSettings.store_address ||
    'Shathavahana Nagar, Road No. 4, Plot No. 76, H.No. 3-2-103, LB Nagar, Hyderabad, Telangana – 500074';
  const whatsappDigits = supportPhone.replace(/\D/g, '').slice(-10) || '9603563863';

  return (
    <footer className="bg-white text-stone-charcoal pt-12 sm:pt-16 pb-24 md:pb-12 border-t border-warm-cream">
      <div className="max-w-7xl mx-auto px-6 sm:px-10">
        {/* Elevated Centered Brand Hero (White Background + Transparent Logo) */}
        <div className="flex flex-col items-center text-center pb-10 sm:pb-14">
          {/* Wide, unboxed transparent SMOL logo — blends directly onto white */}
          <div
            onClick={() => setCurrentView('home')}
            className="cursor-pointer select-none transition-opacity hover:opacity-90"
          >
            <img
              src={storeSettings.footer_logo || '/assets/smol-logo-main.png'}
              alt={storeSettings.store_name || 'SMOL — Things That Stay'}
              className="w-[240px] sm:w-[360px] md:w-[440px] h-auto object-contain block mx-auto"
              loading="lazy"
            />
          </div>
        </div>

        {/* Thin Horizontal Divider */}
        <div className="border-t border-warm-cream pt-8 sm:pt-10 pb-8 sm:pb-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Left 7 Cols: SHOP / COMPANY & HELP / FOLLOW */}
            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8 sm:gap-10">
              {/* SHOP */}
              <div>
                <h4 className="text-[10px] font-semibold tracking-[0.22em] text-rustic uppercase mb-3.5">
                  Shop
                </h4>
                <ul className="space-y-2 text-xs text-stone-charcoal/85">
                  <li>
                    <button
                      onClick={() => setActiveCategory('necklaces')}
                      className="hover:text-burgundy transition"
                    >
                      Chains &amp; Necklaces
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
                      onClick={() => setActiveCategory('rings')}
                      className="hover:text-burgundy transition"
                    >
                      Rings
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => setActiveCategory('bracelets')}
                      className="hover:text-burgundy transition"
                    >
                      Bracelets &amp; Hand Chains
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => setActiveCategory('bangles')}
                      className="hover:text-burgundy transition"
                    >
                      Hand Cuffs &amp; Bangles
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => setActiveCategory('collections')}
                      className="hover:text-burgundy transition"
                    >
                      Anklets &amp; Hair Chains
                    </button>
                  </li>
                </ul>
              </div>

              {/* COMPANY & HELP */}
              <div>
                <h4 className="text-[10px] font-semibold tracking-[0.22em] text-rustic uppercase mb-3.5">
                  Company &amp; Help
                </h4>
                <ul className="space-y-2 text-xs text-stone-charcoal/85">
                  <li>
                    <button
                      onClick={() => {
                        setCurrentView('about');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="hover:text-burgundy font-medium transition text-left"
                    >
                      About Us
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => showToast('Anti-tarnish jewellery — keep away from harsh perfumes')}
                      className="hover:text-burgundy transition text-left"
                    >
                      Jewellery Care
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => showToast('Free shipping above ₹1,000 • 7-day easy returns')}
                      className="hover:text-burgundy transition text-left"
                    >
                      Shipping &amp; Returns
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => showToast('Anti-tarnish quality finish for everyday wear')}
                      className="hover:text-burgundy transition text-left"
                    >
                      Anti-Tarnish Promise
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => setCurrentView('terms')}
                      className="hover:text-burgundy transition text-left"
                    >
                      Terms &amp; Conditions
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => setCurrentView('privacy')}
                      className="hover:text-burgundy transition text-left"
                    >
                      Privacy Policy
                    </button>
                  </li>
                </ul>
              </div>

              {/* FOLLOW */}
              <div>
                <h4 className="text-[10px] font-semibold tracking-[0.22em] text-rustic uppercase mb-3.5">
                  Connect
                </h4>
                <ul className="space-y-2 text-xs text-stone-charcoal/85">
                  <li>
                    <a
                      href={`https://wa.me/91${whatsappDigits}`}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-burgundy transition"
                    >
                      WhatsApp
                    </a>
                  </li>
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

            {/* Right 5 Cols: Official Business & Contact Info + Editorial Quote */}
            <div className="lg:col-span-5 lg:text-right space-y-4">
              <p className="font-serif italic text-xl sm:text-2xl font-normal text-stone-charcoal leading-snug max-w-sm lg:ml-auto">
                {storeSettings.footer_quote || 'Minimal pieces, made to be lived in.'}
              </p>

              <div className="text-xs text-stone-charcoal/80 space-y-1.5 pt-1">
                <p className="font-semibold text-stone-charcoal">
                  SMOL — Bhargavi Bejagam
                </p>
                <p>
                  Phone / WhatsApp:{' '}
                  <a href={`tel:+91${whatsappDigits}`} className="text-burgundy font-medium hover:underline">
                    {supportPhone}
                  </a>
                </p>
                <p>
                  Email:{' '}
                  <a
                    href={`mailto:${supportEmail}`}
                    className="text-burgundy font-medium hover:underline"
                  >
                    {supportEmail}
                  </a>
                </p>
                <p className="text-[11px] text-rustic leading-relaxed max-w-sm lg:ml-auto">
                  {storeAddress}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="pt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] text-rustic">
          <p>{storeSettings.footer_copyright || '© 2026 SMOL'}</p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setCurrentView('terms')}
              className="hover:text-burgundy transition"
            >
              Terms &amp; Conditions
            </button>
            <span aria-hidden="true" className="text-warm-cream">•</span>
            <button
              type="button"
              onClick={() => setCurrentView('privacy')}
              className="hover:text-burgundy transition"
            >
              Privacy Policy
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
