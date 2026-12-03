import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  Sparkles,
  Gem,
  Truck,
  RotateCcw,
  Headphones,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useShop } from '../context/ShopContext';
import ProductCard from '../components/ProductCard';
import { renderEditorialTitle } from '../utils/editorialText';

export default function HomeView() {
  const {
    categories,
    products,
    banners,
    storeSettings,
    setActiveCategory,
  } = useShop();

  const [activeSlide, setActiveSlide] = useState(0);
  const [isMuted, setIsMuted] = useState(true);

  // Filter banners dynamically from Database
  const heroBanners = banners.filter((b) => b.type === 'hero' && b.is_active);
  const newArrivalsBanner = banners.find((b) => b.type === 'new_arrivals' && b.is_active);
  const timelessBanner = banners.find((b) => b.type === 'timeless' && b.is_active);
  const spotlightBanners = banners.filter((b) => b.type === 'spotlight' && b.is_active);
  const innerCircleBanner = banners.find((b) => b.type === 'inner_circle' && b.is_active);

  // Auto-slide for top hero banner
  useEffect(() => {
    if (heroBanners.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroBanners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [heroBanners.length]);

  const currentHero = heroBanners[activeSlide] || heroBanners[0];

  // Specific product slices
  const newArrivalsList = products.filter((p) => p.isNew || p.is_new).slice(0, 4);
  const bestsellersList = products.filter((p) => p.isBestseller || p.is_bestseller).slice(0, 4);

  return (
    <div className="space-y-8 sm:space-y-12 bg-[#FFF3DF]">
      {/* 1. TOP HERO BANNER (Full-bleed e-commerce visual banner from Database) */}
      {currentHero && (
        <section className="relative w-full overflow-hidden bg-[#FFF3DF] border-b border-[#C6A199]/45">
          <div className="relative w-full aspect-[4/3] sm:aspect-[16/7] md:aspect-[21/9] max-h-[460px] overflow-hidden select-none">
            <div
              onClick={() => setActiveCategory(currentHero.target_category || 'rings')}
              className="w-full h-full relative cursor-pointer group"
            >
              {/* Banner Visual: High-performance Video or Image */}
              {Boolean(
                (currentHero.video || currentHero.image)?.match(/\.(mp4|webm)($|\?)/i)
              ) ? (
                <div className="w-full h-full relative overflow-hidden bg-[#2B1B1F]">
                  <video
                    key={currentHero.video || currentHero.image}
                    src={currentHero.video || currentHero.image}
                    autoPlay
                    loop
                    muted={isMuted}
                    playsInline
                    className="w-full h-full object-cover object-center scale-[1.10] sm:scale-[1.12] origin-center transition-transform duration-700 group-hover:scale-[1.15]"
                  />
                  {/* Anti-watermark luxury micro-vignette shielding corners */}
                  <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-[#2B1B1F]/45 via-transparent to-[#2B1B1F]/20" />
                  <div className="absolute bottom-0 right-0 w-44 h-24 pointer-events-none bg-gradient-to-tl from-[#2B1B1F]/85 via-[#2B1B1F]/35 to-transparent" />
                  <div className="absolute bottom-0 left-0 w-36 h-20 pointer-events-none bg-gradient-to-tr from-[#2B1B1F]/45 to-transparent" />

                  {/* Sound Toggle & Watermark Cover Control */}
                  <div className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 z-20 pointer-events-auto flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsMuted((prev) => !prev);
                      }}
                      className="flex items-center gap-1.5 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full bg-[#2B1B1F]/85 hover:bg-[#2B1B1F] backdrop-blur-md text-[#FFF3DF] text-[10px] sm:text-xs font-medium border border-[#C6A199]/35 shadow-floating transition-all active:scale-95"
                      title={isMuted ? 'Turn Sound On' : 'Mute Sound'}
                    >
                      {isMuted ? (
                        <VolumeX className="w-3.5 h-3.5 text-[#FFF3DF]/80" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5 text-[#D8B25A] animate-pulse" />
                      )}
                      <span className="hidden sm:inline font-sans">{isMuted ? 'Muted' : 'Sound On'}</span>
                    </button>

                    <div className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#2B1B1F]/75 backdrop-blur-md border border-[#D8B25A]/40 text-[10px] tracking-widest uppercase text-[#FFF3DF]/90 shadow-sm">
                      <Sparkles className="w-3 h-3 text-[#D8B25A]" />
                      <span>18K Reel</span>
                    </div>
                  </div>
                </div>
              ) : (
                <img
                  src={currentHero.image}
                  alt={currentHero.title}
                  className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-102"
                />
              )}

              {/* Gradient Overlay for Text Clarity */}
              <div className="absolute inset-0 bg-gradient-to-r from-[#FFF3DF]/95 via-[#FFF3DF]/55 to-transparent max-w-[70%] sm:max-w-[55%] pointer-events-none" />

              {/* Text and Button Overlay */}
              <div className="absolute inset-0 flex flex-col justify-center px-4 sm:px-10 z-10 max-w-[65%] sm:max-w-[50%]">
                {currentHero.badge && (
                  <span className="inline-flex items-center gap-1 text-[10px] sm:text-xs font-semibold tracking-wider uppercase text-[#861738] bg-[#FFF3DF]/90 border border-[#C6A199]/50 px-2.5 py-0.5 rounded-full w-fit mb-1.5 shadow-2xs">
                    <Sparkles className="w-3 h-3 text-[#D8B25A]" />
                    {currentHero.badge}
                  </span>
                )}

                <h1 className="font-serif text-2xl sm:text-4xl md:text-5xl font-normal text-[#2B1B1F] leading-[1.1] tracking-tight">
                  {currentHero.title}
                </h1>

                {currentHero.subtitle && (
                  <p className="mt-1 sm:mt-2 text-[11px] sm:text-sm text-[#2B1B1F]/75 line-clamp-2">
                    {currentHero.subtitle}
                  </p>
                )}

                <div className="mt-3 sm:mt-5">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveCategory(currentHero.target_category || 'rings');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 sm:px-6 py-2 sm:py-2.5 rounded-full bg-[#861738] hover:bg-[#6e122d] text-[#FFF3DF] text-xs sm:text-sm font-semibold tracking-wide shadow-md transition active:scale-95"
                  >
                    <span>{currentHero.cta || 'Shop Now'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Dots Indicator */}
            {heroBanners.length > 1 && (
              <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 bg-[#2B1B1F]/30 backdrop-blur-xs py-1 px-2.5 rounded-full">
                {heroBanners.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveSlide(idx)}
                    className={`h-1.5 rounded-full transition-all ${
                      activeSlide === idx ? 'w-5 bg-[#861738]' : 'w-1.5 bg-[#FFF3DF]/80'
                    }`}
                    aria-label={`Slide ${idx + 1}`}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 2. UNIQUE LUXURY CATEGORIES SETUP (From Database) */}
      <section className="px-3 sm:px-6 max-w-7xl mx-auto space-y-4">
        <div className="flex items-end justify-between px-1">
          <div>
            <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.22em] font-medium text-[#861738] block mb-1">
              {storeSettings.heading_categories_eyebrow || 'The Collections'}
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl font-normal text-[#2B1B1F] tracking-tight leading-none">
              {renderEditorialTitle(storeSettings.heading_categories_title || 'Curated *Categories*')}
            </h2>
          </div>
          <button
            onClick={() => setActiveCategory('rings')}
            className="text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.18em] text-[#2B1B1F] hover:text-[#861738] border-b border-[#C6A199] hover:border-[#861738] pb-0.5 flex items-center gap-1 transition"
          >
            <span>{storeSettings.heading_categories_cta || 'View All'}</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {/* Unique Architectural Arch-Card Grid */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 sm:gap-4">
          {categories.map((cat) => (
            <div
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className="group cursor-pointer flex flex-col items-center bg-white/85 rounded-2xl p-2 border border-[#C6A199]/45 hover:border-[#861738] shadow-soft hover:shadow-card transition-all"
            >
              {/* Product Visual */}
              <div className="aspect-[4/5] w-full rounded-xl overflow-hidden bg-[#FFF3DF]/60 mb-2 flex items-center justify-center">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-108"
                />
              </div>

              {/* Title & Tag */}
              <h3 className="font-serif text-xs sm:text-sm font-normal text-[#2B1B1F] group-hover:text-[#861738] transition truncate w-full text-center">
                {cat.name}
              </h3>
              <span className="text-[9px] uppercase tracking-[0.15em] text-[#2B1B1F]/60 block">
                {cat.item_count || cat.itemCount || 30} Designs
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 3. PROMOTIONAL BANNER BELOW CATEGORIES (From Database) */}
      {timelessBanner && (
        <section className="px-3 sm:px-6 max-w-7xl mx-auto">
          <div
            onClick={() => setActiveCategory(timelessBanner.target_category || 'collections')}
            className="relative w-full rounded-2xl sm:rounded-3xl overflow-hidden cursor-pointer shadow-card group aspect-[16/6] sm:aspect-[21/6] border border-[#C6A199]/40"
          >
            <img
              src={timelessBanner.image}
              alt={timelessBanner.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-102"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#861738]/92 via-[#861738]/55 to-transparent flex items-center p-4 sm:p-8">
              <div className="max-w-[70%] sm:max-w-[45%] text-[#FFF3DF] space-y-1 sm:space-y-2">
                {timelessBanner.badge && (
                  <span className="text-[9px] sm:text-[11px] font-medium uppercase tracking-[0.22em] text-[#D8B25A] block">
                    {timelessBanner.badge}
                  </span>
                )}
                <h3 className="font-serif text-xl sm:text-3xl font-normal leading-tight tracking-tight">
                  {timelessBanner.title}
                </h3>
                {timelessBanner.subtitle && (
                  <p className="text-[10px] sm:text-xs text-[#FFF3DF]/85 line-clamp-1 sm:line-clamp-2">
                    {timelessBanner.subtitle}
                  </p>
                )}
                <div className="pt-0.5 sm:pt-1">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF3DF] text-[#861738] text-[10px] sm:text-xs font-semibold tracking-wider uppercase shadow-xs">
                    <span>{timelessBanner.cta || 'Explore Edit'}</span>
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 4. NEW ARRIVALS: FULL-CARD BANNER (From Database) */}
      <section className="px-3 sm:px-6 max-w-7xl mx-auto space-y-4">
        <div className="flex items-end justify-between px-1">
          <div>
            <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.22em] font-medium text-[#861738] block mb-1">
              {storeSettings.heading_new_arrivals_eyebrow || 'Just Dropped'}
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl font-normal text-[#2B1B1F] tracking-tight leading-none">
              {renderEditorialTitle(storeSettings.heading_new_arrivals_title || 'New *Arrivals*')}
            </h2>
          </div>
          <button
            onClick={() => setActiveCategory('rings')}
            className="text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.18em] text-[#2B1B1F] hover:text-[#861738] border-b border-[#C6A199] hover:border-[#861738] pb-0.5 flex items-center gap-1 transition"
          >
            <span>{storeSettings.heading_new_arrivals_cta || 'See All'}</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {/* FULL IMAGE FILL BANNER WITH TEXT DISPLAYED OVER IT */}
        {newArrivalsBanner && (
          <div
            onClick={() => setActiveCategory(newArrivalsBanner.target_category || 'rings')}
            className="relative w-full rounded-2xl sm:rounded-3xl overflow-hidden cursor-pointer shadow-card group aspect-[16/7] sm:aspect-[21/7] border border-[#C6A199]/40"
          >
            <img
              src={newArrivalsBanner.image}
              alt={newArrivalsBanner.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-102"
            />

            <div className="absolute inset-0 bg-gradient-to-t sm:bg-gradient-to-r from-[#2B1B1F]/85 via-[#2B1B1F]/45 to-transparent flex items-end sm:items-center p-4 sm:p-8">
              <div className="max-w-[85%] sm:max-w-[50%] text-[#FFF3DF] space-y-1 sm:space-y-2">
                {newArrivalsBanner.badge && (
                  <span className="text-[9px] sm:text-[11px] font-medium tracking-[0.22em] uppercase text-[#D8B25A] flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-[#D8B25A]" /> {newArrivalsBanner.badge}
                  </span>
                )}
                <h3 className="font-serif text-2xl sm:text-4xl font-normal leading-tight tracking-tight">
                  {newArrivalsBanner.title}
                </h3>
                {newArrivalsBanner.subtitle && (
                  <p className="text-[11px] sm:text-xs text-[#FFF3DF]/90 line-clamp-1 sm:line-clamp-2">
                    {newArrivalsBanner.subtitle}
                  </p>
                )}
                <div className="pt-1">
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#861738] text-[#FFF3DF] text-[10px] sm:text-xs font-medium tracking-wider uppercase shadow-md">
                    <span>{newArrivalsBanner.cta || 'Explore Now'}</span>
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Below New Arrivals: Clean Product Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-5 pt-1">
          {newArrivalsList.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 5. BESTSELLERS SECTION */}
      <section className="px-3 sm:px-6 max-w-7xl mx-auto space-y-4">
        <div className="flex items-end justify-between px-1">
          <div>
            <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.22em] font-medium text-[#861738] block mb-1">
              {storeSettings.heading_bestsellers_eyebrow || 'The Bestsellers'}
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl font-normal text-[#2B1B1F] tracking-tight leading-none">
              {renderEditorialTitle(storeSettings.heading_bestsellers_title || 'Pieces you’ll *never take off*')}
            </h2>
          </div>
          <button
            onClick={() => setActiveCategory('rings')}
            className="text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.18em] text-[#2B1B1F] hover:text-[#861738] border-b border-[#C6A199] hover:border-[#861738] pb-0.5 flex items-center gap-1 transition"
          >
            <span>{storeSettings.heading_bestsellers_cta || 'Shop All'}</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {/* Bestseller Product Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-5">
          {bestsellersList.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 6. FOUR AD SHOWCASE CARDS (From Database) */}
      {spotlightBanners.length > 0 && (
        <section className="px-3 sm:px-6 max-w-7xl mx-auto space-y-4">
          <div className="px-1">
            <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.22em] font-medium text-[#861738] block mb-1">
              {storeSettings.heading_spotlights_eyebrow || 'Curated Edits'}
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl font-normal text-[#2B1B1F] tracking-tight leading-none">
              {renderEditorialTitle(storeSettings.heading_spotlights_title || 'Featured *Spotlights*')}
            </h2>
          </div>

          {/* 4 Ad Cards: 2 on mobile, side by side */}
          <div className="grid grid-cols-2 gap-3 sm:gap-5">
            {spotlightBanners.map((ad) => (
              <div
                key={ad.id}
                onClick={() => setActiveCategory(ad.target_category || 'rings')}
                className="relative aspect-[4/5] sm:aspect-[16/10] rounded-2xl sm:rounded-3xl overflow-hidden cursor-pointer shadow-card group border border-[#C6A199]/40"
              >
                <img
                  src={ad.image}
                  alt={ad.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />

                {/* Text Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#2B1B1F]/85 via-[#2B1B1F]/30 to-transparent flex flex-col justify-end p-3.5 sm:p-5 text-[#FFF3DF]">
                  {ad.subtitle && (
                    <span className="text-[9px] sm:text-[11px] font-medium text-[#D8B25A] uppercase tracking-[0.2em]">
                      {ad.subtitle}
                    </span>
                  )}
                  <h4 className="font-serif text-base sm:text-2xl font-normal leading-tight mt-0.5">
                    {ad.title}
                  </h4>
                  <div className="mt-2 flex items-center gap-1 text-[10px] sm:text-xs font-medium uppercase tracking-[0.16em] text-[#FFF3DF]/90 group-hover:text-[#D8B25A] transition">
                    <span>{ad.cta || 'Shop Now'}</span>
                    <ArrowRight className="w-3 h-3" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 7. TRUST BAR (Admin-editable from storeSettings) */}
      <section className="px-3 sm:px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-white/85 rounded-2xl p-3 border border-[#C6A199]/50 shadow-soft">
          <div className="flex items-center gap-2 px-2 py-1">
            <Gem className="w-4 h-4 text-[#861738] shrink-0" />
            <div className="leading-tight">
              <span className="text-[11px] font-bold text-[#2B1B1F] block">
                {storeSettings.trust_1_title || 'Certified Purity'}
              </span>
              <span className="text-[9px] text-[#2B1B1F]/65">
                {storeSettings.trust_1_sub || '100% Genuine'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 px-2 py-1 border-l border-[#C6A199]/40">
            <Truck className="w-4 h-4 text-[#861738] shrink-0" />
            <div className="leading-tight">
              <span className="text-[11px] font-bold text-[#2B1B1F] block">
                {storeSettings.trust_2_title || 'Free Shipping'}
              </span>
              <span className="text-[9px] text-[#2B1B1F]/65">
                {storeSettings.trust_2_sub || 'Above ₹1,000'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 px-2 py-1 border-l sm:border-l border-[#C6A199]/40">
            <RotateCcw className="w-4 h-4 text-[#861738] shrink-0" />
            <div className="leading-tight">
              <span className="text-[11px] font-bold text-[#2B1B1F] block">
                {storeSettings.trust_3_title || 'Easy Returns'}
              </span>
              <span className="text-[9px] text-[#2B1B1F]/65">
                {storeSettings.trust_3_sub || '7 Days Hassle-Free'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 px-2 py-1 border-l border-[#C6A199]/40">
            <Headphones className="w-4 h-4 text-[#861738] shrink-0" />
            <div className="leading-tight">
              <span className="text-[11px] font-bold text-[#2B1B1F] block">
                {storeSettings.trust_4_title || 'Customer Care'}
              </span>
              <span className="text-[9px] text-[#2B1B1F]/65">
                {storeSettings.trust_4_sub || 'Quick & Friendly'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 8. HALF-IMAGE, HALF-TEXT SPLIT BANNER (Right before Footer — Admin editable image, text, and Shop Now CTA) */}
      {innerCircleBanner && (
        <section className="w-full grid grid-cols-1 md:grid-cols-2 md:h-[260px] lg:h-[290px] border-t border-[#C6A199]/50 overflow-hidden">
          {/* Left Half: Edge-to-Edge Banner Image */}
          <div className="relative h-[155px] sm:h-[200px] md:h-full bg-[#2B1B1F] overflow-hidden">
            <img
              src={innerCircleBanner.image}
              alt={innerCircleBanner.title}
              className="w-full h-full object-cover object-[center_78%]"
            />
          </div>

          {/* Right Half: Solid Brand Tart Burgundy Panel with Editable Text & Shop Now Button */}
          <div className="bg-[#861738] text-[#FFF3DF] flex items-center px-5 sm:px-10 lg:px-14 py-6 sm:py-8 md:py-0">
            <div className="w-full max-w-md space-y-2.5 sm:space-y-3">
              {innerCircleBanner.badge && (
                <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.24em] font-medium text-[#D8B25A] block">
                  {innerCircleBanner.badge}
                </span>
              )}

              <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-normal text-[#FFF3DF] leading-[1.08] tracking-tight">
                {innerCircleBanner.title}
              </h2>

              {innerCircleBanner.subtitle && (
                <p className="text-[11px] sm:text-xs text-[#FFF3DF]/85 leading-relaxed">
                  {innerCircleBanner.subtitle}
                </p>
              )}

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setActiveCategory(innerCircleBanner.target_category || 'rings')}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#FFF3DF] hover:bg-white text-[#861738] text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] transition active:scale-95 shadow-sm"
                >
                  <span>{innerCircleBanner.cta || 'Shop Now'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
