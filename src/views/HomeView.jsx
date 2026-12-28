import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowRight,
  Gem,
  Truck,
  RotateCcw,
  Headphones,
  Volume2,
  VolumeX,
  ChevronLeft,
  ChevronRight,
  Star,
  PenLine,
  X,
} from 'lucide-react';
import { useShop } from '../context/ShopContext';
import ProductCard from '../components/ProductCard';
import { renderEditorialTitle } from '../utils/editorialText';

export default function HomeView() {
  const {
    categories,
    products,
    banners,
    reviews,
    user,
    storeSettings,
    setActiveCategory,
    setSelectedProduct,
    setCurrentView,
    submitWebsiteReview,
  } = useShop();

  const [activeSlide, setActiveSlide] = useState(0);
  const [isHeroPaused, setIsHeroPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [storySlide, setStorySlide] = useState(0);
  const [isStoryPaused, setIsStoryPaused] = useState(false);
  const [storyDragOffsetX, setStoryDragOffsetX] = useState(0);
  const [isStorySwiping, setIsStorySwiping] = useState(false);
  const [favoriteIndex, setFavoriteIndex] = useState(0);
  const [isFavoritePaused, setIsFavoritePaused] = useState(false);
  const [isReviewsTouchPaused, setIsReviewsTouchPaused] = useState(false);

  const heroTouchStartRef = useRef(null);
  const heroSwipedRef = useRef(false);
  const storyTouchStartRef = useRef(null);
  const storyMouseStartRef = useRef(null);
  const favoriteTouchStartRef = useRef(null);
  const favoriteSwipedRef = useRef(false);

  // Registered-Customer Review Form State
  const [isReviewFormOpen, setIsReviewFormOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewHoverRating, setReviewHoverRating] = useState(0);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewLocation, setReviewLocation] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError('');
    setReviewSuccess('');
    if (reviewComment.trim().length < 8) {
      setReviewError('Please share at least a sentence about your experience (min 8 characters).');
      return;
    }
    setReviewSubmitting(true);
    const res = await submitWebsiteReview({
      rating: reviewRating,
      title: reviewTitle,
      comment: reviewComment,
      location: reviewLocation,
    });
    setReviewSubmitting(false);
    if (!res.ok) {
      setReviewError(res.error || 'Could not publish review');
      return;
    }
    setReviewRating(5);
    setReviewTitle('');
    setReviewLocation('');
    setReviewComment('');
    setIsReviewFormOpen(false);
    setReviewSuccess(
      res.message || 'Thank you! Your review is now live.'
    );
  };

  // Helper: 2-option banner mode (Image Only vs Image + Editable Text)
  const bannerShowsText = (b, fallback = true) =>
    b && b.show_text !== undefined && b.show_text !== null
      ? Number(b.show_text) === 1
      : fallback;

  // Filter banners dynamically from Database
  const heroBanners = banners.filter((b) => b.type === 'hero' && b.is_active);
  const newArrivalsBanners = banners.filter((b) => b.type === 'new_arrivals' && b.is_active);
  const timelessBanner = banners.find((b) => b.type === 'timeless' && b.is_active);
  const spotlightBanners = banners.filter((b) => b.type === 'spotlight' && b.is_active);
  const allFavoriteBanners = banners.filter((b) => b.type === 'favorite_designs');
  const activeFavoriteBanners = allFavoriteBanners.filter((b) => b.is_active);
  const innerCircleBanner = banners.find((b) => b.type === 'inner_circle' && b.is_active);

  const renderParagraphs = (raw, fallbackParagraphs) => {
    const text = typeof raw === 'string' && raw.trim() ? raw.trim() : null;
    const list = text ? text.split(/\n{2,}|\r?\n(?=\S)/).filter(Boolean) : fallbackParagraphs;
    return list.map((para, i) => <p key={i}>{para}</p>);
  };

  // Auto-slide for top hero banner
  useEffect(() => {
    if (heroBanners.length <= 1 || isHeroPaused) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroBanners.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [heroBanners.length, isHeroPaused]);

  // Auto-advance Story of SMOL swipeable banners every 6s
  useEffect(() => {
    if (isStoryPaused) return;
    const timer = setInterval(() => {
      setStorySlide((prev) => (prev + 1) % 4);
    }, 6000);
    return () => clearInterval(timer);
  }, [isStoryPaused]);

  const totalHero = heroBanners.length;
  const safeActiveSlide = totalHero > 0 ? activeSlide % totalHero : 0;
  const currentHero = heroBanners[safeActiveSlide] || heroBanners[0];

  // Specific product slices & Favorite Designs carousel source
  const newArrivalsList = products.filter((p) => p.isNew || p.is_new).slice(0, 4);
  const bestsellersList = products.filter((p) => p.isBestseller || p.is_bestseller).slice(0, 4);
  const favoriteDesignsList =
    allFavoriteBanners.length > 0
      ? activeFavoriteBanners.map((b) => ({
          id: b.id,
          title: b.title || '',
          subtitle: b.subtitle || '',
          badge: b.badge || 'SMOL',
          image: b.image,
          target_category: b.target_category || 'rings',
          showText: bannerShowsText(b, true),
        }))
      : products.slice(0, 6).map((p) => ({
          id: p.id,
          title: p.name,
          subtitle: p.subtitle || `Handcrafted ${p.category} edit`,
          badge: 'SMOL',
          image: p.images?.[0],
          target_category: `product:${p.id}`,
          showText: true,
        }));

  const safeFavoriteIndex =
    favoriteDesignsList.length > 0 ? favoriteIndex % favoriteDesignsList.length : 0;

  const openFavoriteTarget = (item) => {
    const target = String(item?.target_category || 'rings');
    if (target.startsWith('product:')) {
      const prodId = target.slice(8);
      const matched = products.find((p) => p.id === prodId);
      if (matched) {
        setSelectedProduct(matched);
        return;
      }
      setActiveCategory('rings');
      return;
    }
    setActiveCategory(target || 'rings');
  };

  // Auto-advance Our Favorite Designs carousel every 4 seconds
  useEffect(() => {
    if (favoriteDesignsList.length <= 1 || isFavoritePaused) return;
    const timer = setInterval(() => {
      setFavoriteIndex((prev) => (prev + 1) % favoriteDesignsList.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [favoriteDesignsList.length, isFavoritePaused]);

  const handlePrevFavorite = () => {
    if (favoriteDesignsList.length === 0) return;
    setFavoriteIndex((prev) => (prev - 1 + favoriteDesignsList.length) % favoriteDesignsList.length);
  };

  const handleNextFavorite = () => {
    if (favoriteDesignsList.length === 0) return;
    setFavoriteIndex((prev) => (prev + 1) % favoriteDesignsList.length);
  };

  return (
    <div className="space-y-8 sm:space-y-12 bg-white">
      {/* 1. TOP HERO BANNER — ROUNDED PEEK CAROUSEL WITH TIGHT TOP PADDING & SMOOTH SLIDE TRACK */}
      {currentHero && (() => {
        const prevHero = totalHero > 1 ? heroBanners[(safeActiveSlide - 1 + totalHero) % totalHero] : null;
        const nextHero = totalHero > 1 ? heroBanners[(safeActiveSlide + 1) % totalHero] : null;

        return (
          <section
            className="relative w-full overflow-hidden bg-white !mt-0 pt-2 sm:pt-3 pb-2.5 sm:pb-4 touch-pan-y select-none"
            onMouseEnter={() => setIsHeroPaused(true)}
            onMouseLeave={() => setIsHeroPaused(false)}
            onTouchStart={(e) => {
              setIsHeroPaused(true);
              heroSwipedRef.current = false;
              heroTouchStartRef.current = {
                x: e.touches[0].clientX,
                y: e.touches[0].clientY,
              };
            }}
            onTouchEnd={(e) => {
              const start = heroTouchStartRef.current;
              if (start && totalHero > 1) {
                const dx = e.changedTouches[0].clientX - start.x;
                const dy = e.changedTouches[0].clientY - start.y;
                if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy)) {
                  heroSwipedRef.current = true;
                  setActiveSlide((prev) =>
                    dx < 0 ? (prev + 1) % totalHero : (prev - 1 + totalHero) % totalHero
                  );
                  setTimeout(() => {
                    heroSwipedRef.current = false;
                  }, 250);
                }
              }
              heroTouchStartRef.current = null;
              setIsHeroPaused(false);
            }}
            onTouchCancel={() => {
              heroTouchStartRef.current = null;
              heroSwipedRef.current = false;
              setIsHeroPaused(false);
            }}
          >
            <h1 className="sr-only">
              SMOL — Everyday Anti-Tarnish 316L Stainless Steel &amp; Fine Jewellery
            </h1>

            <div className="relative flex items-stretch justify-center gap-3 sm:gap-4 px-2 sm:px-0">
              {/* Left Peek Slide (Desktop) */}
              {prevHero && (
                <div
                  onClick={() => setActiveSlide((safeActiveSlide - 1 + totalHero) % totalHero)}
                  className="hidden lg:block w-[6%] xl:w-[7%] lg:h-[480px] xl:h-[520px] shrink-0 rounded-r-2xl overflow-hidden cursor-pointer opacity-80 hover:opacity-100 transition bg-[#1D1B1A]"
                >
                  {(prevHero.video || prevHero.image)?.match(/\.(mp4|webm)($|\?)/i) ? (
                    <video
                      src={prevHero.video || prevHero.image}
                      muted
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <img src={prevHero.image} alt={prevHero.title} className="w-full h-full object-cover" />
                  )}
                </div>
              )}

              {/* Center Rounded Hero Card with Smooth Horizontal Sliding Track */}
              <div className="w-full max-w-[95%] sm:max-w-[92%] lg:max-w-[84%] rounded-xl sm:rounded-2xl overflow-hidden shadow-md border border-[#E6E1DA] group bg-[#1D1B1A] relative h-[230px] sm:h-[340px] md:h-[430px] lg:h-[480px] xl:h-[520px]">
                <div
                  className="flex w-full h-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{ transform: `translateX(-${safeActiveSlide * 100}%)` }}
                >
                  {heroBanners.map((slide, idx) => {
                    const slideSrc = slide.video || slide.image;
                    const slideIsVideo = Boolean(slideSrc?.match(/\.(mp4|webm)($|\?)/i));
                    return (
                      <div
                        key={slide.id || idx}
                        onClick={() => {
                          if (heroSwipedRef.current) return;
                          setActiveCategory(slide.target_category || 'rings');
                        }}
                        className="w-full h-full shrink-0 relative cursor-pointer overflow-hidden bg-[#1D1B1A]"
                      >
                        {slideIsVideo ? (
                          <>
                            <video
                              src={slideSrc}
                              autoPlay
                              loop
                              muted={isMuted || idx !== safeActiveSlide}
                              playsInline
                              className="w-full h-full object-cover object-[center_22%] transition-transform duration-700 group-hover:scale-[1.02]"
                            />
                            <div className="absolute bottom-3 right-3 z-20 flex items-center gap-2">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setIsMuted((prev) => !prev);
                                }}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1D1B1A]/80 hover:bg-[#1D1B1A] text-white text-[10px] sm:text-xs font-medium border border-white/20 transition"
                                title={isMuted ? 'Turn Sound On' : 'Mute Sound'}
                              >
                                {isMuted ? (
                                  <VolumeX className="w-3.5 h-3.5" />
                                ) : (
                                  <Volume2 className="w-3.5 h-3.5 text-[#C5A25D]" />
                                )}
                                <span className="hidden sm:inline">{isMuted ? 'Muted' : 'Sound On'}</span>
                              </button>
                            </div>
                          </>
                        ) : (
                          <img
                            src={slideSrc}
                            alt={slide.title || 'SMOL Banner'}
                            className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.02]"
                          />
                        )}

                        {bannerShowsText(slide, false) &&
                          (slide.badge || slide.title || slide.subtitle || slide.cta) && (
                            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex items-end p-5 sm:p-10 pointer-events-none">
                              <div className="max-w-lg text-white space-y-1.5 sm:space-y-2.5">
                                {slide.badge && (
                                  <span className="inline-block text-[9px] sm:text-[10px] uppercase tracking-[0.22em] font-semibold text-[#E5C99C]">
                                    {slide.badge}
                                  </span>
                                )}
                                {slide.title && (
                                  <h2 className="font-serif text-xl sm:text-3xl md:text-4xl font-normal leading-tight drop-shadow-sm">
                                    {slide.title}
                                  </h2>
                                )}
                                {slide.subtitle && (
                                  <p className="text-[11px] sm:text-sm text-white/90 line-clamp-2">
                                    {slide.subtitle}
                                  </p>
                                )}
                                {slide.cta && (
                                  <span className="inline-flex items-center gap-1.5 mt-1 px-4 py-1.5 sm:px-5 sm:py-2 rounded-full bg-white text-[#1D1B1A] text-[10px] sm:text-xs font-semibold uppercase tracking-[0.16em] shadow-sm">
                                    <span>{slide.cta}</span>
                                    <ArrowRight className="w-3 h-3" />
                                  </span>
                                )}
                              </div>
                            </div>
                          )}
                      </div>
                    );
                  })}
                </div>

                {/* Desktop Prev/Next Arrows when multiple banners exist */}
                {totalHero > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveSlide((safeActiveSlide - 1 + totalHero) % totalHero);
                      }}
                      aria-label="Previous banner"
                      className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/85 hover:bg-white text-[#1D1B1A] shadow-md items-center justify-center opacity-0 group-hover:opacity-100 transition"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveSlide((safeActiveSlide + 1) % totalHero);
                      }}
                      aria-label="Next banner"
                      className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/85 hover:bg-white text-[#1D1B1A] shadow-md items-center justify-center opacity-0 group-hover:opacity-100 transition"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>

              {/* Right Peek Slide (Desktop) */}
              {nextHero && (
                <div
                  onClick={() => setActiveSlide((safeActiveSlide + 1) % totalHero)}
                  className="hidden lg:block w-[6%] xl:w-[7%] lg:h-[480px] xl:h-[520px] shrink-0 rounded-l-2xl overflow-hidden cursor-pointer opacity-80 hover:opacity-100 transition bg-[#1D1B1A]"
                >
                  {(nextHero.video || nextHero.image)?.match(/\.(mp4|webm)($|\?)/i) ? (
                    <video
                      src={nextHero.video || nextHero.image}
                      muted
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <img src={nextHero.image} alt={nextHero.title} className="w-full h-full object-cover" />
                  )}
                </div>
              )}
            </div>

            {/* Diamond / Dot Indicators Centered Below Card */}
            {heroBanners.length > 1 && (
              <div className="mt-2.5 sm:mt-3 flex items-center justify-center gap-2.5">
                {heroBanners.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveSlide(idx)}
                    aria-label={`Slide ${idx + 1}`}
                    className={`transition-all rotate-45 ${
                      safeActiveSlide === idx
                        ? 'w-2.5 h-2.5 bg-[#78182E]'
                        : 'w-2 h-2 bg-[#D4CFC8] hover:bg-[#78182E]/50'
                    }`}
                  />
                ))}
              </div>
            )}
          </section>
        );
      })()}

      {/* 2. UNIQUE LUXURY CATEGORIES SETUP (From Database) */}
      <section className={`w-full bg-[#4A0C1D] py-8 sm:py-12 !mt-0 ${timelessBanner ? '!-mb-8 sm:!-mb-12' : ''}`}>
        <div className="px-3 sm:px-6 max-w-7xl mx-auto space-y-5 sm:space-y-7">
          <div className="flex items-end justify-between px-1">
            <div>
              <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.22em] font-medium text-[#D9B69E]/80 block mb-1.5">
                {storeSettings.heading_categories_eyebrow || 'The Collections'}
              </span>
              <h2 className="font-serif text-2xl sm:text-4xl font-normal text-[#F7EDE2] tracking-tight leading-none">
                {renderEditorialTitle(storeSettings.heading_categories_title || 'Curated *Categories*')}
              </h2>
            </div>
            <button
              onClick={() => setActiveCategory('rings')}
              className="text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.18em] text-[#F7EDE2]/90 hover:text-[#E5C99C] border-b border-[#F7EDE2]/50 hover:border-[#E5C99C] pb-0.5 flex items-center gap-1 transition"
            >
              <span>{storeSettings.heading_categories_cta || 'View All'}</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {/* Unique Architectural Oval Capsule Card Grid */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 sm:gap-5">
            {categories.map((cat) => (
              <div
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className="group cursor-pointer rounded-full border border-[#D4AF7A]/55 hover:border-[#E5C99C] p-1.5 sm:p-2 bg-[#4A0C1D] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(0,0,0,0.35)]"
              >
                <div className="w-full h-full rounded-full overflow-hidden flex flex-col bg-[#4A0C1D]">
                  <div className="w-full aspect-[4/4.4] overflow-hidden bg-[#2A0510]">
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-108"
                    />
                  </div>
                  <div className="w-full pt-2 pb-3.5 sm:pt-3 sm:pb-5 px-2 text-center bg-[#4A0C1D]">
                    <h3 className="font-serif text-xs sm:text-base font-normal text-[#F7EDE2] group-hover:text-[#E5C99C] transition truncate">
                      {cat.name}
                    </h3>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. PROMOTIONAL BANNER BELOW CATEGORIES — FULL-BLEED WITH 2 OVERLAPPING CARDS */}
      {timelessBanner && (() => {
        const promoCards = [
          newArrivalsList[0]
            ? {
              title: newArrivalsList[0].name,
              image: newArrivalsList[0].images?.[0],
              onClick: () => setSelectedProduct(newArrivalsList[0]),
            }
            : categories[0]
              ? {
                title: categories[0].name,
                image: categories[0].image,
                onClick: () => setActiveCategory(categories[0].id),
              }
              : null,
          newArrivalsList[1]
            ? {
              title: newArrivalsList[1].name,
              image: newArrivalsList[1].images?.[0],
              onClick: () => setSelectedProduct(newArrivalsList[1]),
            }
            : categories[1]
              ? {
                title: categories[1].name,
                image: categories[1].image,
                onClick: () => setActiveCategory(categories[1].id),
              }
              : null,
        ].filter(Boolean);

        return (
          <section className="w-full pb-2">
            {/* Full-bleed Background Banner (Image Only or Image + Editable Text) */}
            <div
              onClick={() => setActiveCategory(timelessBanner.target_category || 'collections')}
              className="relative w-full h-[185px] sm:h-[250px] md:h-[280px] overflow-hidden cursor-pointer group"
            >
              <img
                src={timelessBanner.image || '/assets/banners/timeless-banner-clean.jpg'}
                alt={timelessBanner.title || 'Collection Banner'}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-102"
              />
              {bannerShowsText(timelessBanner, true) && (
                <>
                  <div className="absolute inset-0 bg-gradient-to-r from-[#4B3626]/52 via-[#4B3626]/20 to-transparent" />

                  {/* Title + Frosted Pill + Subtitle positioned above the 2 overlapping cards */}
                  <div className="absolute inset-0 flex items-start pt-5 sm:pt-9">
                    <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 text-white">
                      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                        {timelessBanner.title && (
                          <h3 className="font-serif text-xl sm:text-3xl font-normal tracking-tight leading-none drop-shadow-sm">
                            {timelessBanner.title}
                          </h3>
                        )}
                        {timelessBanner.badge && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-white/25 backdrop-blur-xs text-white text-[9px] sm:text-xs font-medium border border-white/20">
                            <Gem className="w-3 h-3" />
                            <span>{timelessBanner.badge}</span>
                          </span>
                        )}
                      </div>
                      {timelessBanner.subtitle && (
                        <p className="mt-1.5 text-[10px] sm:text-xs text-white/90 max-w-md line-clamp-2 drop-shadow-xs">
                          {timelessBanner.subtitle}
                        </p>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* 2 Overlapping White-Framed Cards */}
            {promoCards.length > 0 && (
              <div className="max-w-3xl mx-auto px-4 sm:px-6 -mt-14 sm:-mt-24 relative z-10">
                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  {promoCards.map((card, idx) => (
                    <div
                      key={idx}
                      onClick={card.onClick}
                      className="relative aspect-[16/9] rounded-lg sm:rounded-xl overflow-hidden border-[3px] sm:border-4 border-white shadow-lg cursor-pointer group bg-[#FAF9F7]"
                    >
                      <img
                        src={card.image}
                        alt={card.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/75 via-black/25 to-transparent flex items-end p-2.5 sm:p-4">
                        <span className="font-serif text-xs sm:text-base text-white leading-tight truncate drop-shadow-sm">
                          {card.title}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        );
      })()}

      {/* 4. NEW ARRIVALS: FULL-CARD BANNER (From Database) */}
      <section className="px-3 sm:px-6 max-w-7xl mx-auto space-y-4">
        <div className="flex items-end justify-between px-1">
          <div>
            <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.22em] font-medium text-[#78182E] block mb-1">
              {storeSettings.heading_new_arrivals_eyebrow || 'Just Dropped'}
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl font-normal text-[#1D1B1A] tracking-tight leading-none">
              {renderEditorialTitle(storeSettings.heading_new_arrivals_title || 'New *Arrivals*')}
            </h2>
          </div>
          <button
            onClick={() => setActiveCategory('rings')}
            className="text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.18em] text-[#1D1B1A] hover:text-[#78182E] border-b border-[#1D1B1A]/30 hover:border-[#78182E] pb-0.5 flex items-center gap-1 transition"
          >
            <span>{storeSettings.heading_new_arrivals_cta || 'See All'}</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {/* 3-CARD EDITORIAL PATTERN (Live-editable from Admin Banners -> New Arrivals) */}
        {(newArrivalsBanners.length > 0 || newArrivalsList.length > 0 || categories.length > 0) && (() => {
          const leftCard = newArrivalsBanners[0]
            ? {
                title: newArrivalsBanners[0].title || '',
                image: newArrivalsBanners[0].image,
                showText: bannerShowsText(newArrivalsBanners[0], true),
                onClick: () => setActiveCategory(newArrivalsBanners[0].target_category || 'rings'),
              }
            : newArrivalsList[0]
            ? {
                title: newArrivalsList[0].name,
                image: newArrivalsList[0].images?.[0],
                showText: true,
                onClick: () => setSelectedProduct(newArrivalsList[0]),
              }
            : null;

          const topRightCard = newArrivalsBanners[1]
            ? {
                title: newArrivalsBanners[1].title || '',
                image: newArrivalsBanners[1].image,
                showText: bannerShowsText(newArrivalsBanners[1], true),
                onClick: () => setActiveCategory(newArrivalsBanners[1].target_category || 'earrings'),
              }
            : categories[1]
            ? {
                title: categories[1].name,
                image: categories[1].image,
                showText: true,
                onClick: () => setActiveCategory(categories[1].id),
              }
            : newArrivalsList[1]
            ? {
                title: newArrivalsList[1].name,
                image: newArrivalsList[1].images?.[0],
                showText: true,
                onClick: () => setSelectedProduct(newArrivalsList[1]),
              }
            : null;

          const bottomRightCard = newArrivalsBanners[2]
            ? {
                title: newArrivalsBanners[2].title || '',
                image: newArrivalsBanners[2].image,
                showText: bannerShowsText(newArrivalsBanners[2], true),
                onClick: () => setActiveCategory(newArrivalsBanners[2].target_category || 'bangles'),
              }
            : categories[4]
            ? {
                title: categories[4].name,
                image: categories[4].image,
                showText: true,
                onClick: () => setActiveCategory(categories[4].id),
              }
            : newArrivalsList[2]
            ? {
                title: newArrivalsList[2].name,
                image: newArrivalsList[2].images?.[0],
                showText: true,
                onClick: () => setSelectedProduct(newArrivalsList[2]),
              }
            : null;

          return (
            <div className="grid grid-cols-1 md:grid-cols-2 md:grid-rows-2 gap-3 sm:gap-4 md:h-[430px] lg:h-[470px]">
              {/* Left Tall Card (Spans 2 rows on desktop) */}
              {leftCard && (
                <div
                  onClick={leftCard.onClick}
                  className="md:row-span-2 relative h-[250px] sm:h-[320px] md:h-full rounded-xl overflow-hidden cursor-pointer group bg-[#FAF9F7]"
                >
                  <img
                    src={leftCard.image}
                    alt={leftCard.title || 'New Arrivals'}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  {leftCard.showText && leftCard.title && (
                    <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent flex items-end justify-center pb-6 sm:pb-10 px-4">
                      <h3 className="font-serif text-2xl sm:text-4xl font-normal text-white text-center tracking-tight drop-shadow-md">
                        {leftCard.title}
                      </h3>
                    </div>
                  )}
                </div>
              )}

              {/* Top-Right Horizontal Card */}
              {topRightCard && (
                <div
                  onClick={topRightCard.onClick}
                  className="relative h-[170px] sm:h-[200px] md:h-full rounded-xl overflow-hidden cursor-pointer group bg-[#FAF9F7]"
                >
                  <img
                    src={topRightCard.image}
                    alt={topRightCard.title || 'New Arrivals'}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  {topRightCard.showText && topRightCard.title && (
                    <div className="absolute inset-0 bg-gradient-to-l from-black/55 via-black/15 to-transparent flex items-center justify-end pr-5 sm:pr-8 pl-4">
                      <h3 className="font-serif text-xl sm:text-3xl font-normal text-white text-right tracking-tight drop-shadow-md">
                        {topRightCard.title}
                      </h3>
                    </div>
                  )}
                </div>
              )}

              {/* Bottom-Right Horizontal Card */}
              {bottomRightCard && (
                <div
                  onClick={bottomRightCard.onClick}
                  className="relative h-[170px] sm:h-[200px] md:h-full rounded-xl overflow-hidden cursor-pointer group bg-[#FAF9F7]"
                >
                  <img
                    src={bottomRightCard.image}
                    alt={bottomRightCard.title || 'New Arrivals'}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  {bottomRightCard.showText && bottomRightCard.title && (
                    <div className="absolute inset-0 bg-gradient-to-l from-black/55 via-black/15 to-transparent flex items-center justify-end pr-5 sm:pr-8 pl-4">
                      <h3 className="font-serif text-xl sm:text-3xl font-normal text-white text-right tracking-tight drop-shadow-md">
                        {bottomRightCard.title}
                      </h3>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })()}
      </section>

      {/* 4B. THE SMOL PROMISE — 3-PILLAR QUALITY & ANTI-TARNISH STORY */}
      <section className="px-3 sm:px-6 max-w-7xl mx-auto py-2 sm:py-4">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.26em] font-medium text-[#A4885F] block mb-2">
            {storeSettings.promise_eyebrow || 'WHAT WE STAND FOR'}
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl font-normal text-[#78182E] tracking-tight leading-none">
            {renderEditorialTitle(storeSettings.promise_title || 'The SMOL promise')}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 mt-7 sm:mt-10">
          {[
            {
              step: storeSettings.promise_1_step || '01 — 316L STAINLESS STEEL',
              title: storeSettings.promise_1_title || 'Quality in every little detail.',
              body:
                storeSettings.promise_1_body ||
                'Thoughtfully selected 316L stainless-steel jewellery, made for everyday wear.',
              medallionBg: 'bg-[#F4EAE6]',
              icon: (
                <svg viewBox="0 0 40 40" className="w-8 h-8" fill="none" aria-hidden="true">
                  <circle cx="20" cy="23.5" r="9" stroke="#9F7842" strokeWidth="1.6" />
                  <path
                    d="M16.2 14.5L20 10L23.8 14.5L20 17.5L16.2 14.5Z"
                    stroke="#78182E"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                    fill="#FFFBF7"
                  />
                  <path d="M17.5 14.5H22.5" stroke="#9F7842" strokeWidth="1.2" />
                </svg>
              ),
            },
            {
              step: storeSettings.promise_2_step || '02 — ANTI-TARNISH',
              title: storeSettings.promise_2_title || 'Beauty that stays.',
              body:
                storeSettings.promise_2_body ||
                'Made to retain its beautiful finish, so you can keep reaching for your favourite pieces.',
              medallionBg: 'bg-[#EDE2D3]',
              icon: (
                <svg viewBox="0 0 40 40" className="w-8 h-8" fill="none" aria-hidden="true">
                  <path
                    d="M13 13H27L31.5 19L20 30L8.5 19L13 13Z"
                    stroke="#9F7842"
                    strokeWidth="1.55"
                    strokeLinejoin="round"
                  />
                  <path d="M8.5 19H31.5" stroke="#9F7842" strokeWidth="1.3" />
                  <path
                    d="M15.5 13L17.5 19L20 30L22.5 19L24.5 13"
                    stroke="#9F7842"
                    strokeWidth="1.25"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M31 9V12M29.5 10.5H32.5"
                    stroke="#78182E"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                  <path
                    d="M9 10V12.5M7.75 11.25H10.25"
                    stroke="#78182E"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                  />
                </svg>
              ),
            },
            {
              step: storeSettings.promise_3_step || '03 — WATERPROOF & EVERYDAY READY',
              title: storeSettings.promise_3_title || 'Made for your every day.',
              body:
                storeSettings.promise_3_body ||
                'From morning routines to evening plans, jewellery that fits effortlessly into your lifestyle.',
              medallionBg: 'bg-[#F3E8E8]',
              icon: (
                <svg viewBox="0 0 40 40" className="w-8 h-8" fill="none" aria-hidden="true">
                  <path
                    d="M20 8.5C20 8.5 11.5 18.2 11.5 24C11.5 28.7 15.3 32 20 32C24.7 32 28.5 28.7 28.5 24C28.5 18.2 20 8.5 20 8.5Z"
                    fill="#78182E"
                  />
                  <path
                    d="M16 23.8C16 26.2 17.5 28.1 19.8 28.6"
                    stroke="#D4AF7A"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                  <circle cx="24" cy="18.5" r="1.15" fill="#D4AF7A" />
                </svg>
              ),
            },
          ].map((pillar, idx) => (
            <div
              key={`${pillar.step}-${idx}`}
              className="bg-white border border-[#EEEAE4] hover:border-[#D4AF7A]/70 px-6 py-8 sm:px-8 sm:py-10 text-center transition-all duration-300 hover:shadow-[0_10px_30px_-10px_rgba(120,24,46,0.12)] flex flex-col items-center"
            >
              <div
                className={`w-16 h-20 sm:w-20 sm:h-24 rounded-full ${pillar.medallionBg} mx-auto mb-5 flex items-center justify-center`}
              >
                {pillar.icon}
              </div>
              <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-[#78182E] mb-2">
                {pillar.step}
              </span>
              <h3 className="font-serif text-xl sm:text-2xl font-normal text-[#1D1B1A] tracking-tight mb-2.5">
                {pillar.title}
              </h3>
              <p className="text-xs sm:text-[13px] leading-relaxed text-[#6E645F] max-w-[260px] mx-auto">
                {pillar.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 4C. LATEST PIECES (PRODUCTS AFTER THE SMOL PROMISE) */}
      <section className="px-3 sm:px-6 max-w-7xl mx-auto space-y-4">
        {/* Heading Above New Arrivals Products */}
        <div className="flex items-end justify-between px-1 pt-4 sm:pt-6">
          <div>
            <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.22em] font-medium text-[#78182E] block mb-1">
              {storeSettings.heading_latest_pieces_eyebrow || 'Fresh Drops'}
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[#1D1B1A] tracking-tight leading-none">
              {renderEditorialTitle(storeSettings.heading_latest_pieces_title || 'Latest *Pieces*')}
            </h2>
          </div>
          <button
            onClick={() => setActiveCategory('rings')}
            className="text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.18em] text-[#1D1B1A] hover:text-[#78182E] border-b border-[#1D1B1A]/30 hover:border-[#78182E] pb-0.5 flex items-center gap-1 transition"
          >
            <span>{storeSettings.heading_latest_pieces_cta || 'Shop All'}</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {/* Below New Arrivals: Clean Product Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-5">
          {newArrivalsList.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 5. BESTSELLERS SECTION */}
      <section className="px-3 sm:px-6 max-w-7xl mx-auto space-y-4">
        <div className="flex items-end justify-between px-1">
          <div>
            <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.22em] font-medium text-[#78182E] block mb-1">
              {storeSettings.heading_bestsellers_eyebrow || 'The Bestsellers'}
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl font-normal text-[#1D1B1A] tracking-tight leading-none">
              {renderEditorialTitle(storeSettings.heading_bestsellers_title || 'Pieces you’ll *never take off*')}
            </h2>
          </div>
          <button
            onClick={() => setActiveCategory('rings')}
            className="text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.18em] text-[#1D1B1A] hover:text-[#78182E] border-b border-[#1D1B1A]/30 hover:border-[#78182E] pb-0.5 flex items-center gap-1 transition"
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

      {/* 6. SMOL DESIGNS — STAGGERED 2-COLUMN TANISHQ WORLD STYLE SHOWCASE */}
      {spotlightBanners.length > 0 && (
        <section className="px-3 sm:px-6 max-w-5xl mx-auto space-y-4 sm:space-y-5">
          <div className="text-center px-2">
            <h2 className="font-serif text-2xl sm:text-4xl font-normal text-[#1D1B1A] tracking-tight leading-tight">
              {renderEditorialTitle(storeSettings.heading_spotlights_title || 'SMOL Designs')}
            </h2>
            <p className="text-xs sm:text-sm text-[#1D1B1A]/60 mt-1">
              {storeSettings.heading_spotlights_eyebrow || 'A companion for every occasion'}
            </p>
          </div>

          {/* Staggered Uneven 2-Column Grid with Tight Spacing & Lighter Bottom Burgundy Fade */}
          <div className="grid grid-cols-2 gap-2 sm:gap-2.5 items-start">
            {/* Left Column: Even-indexed spotlights */}
            <div className="flex flex-col gap-2 sm:gap-2.5">
              {spotlightBanners
                .filter((_, i) => i % 2 === 0)
                .map((ad, idx) => (
                  <div
                    key={ad.id}
                    onClick={() => setActiveCategory(ad.target_category || 'rings')}
                    className={`relative w-full ${idx % 2 === 0 ? 'aspect-[16/11]' : 'aspect-[16/12]'
                      } rounded-xl overflow-hidden cursor-pointer shadow-sm group`}
                  >
                    <img
                      src={ad.image}
                      alt={ad.title || 'SMOL Design'}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    {bannerShowsText(ad, true) && ad.title && (
                      <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#78182E]/75 via-[#78182E]/25 to-transparent flex items-end justify-center p-2.5 sm:p-4">
                        <h4 className="font-serif text-sm sm:text-xl font-normal text-white text-center leading-tight tracking-wide drop-shadow-sm">
                          {ad.title}
                        </h4>
                      </div>
                    )}
                  </div>
                ))}
            </div>

            {/* Right Column: Odd-indexed spotlights */}
            <div className="flex flex-col gap-2 sm:gap-2.5">
              {spotlightBanners
                .filter((_, i) => i % 2 === 1)
                .map((ad, idx) => (
                  <div
                    key={ad.id}
                    onClick={() => setActiveCategory(ad.target_category || 'rings')}
                    className={`relative w-full ${idx % 2 === 0 ? 'aspect-[16/10]' : 'aspect-[16/13]'
                      } rounded-xl overflow-hidden cursor-pointer shadow-sm group`}
                  >
                    <img
                      src={ad.image}
                      alt={ad.title || 'SMOL Design'}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    {bannerShowsText(ad, true) && ad.title && (
                      <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#78182E]/75 via-[#78182E]/25 to-transparent flex items-end justify-center p-2.5 sm:p-4">
                        <h4 className="font-serif text-sm sm:text-xl font-normal text-white text-center leading-tight tracking-wide drop-shadow-sm">
                          {ad.title}
                        </h4>
                      </div>
                    )}
                  </div>
                ))}
            </div>
          </div>
        </section>
      )}

      {/* 6A. OUR STORY — SWIPEABLE 4-BANNER EDITORIAL CAROUSEL (Below Featured Spotlight) */}
      <section className="w-full bg-[#FAF5EE] border-y border-[#EADFCF] py-10 sm:py-16 overflow-hidden">
        <div className="px-3 sm:px-6 max-w-6xl mx-auto space-y-6 sm:space-y-8">
          {/* Editorial Header */}
          <div className="text-center space-y-3">
            <div className="flex items-center justify-center gap-3">
              <span className="h-px w-8 bg-[#D4AF7A]/70" />
              <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.26em] font-medium text-[#A4885F]">
                {storeSettings.story_eyebrow || 'OUR STORY'}
              </span>
              <span className="h-px w-8 bg-[#D4AF7A]/70" />
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl font-normal text-[#1D1B1A] tracking-tight leading-none">
              {renderEditorialTitle(storeSettings.story_title || 'The Story of *SMOL*')}
            </h2>

            {/* Interactive Chapter Tabs */}
            <div className="flex items-center justify-start sm:justify-center gap-2 pt-1 overflow-x-auto no-scrollbar px-1">
              {[
                '01 What is SMOL',
                '02 Why We Started',
                '03 What Makes Us SMOL',
                "04 Founder's Note",
              ].map((chapter, idx) => (
                <button
                  key={chapter}
                  type="button"
                  onClick={() => setStorySlide(idx)}
                  className={`px-3.5 py-1.5 rounded-full border text-[10px] uppercase tracking-[0.16em] whitespace-nowrap shrink-0 transition ${
                    storySlide === idx
                      ? 'bg-[#78182E] border-[#78182E] text-white shadow-xs'
                      : 'bg-white/85 border-[#E5D6C3] text-[#6E5B52] hover:border-[#78182E]/50 hover:text-[#78182E]'
                  }`}
                >
                  {chapter}
                </button>
              ))}
            </div>
          </div>

          {/* Swipeable 4-Banner Carousel */}
          <div
            className="relative group"
            onMouseEnter={() => setIsStoryPaused(true)}
            onMouseLeave={() => setIsStoryPaused(false)}
          >
            <div
              className="overflow-hidden rounded-2xl touch-pan-y select-none cursor-grab active:cursor-grabbing shadow-[0_12px_34px_-16px_rgba(74,12,29,0.25)]"
              onMouseDown={(e) => {
                if (e.button !== 0) return;
                setIsStoryPaused(true);
                setIsStorySwiping(true);
                setStoryDragOffsetX(0);
                storyMouseStartRef.current = e.clientX;
              }}
              onMouseMove={(e) => {
                if (storyMouseStartRef.current === null) return;
                setStoryDragOffsetX(e.clientX - storyMouseStartRef.current);
              }}
              onMouseUp={(e) => {
                if (storyMouseStartRef.current === null) return;
                const dx = e.clientX - storyMouseStartRef.current;
                storyMouseStartRef.current = null;
                setIsStorySwiping(false);
                setStoryDragOffsetX(0);
                if (Math.abs(dx) > 55) {
                  setStorySlide((prev) =>
                    dx < 0 ? (prev + 1) % 4 : (prev - 1 + 4) % 4
                  );
                }
              }}
              onMouseLeave={() => {
                if (storyMouseStartRef.current === null) return;
                storyMouseStartRef.current = null;
                setIsStorySwiping(false);
                setStoryDragOffsetX(0);
              }}
              onTouchStart={(e) => {
                setIsStoryPaused(true);
                setIsStorySwiping(true);
                setStoryDragOffsetX(0);
                storyTouchStartRef.current = {
                  x: e.touches[0].clientX,
                  y: e.touches[0].clientY,
                  lockedAxis: null,
                };
              }}
              onTouchMove={(e) => {
                const start = storyTouchStartRef.current;
                if (!start || e.touches.length !== 1) return;
                const dx = e.touches[0].clientX - start.x;
                const dy = e.touches[0].clientY - start.y;
                if (!start.lockedAxis && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
                  start.lockedAxis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
                }
                if (start.lockedAxis === 'x') {
                  setStoryDragOffsetX(dx);
                }
              }}
              onTouchEnd={(e) => {
                const start = storyTouchStartRef.current;
                storyTouchStartRef.current = null;
                setIsStorySwiping(false);
                setStoryDragOffsetX(0);
                setIsStoryPaused(false);
                if (!start) return;
                const dx = e.changedTouches[0].clientX - start.x;
                if (start.lockedAxis === 'x' && Math.abs(dx) > 40) {
                  setStorySlide((prev) =>
                    dx < 0 ? (prev + 1) % 4 : (prev - 1 + 4) % 4
                  );
                }
              }}
              onTouchCancel={() => {
                storyTouchStartRef.current = null;
                setIsStorySwiping(false);
                setStoryDragOffsetX(0);
                setIsStoryPaused(false);
              }}
            >
              <div
                className={`flex w-full ${
                  isStorySwiping
                    ? ''
                    : 'transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]'
                }`}
                style={{
                  transform: `translateX(calc(-${storySlide * 100}% + ${storyDragOffsetX}px))`,
                }}
              >
                {/* BANNER 01 — WHAT IS SMOL? */}
                <article className="w-full shrink-0 bg-white border border-[#EADFCF] rounded-2xl p-6 sm:p-10 md:p-12 relative overflow-hidden grid grid-cols-1 md:grid-cols-12 gap-6 items-center min-h-[300px] sm:min-h-[340px]">
                  <span
                    aria-hidden="true"
                    className="absolute -top-4 right-6 font-serif text-8xl sm:text-[130px] text-[#78182E]/[0.06] select-none pointer-events-none leading-none"
                  >
                    01
                  </span>
                  <div className="md:col-span-8 space-y-3 relative z-10">
                    <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.22em] font-semibold text-[#78182E] block">
                      {storeSettings.story_1_label || '01 — WHAT IS SMOL?'}
                    </span>
                    <h3 className="font-serif text-2xl sm:text-3xl md:text-4xl text-[#1D1B1A] leading-tight tracking-tight">
                      {storeSettings.story_1_heading || 'A LITTLE MORE THAN JUST JEWELLERY.'}
                    </h3>
                    <div className="space-y-2.5 text-xs sm:text-sm leading-relaxed text-[#5C514B] max-w-xl">
                      {renderParagraphs(storeSettings.story_1_body, [
                        'SMOL is for the girls who love the little details. The ones who believe a simple piece of jewellery can make an ordinary day feel special.',
                        "We bring together everyday style, thoughtful choices and pieces you'll love wearing again and again.",
                      ])}
                    </div>
                  </div>
                  {(storeSettings.story_img_1 || categories[0]?.image || products[0]?.images?.[0]) && (
                    <div className="md:col-span-4 flex justify-center md:justify-end relative z-10">
                      <div className="w-40 h-44 sm:w-48 sm:h-56 rounded-t-full rounded-b-2xl overflow-hidden border-2 border-[#D4AF7A]/60 bg-[#FAF9F7] shadow-md">
                        <img
                          src={storeSettings.story_img_1 || categories[0]?.image || products[0]?.images?.[0]}
                          alt="SMOL fine everyday jewellery"
                          draggable={false}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  )}
                </article>

                {/* BANNER 02 — WHY WE STARTED */}
                <article className="w-full shrink-0 bg-[#F4EAE0] border border-[#E5D4C3] rounded-2xl p-6 sm:p-10 md:p-12 relative overflow-hidden flex flex-col justify-center min-h-[300px] sm:min-h-[340px]">
                  <span
                    aria-hidden="true"
                    className="absolute -top-4 right-6 font-serif text-8xl sm:text-[130px] text-[#78182E]/[0.07] select-none pointer-events-none leading-none"
                  >
                    02
                  </span>
                  <div className="max-w-3xl space-y-4 relative z-10">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-white/85 border border-[#D4AF7A]/60 flex items-center justify-center shrink-0">
                        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" aria-hidden="true">
                          <path
                            d="M12 20.5C12 20.5 4.5 15.6 4.5 9.8C4.5 7.4 6.4 5.5 8.8 5.5C10.2 5.5 11.4 6.2 12 7.2C12.6 6.2 13.8 5.5 15.2 5.5C17.6 5.5 19.5 7.4 19.5 9.8C19.5 15.6 12 20.5 12 20.5Z"
                            stroke="#78182E"
                            strokeWidth="1.5"
                            strokeLinejoin="round"
                          />
                          <path d="M12 2.5V4M18 4L16.8 5.2" stroke="#9F7842" strokeWidth="1.3" strokeLinecap="round" />
                        </svg>
                      </div>
                      <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.22em] font-semibold text-[#78182E]">
                        {storeSettings.story_2_label || '02 — WHY WE STARTED'}
                      </span>
                    </div>
                    <h3 className="font-serif text-2xl sm:text-3xl md:text-4xl text-[#1D1B1A] leading-tight tracking-tight">
                      {storeSettings.story_2_heading || 'BECAUSE WE BELIEVED THERE COULD BE BETTER.'}
                    </h3>
                    <div className="space-y-3 text-xs sm:text-sm leading-relaxed text-[#5C514B]">
                      {(() => {
                        const paras =
                          typeof storeSettings.story_2_body === 'string' && storeSettings.story_2_body.trim()
                            ? storeSettings.story_2_body.trim().split(/\n{2,}|\r?\n(?=\S)/).filter(Boolean)
                            : [
                                "We've all been there. Falling in love with a piece of jewellery, only to think twice about its price or wonder how long it would actually last.",
                                'SMOL began with a simple wish: to make finding jewellery you love feel easier, happier and more worthwhile.',
                              ];
                        const pullQuote =
                          storeSettings.story_2_quote || 'We wanted to change that little experience.';
                        return (
                          <>
                            {paras[0] && <p>{paras[0]}</p>}
                            {pullQuote && (
                              <p className="border-l-2 border-[#78182E] pl-4 py-1 font-serif italic text-lg sm:text-2xl text-[#78182E]">
                                {pullQuote}
                              </p>
                            )}
                            {paras.slice(1).map((para, idx) => (
                              <p key={idx}>{para}</p>
                            ))}
                          </>
                        );
                      })()}
                    </div>
                  </div>
                </article>

                {/* BANNER 03 — WHAT MAKES US SMOL? */}
                <article className="w-full shrink-0 bg-white border border-[#EADFCF] rounded-2xl p-6 sm:p-10 md:p-12 relative overflow-hidden grid grid-cols-1 md:grid-cols-12 gap-6 items-center min-h-[300px] sm:min-h-[340px]">
                  <span
                    aria-hidden="true"
                    className="absolute -top-4 right-6 font-serif text-8xl sm:text-[130px] text-[#78182E]/[0.06] select-none pointer-events-none leading-none"
                  >
                    03
                  </span>
                  <div className="md:col-span-8 space-y-3 relative z-10">
                    <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.22em] font-semibold text-[#78182E] block">
                      {storeSettings.story_3_label || '03 — WHAT MAKES US SMOL?'}
                    </span>
                    <h3 className="font-serif text-2xl sm:text-3xl md:text-4xl text-[#1D1B1A] leading-tight tracking-tight">
                      {storeSettings.story_3_heading || 'LESS COMPROMISE. MORE LOVE.'}
                    </h3>
                    <div className="space-y-2.5 text-xs sm:text-sm leading-relaxed text-[#5C514B] max-w-xl">
                      {renderParagraphs(storeSettings.story_3_body, [
                        'We believe jewellery should be more than just pretty.',
                        "It's about thoughtful selections, everyday versatility, lasting quality and prices that feel right.",
                        'No unnecessary extravagance. Just beautiful pieces chosen with you in mind.',
                      ])}
                    </div>
                    <div className="pt-2 flex flex-wrap gap-2">
                      {['Thoughtful Selections', 'Everyday Versatility', 'Lasting Quality'].map((tag) => (
                        <span
                          key={tag}
                          className="px-3 py-1 rounded-full bg-[#FAF5EE] border border-[#E5D6C3] text-[10px] sm:text-[11px] font-medium tracking-wide text-[#78182E]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  {(storeSettings.story_img_2 || categories[2]?.image || products[1]?.images?.[0]) && (
                    <div className="md:col-span-4 flex justify-center md:justify-end relative z-10">
                      <div className="w-40 h-44 sm:w-48 sm:h-56 rounded-t-full rounded-b-2xl overflow-hidden border-2 border-[#D4AF7A]/60 bg-[#FAF9F7] shadow-md">
                        <img
                          src={storeSettings.story_img_2 || categories[2]?.image || products[1]?.images?.[0]}
                          alt="Thoughtfully selected SMOL pieces"
                          draggable={false}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  )}
                </article>

                {/* BANNER 04 — THE GIRL BEHIND THE DREAM (Signature Keepsake Note) */}
                <article className="w-full shrink-0 bg-[#4A0C1D] text-[#FAF5EE] border border-[#D4AF7A]/50 rounded-2xl p-6 sm:p-10 md:p-12 relative overflow-hidden flex flex-col justify-between min-h-[300px] sm:min-h-[340px]">
                  <div
                    aria-hidden="true"
                    className="absolute -bottom-20 -right-20 w-64 h-64 rounded-full bg-[#D4AF7A]/15 blur-3xl pointer-events-none"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute -top-4 right-6 font-serif text-8xl sm:text-[130px] text-[#D4AF7A]/10 select-none pointer-events-none leading-none"
                  >
                    04
                  </span>
                  <div className="relative z-10 max-w-3xl space-y-3">
                    <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.22em] font-semibold text-[#D4AF7A] block">
                      {storeSettings.story_4_label || '04 — THE GIRL BEHIND THE DREAM'}
                    </span>
                    <h3 className="font-serif text-2xl sm:text-3xl md:text-4xl text-[#FAF5EE] leading-tight tracking-tight">
                      {storeSettings.story_4_heading ||
                        'STARTED WITH A LITTLE FRUSTRATION. GROWN WITH A LOT OF LOVE.'}
                    </h3>
                    <div className="space-y-2.5 text-xs sm:text-sm leading-relaxed text-[#F7EDE2]/85">
                      {renderParagraphs(storeSettings.story_4_body, [
                        "SMOL began with one girl's wish to find beautiful jewellery without constantly worrying about the price or how long it would last.",
                        'What started as a personal thought slowly became a dream worth building.',
                        'Every little detail, every choice and every order carries a part of that dream.',
                        'Thank you for being here and growing with us.',
                      ])}
                    </div>
                  </div>
                  <div className="relative z-10 mt-6 pt-4 border-t border-[#D4AF7A]/30 flex items-end justify-between">
                    <div>
                      <span className="text-xs sm:text-sm text-[#E5C99C]/85 italic font-serif block">
                        With love,
                      </span>
                      <span className="font-serif text-xl sm:text-2xl text-[#E5C99C] tracking-wide">
                        {storeSettings.story_founder_name || 'The Founder, SMOL ♡'}
                      </span>
                    </div>
                    <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#D4AF7A]/75">
                      {storeSettings.story_location || 'Hyderabad'}
                    </span>
                  </div>
                </article>
              </div>
            </div>

            {/* Desktop Prev / Next Arrows */}
            <button
              type="button"
              onClick={() => setStorySlide((prev) => (prev - 1 + 4) % 4)}
              aria-label="Previous story banner"
              className="hidden sm:flex absolute -left-3 md:-left-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/95 hover:bg-white text-[#1D1B1A] border border-[#E5D6C3] shadow-md items-center justify-center transition"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setStorySlide((prev) => (prev + 1) % 4)}
              aria-label="Next story banner"
              className="hidden sm:flex absolute -right-3 md:-right-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/95 hover:bg-white text-[#1D1B1A] border border-[#E5D6C3] shadow-md items-center justify-center transition"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Diamond / Pill Indicators Centered Below */}
          <div className="flex flex-col items-center gap-2">
            <div className="flex items-center justify-center gap-2.5">
              {[0, 1, 2, 3].map((idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setStorySlide(idx)}
                  aria-label={`View story banner ${idx + 1}`}
                  className={`transition-all rotate-45 ${
                    storySlide === idx
                      ? 'w-2.5 h-2.5 bg-[#78182E]'
                      : 'w-2 h-2 bg-[#D4C5B3] hover:bg-[#78182E]/50'
                  }`}
                />
              ))}
            </div>
            <span className="sm:hidden text-[10px] uppercase tracking-[0.2em] text-[#8E7D72]">
              Swipe to read our story →
            </span>
          </div>
        </div>
      </section>

      {/* 6B. OUR FAVORITE DESIGNS — 3D STACKED COVERFLOW CAROUSEL */}
      {favoriteDesignsList.length > 0 && (
        <section className="px-3 sm:px-6 max-w-7xl mx-auto space-y-5 sm:space-y-7 overflow-hidden">
          <div className="text-center px-2">
            <h2 className="font-serif text-2xl sm:text-4xl font-normal text-[#1D1B1A] tracking-tight leading-tight">
              {renderEditorialTitle(storeSettings.heading_favorites_title || 'Our Favorite Designs')}
            </h2>
            <p className="text-xs sm:text-sm text-[#1D1B1A]/60 mt-1">
              {storeSettings.heading_favorites_subtitle ||
                'Trendsetting jewellery suited for every occasion'}
            </p>
          </div>

          <div
            className="relative w-full h-[370px] sm:h-[460px] flex items-center justify-center select-none touch-pan-y"
            onMouseEnter={() => setIsFavoritePaused(true)}
            onMouseLeave={() => setIsFavoritePaused(false)}
            onTouchStart={(e) => {
              setIsFavoritePaused(true);
              favoriteSwipedRef.current = false;
              favoriteTouchStartRef.current = {
                x: e.touches[0].clientX,
                y: e.touches[0].clientY,
              };
            }}
            onTouchEnd={(e) => {
              const start = favoriteTouchStartRef.current;
              if (start) {
                const dx = e.changedTouches[0].clientX - start.x;
                const dy = e.changedTouches[0].clientY - start.y;
                if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy)) {
                  favoriteSwipedRef.current = true;
                  if (dx > 0) handlePrevFavorite();
                  else handleNextFavorite();
                  setTimeout(() => {
                    favoriteSwipedRef.current = false;
                  }, 250);
                }
              }
              favoriteTouchStartRef.current = null;
              setIsFavoritePaused(false);
            }}
            onTouchCancel={() => {
              favoriteTouchStartRef.current = null;
              favoriteSwipedRef.current = false;
              setIsFavoritePaused(false);
            }}
          >
            {/* Left Arrow */}
            <button
              type="button"
              onClick={handlePrevFavorite}
              aria-label="Previous favorite design"
              className="absolute left-1 sm:left-4 z-40 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/90 hover:bg-white text-[#1D1B1A] border border-[#E6E1DA] shadow-md flex items-center justify-center transition active:scale-90"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {/* Right Arrow */}
            <button
              type="button"
              onClick={handleNextFavorite}
              aria-label="Next favorite design"
              className="absolute right-1 sm:right-4 z-40 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/90 hover:bg-white text-[#1D1B1A] border border-[#E6E1DA] shadow-md flex items-center justify-center transition active:scale-90"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            {/* Stacked Cards */}
            <div className="relative w-full h-full flex items-center justify-center">
              {favoriteDesignsList.map((item, idx) => {
                const total = favoriteDesignsList.length;
                let diff = idx - safeFavoriteIndex;
                if (diff > total / 2) diff -= total;
                if (diff < -total / 2) diff += total;

                const absDiff = Math.abs(diff);
                if (absDiff > 2) return null;

                const isCenter = diff === 0;
                const translateClass =
                  diff === 0
                    ? 'translate-x-0 scale-100 z-30 opacity-100'
                    : diff === -1
                      ? '-translate-x-[115px] sm:-translate-x-[195px] md:-translate-x-[230px] scale-[0.84] z-20 opacity-90 brightness-75'
                      : diff === 1
                        ? 'translate-x-[115px] sm:translate-x-[195px] md:translate-x-[230px] scale-[0.84] z-20 opacity-90 brightness-75'
                        : diff === -2
                          ? '-translate-x-[205px] sm:-translate-x-[350px] md:-translate-x-[410px] scale-[0.70] z-10 opacity-75 brightness-50'
                          : 'translate-x-[205px] sm:translate-x-[350px] md:translate-x-[410px] scale-[0.70] z-10 opacity-75 brightness-50';

                const nextItem =
                  favoriteDesignsList[(idx + 1) % favoriteDesignsList.length];

                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      if (favoriteSwipedRef.current) return;
                      if (isCenter) openFavoriteTarget(item);
                      else setFavoriteIndex(idx);
                    }}
                    className={`absolute w-[235px] sm:w-[300px] md:w-[325px] h-[350px] sm:h-[440px] rounded-2xl overflow-hidden cursor-pointer shadow-2xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${translateClass}`}
                  >
                    <img
                      src={item.image}
                      alt={item.title || 'Favorite Design'}
                      className="w-full h-full object-cover"
                    />

                    {/* Subtle dark gradient only when Image + Text mode is active */}
                    {item.showText && (
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/35 pointer-events-none" />
                    )}

                    {/* Active Center Card UI */}
                    {isCenter && (
                      <>
                        {item.showText && (
                          <div className="absolute top-3 left-3 right-3 flex items-center justify-between text-white/95 text-[10px] sm:text-xs font-medium drop-shadow">
                            <span className="truncate pr-2">
                              {item.subtitle || item.title}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-black/45 backdrop-blur-xs text-[9px] uppercase tracking-wider shrink-0">
                              {item.badge || 'SMOL'}
                            </span>
                          </div>
                        )}

                        <div className="absolute bottom-3 left-2.5 right-2.5 space-y-2.5">
                          {/* Mini Product Pills (only when Image + Text mode is enabled) */}
                          {item.showText && (
                            <div className="grid grid-cols-2 gap-1.5">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openFavoriteTarget(item);
                                }}
                                className="flex items-center gap-1.5 bg-black/65 hover:bg-black/80 backdrop-blur-md text-white rounded-lg p-1.5 text-left border border-white/15 transition"
                              >
                                <img
                                  src={item.image}
                                  alt={item.title}
                                  className="w-7 h-7 sm:w-8 sm:h-8 rounded object-cover shrink-0"
                                />
                                <span className="text-[9px] sm:text-[10px] font-medium leading-tight line-clamp-2 flex-1">
                                  {item.title}
                                </span>
                                <ChevronRight className="w-3.5 h-3.5 text-white/80 shrink-0" />
                              </button>

                              {nextItem && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    openFavoriteTarget(nextItem);
                                  }}
                                  className="flex items-center gap-1.5 bg-black/65 hover:bg-black/80 backdrop-blur-md text-white rounded-lg p-1.5 text-left border border-white/15 transition"
                                >
                                  <img
                                    src={nextItem.image}
                                    alt={nextItem.title}
                                    className="w-7 h-7 sm:w-8 sm:h-8 rounded object-cover shrink-0"
                                  />
                                  <span className="text-[9px] sm:text-[10px] font-medium leading-tight line-clamp-2 flex-1">
                                    {nextItem.title}
                                  </span>
                                  <ChevronRight className="w-3.5 h-3.5 text-white/80 shrink-0" />
                                </button>
                              )}
                            </div>
                          )}

                          {/* Story-style Progress Bars */}
                          <div className="flex items-center gap-1.5 px-1">
                            {favoriteDesignsList.map((barItem, barIdx) => (
                              <button
                                key={barItem.id}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setFavoriteIndex(barIdx);
                                }}
                                aria-label={`View design ${barIdx + 1}`}
                                className={`h-1 flex-1 rounded-full transition-all ${barIdx === safeFavoriteIndex ? 'bg-white' : 'bg-white/40'
                                  }`}
                              />
                            ))}
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 6C. CUSTOMER REVIEWS — HORIZONTAL LUXURY MARQUEE + REGISTERED CUSTOMER REVIEW FORM */}
      <section className="w-full py-4 sm:py-6 space-y-6 overflow-hidden">
        {/* Header & Action CTA */}
        <div className="max-w-7xl mx-auto px-3 sm:px-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.26em] font-medium text-[#A4885F] block mb-1.5">
              {storeSettings.heading_reviews_eyebrow || 'LOVED BY OUR COMMUNITY'}
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-normal text-[#1D1B1A] tracking-tight leading-none">
              {renderEditorialTitle(storeSettings.heading_reviews_title || 'Words from *SMOL Girls*')}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-700">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Live</span>
            </span>
            {reviews.length > 0 && (() => {
              const avgRating = (
                reviews.reduce((acc, r) => acc + Number(r.rating || 5), 0) / reviews.length
              ).toFixed(1);
              return (
                <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#FAF5EE] border border-[#E5D6C3] text-xs text-[#1D1B1A]">
                  <Star className="w-3.5 h-3.5 fill-[#C59B43] text-[#C59B43]" />
                  <span className="font-semibold">{avgRating} / 5</span>
                  <span className="text-[#6E5B52]">({reviews.length} Reviews)</span>
                </div>
              );
            })()}

            {user ? (
              <button
                type="button"
                onClick={() => {
                  setReviewError('');
                  setReviewSuccess('');
                  setIsReviewFormOpen((prev) => !prev);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#78182E] hover:bg-[#5E0F1A] text-white text-[11px] font-semibold uppercase tracking-[0.16em] transition shadow-xs"
              >
                {isReviewFormOpen ? <X className="w-3.5 h-3.5" /> : <PenLine className="w-3.5 h-3.5" />}
                <span>{isReviewFormOpen ? 'Close Form' : 'Write a Review'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setCurrentView('account')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#78182E]/40 hover:border-[#78182E] text-[#78182E] text-[11px] font-semibold uppercase tracking-[0.16em] transition"
              >
                <PenLine className="w-3.5 h-3.5" />
                <span>Sign in to Review</span>
              </button>
            )}
          </div>
        </div>

        {/* Success Toast Banner */}
        {reviewSuccess && (
          <div className="max-w-2xl mx-auto px-3 sm:px-6">
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs text-center font-medium">
              {reviewSuccess}
            </div>
          </div>
        )}

        {/* Registered Customer Review Form */}
        {user && isReviewFormOpen && (
          <div className="px-3 sm:px-6">
            <form
              onSubmit={handleReviewSubmit}
              className="bg-[#FAF5EE] border border-[#E5D6C3] rounded-2xl p-5 sm:p-7 max-w-2xl mx-auto shadow-soft space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E8D9C6]">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-[#78182E] block">
                    Share Your Experience
                  </span>
                  <p className="text-xs text-[#5C514B] mt-0.5">
                    Posting as <strong className="text-[#1D1B1A]">{user.name || user.email}</strong>
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-white border border-[#D4AF7A]/60 text-[10px] uppercase tracking-wider font-semibold text-[#78182E]">
                  Verified Member
                </span>
              </div>

              {reviewError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                  {reviewError}
                </div>
              )}

              {/* Interactive 5-Star Picker */}
              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] font-semibold text-[#6E5B52] mb-1.5">
                  Your Rating
                </label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((starVal) => {
                    const active = starVal <= (reviewHoverRating || reviewRating);
                    return (
                      <button
                        key={starVal}
                        type="button"
                        onClick={() => setReviewRating(starVal)}
                        onMouseEnter={() => setReviewHoverRating(starVal)}
                        onMouseLeave={() => setReviewHoverRating(0)}
                        aria-label={`Rate ${starVal} stars`}
                        className="p-1 transition-transform hover:scale-110"
                      >
                        <Star
                          className={`w-6 h-6 transition-colors ${
                            active
                              ? 'fill-[#C59B43] text-[#C59B43]'
                              : 'text-[#D3C4B1] fill-transparent'
                          }`}
                        />
                      </button>
                    );
                  })}
                  <span className="ml-2 text-xs text-[#5C514B] font-medium">
                    {reviewRating} of 5
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  maxLength={100}
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  placeholder="Headline (Optional)"
                  className="w-full bg-white border border-[#E5D6C3] rounded-xl px-3.5 py-2.5 text-sm text-[#1D1B1A] placeholder:text-[#8E7D72] outline-none focus:border-[#78182E]"
                />
                <input
                  type="text"
                  maxLength={80}
                  value={reviewLocation}
                  onChange={(e) => setReviewLocation(e.target.value)}
                  placeholder="City (Optional, e.g. Hyderabad)"
                  className="w-full bg-white border border-[#E5D6C3] rounded-xl px-3.5 py-2.5 text-sm text-[#1D1B1A] placeholder:text-[#8E7D72] outline-none focus:border-[#78182E]"
                />
              </div>

              <textarea
                rows={3}
                required
                minLength={8}
                maxLength={600}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share your experience with SMOL jewellery — finish, comfort, or gifting..."
                className="w-full bg-white border border-[#E5D6C3] rounded-xl px-3.5 py-2.5 text-sm text-[#1D1B1A] placeholder:text-[#8E7D72] outline-none focus:border-[#78182E] resize-none"
              />

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsReviewFormOpen(false)}
                  className="px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] text-[#6E5B52] hover:text-[#1D1B1A]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reviewSubmitting}
                  className="px-6 py-2.5 rounded-full bg-[#78182E] hover:bg-[#5E0F1A] text-white text-xs font-semibold uppercase tracking-[0.18em] transition disabled:opacity-60"
                >
                  {reviewSubmitting ? 'Publishing...' : 'Publish Review'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Horizontally Scrolling Marquee */}
        {reviews.length > 0 && (
          <div
            className="relative w-full overflow-x-auto sm:overflow-hidden no-scrollbar py-2 touch-pan-x"
            onTouchStart={() => setIsReviewsTouchPaused(true)}
            onTouchEnd={() => setIsReviewsTouchPaused(false)}
            onTouchCancel={() => setIsReviewsTouchPaused(false)}
          >
            {/* Soft Left & Right Edge Gradients on Desktop */}
            <div
              aria-hidden="true"
              className="hidden sm:block pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-white to-transparent z-10"
            />
            <div
              aria-hidden="true"
              className="hidden sm:block pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-white to-transparent z-10"
            />

            <div
              className="animate-smol-marquee gap-4 sm:gap-5 px-3"
              style={isReviewsTouchPaused ? { animationPlayState: 'paused' } : undefined}
            >
              {[0, 1].map((copyIdx) =>
                reviews.map((review) => {
                  const initials = String(review.customer_name || 'S')
                    .split(/\s+/)
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((p) => p[0].toUpperCase())
                    .join('');
                  const starCount = Math.min(5, Math.max(1, Number(review.rating || 5)));

                  return (
                    <article
                      key={`${review.id}-loop-${copyIdx}`}
                      aria-hidden={copyIdx === 1}
                      className="w-[285px] sm:w-[345px] shrink-0 bg-[#FDFBF8] border border-[#EAE0D3] hover:border-[#D4AF7A] rounded-2xl p-5 sm:p-6 shadow-[0_8px_24px_-14px_rgba(74,12,29,0.16)] flex flex-col justify-between transition-colors"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map((n) => (
                              <Star
                                key={n}
                                className={`w-3.5 h-3.5 ${
                                  n <= starCount
                                    ? 'fill-[#C59B43] text-[#C59B43]'
                                    : 'text-[#DDD0C0] fill-transparent'
                                }`}
                              />
                            ))}
                          </div>
                          <span
                            aria-hidden="true"
                            className="font-serif text-3xl leading-none text-[#78182E]/20 select-none"
                          >
                            &ldquo;
                          </span>
                        </div>

                        {review.title && (
                          <h3 className="font-serif text-lg font-normal text-[#1D1B1A] leading-snug mb-1.5">
                            {review.title}
                          </h3>
                        )}
                        <p className="text-xs sm:text-[13px] leading-relaxed text-[#5C514B]">
                          {review.comment}
                        </p>
                      </div>

                      <div className="mt-4 pt-3.5 border-t border-[#EFE6DA] flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-full bg-[#4A0C1D] text-[#E5C99C] flex items-center justify-center font-serif text-xs font-medium shrink-0">
                            {initials}
                          </div>
                          <div className="min-w-0">
                            <span className="text-xs font-semibold text-[#1D1B1A] block truncate">
                              {review.customer_name}
                            </span>
                            {review.location && (
                              <span className="text-[10px] text-[#7D6C62] block truncate">
                                {review.location}
                              </span>
                            )}
                          </div>
                        </div>
                        {Boolean(review.is_verified) && (
                          <span className="px-2 py-0.5 rounded-full bg-[#FAF5EE] border border-[#E5D6C3] text-[9px] uppercase tracking-wider font-semibold text-[#78182E] shrink-0">
                            Verified
                          </span>
                        )}
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </div>
        )}
      </section>

      {/* 7. TRUST BAR (Admin-editable from storeSettings) */}
      <section className="px-3 sm:px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-white rounded-2xl p-3 border border-[#E6E1DA] shadow-soft">
          <div className="flex items-center gap-2 px-2 py-1">
            <Gem className="w-4 h-4 text-[#78182E] shrink-0" />
            <div className="leading-tight">
              <span className="text-[11px] font-bold text-[#1D1B1A] block">
                {storeSettings.trust_1_title || 'Certified Purity'}
              </span>
              <span className="text-[9px] text-[#1D1B1A]/60">
                {storeSettings.trust_1_sub || '100% Genuine'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 px-2 py-1 border-l border-[#E6E1DA]">
            <Truck className="w-4 h-4 text-[#78182E] shrink-0" />
            <div className="leading-tight">
              <span className="text-[11px] font-bold text-[#1D1B1A] block">
                {storeSettings.trust_2_title || 'Free Shipping'}
              </span>
              <span className="text-[9px] text-[#1D1B1A]/60">
                {storeSettings.trust_2_sub || 'Above ₹1,000'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 px-2 py-1 border-l sm:border-l border-[#E6E1DA]">
            <RotateCcw className="w-4 h-4 text-[#78182E] shrink-0" />
            <div className="leading-tight">
              <span className="text-[11px] font-bold text-[#1D1B1A] block">
                {storeSettings.trust_3_title || 'Easy Returns'}
              </span>
              <span className="text-[9px] text-[#1D1B1A]/60">
                {storeSettings.trust_3_sub || '7 Days Hassle-Free'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 px-2 py-1 border-l border-[#E6E1DA]">
            <Headphones className="w-4 h-4 text-[#78182E] shrink-0" />
            <div className="leading-tight">
              <span className="text-[11px] font-bold text-[#1D1B1A] block">
                {storeSettings.trust_4_title || 'Customer Care'}
              </span>
              <span className="text-[9px] text-[#1D1B1A]/60">
                {storeSettings.trust_4_sub || 'Quick & Friendly'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 8. PRE-FOOTER BANNER (2-option mode: Split Image + Emerald Text Panel OR Full-Width Image Only) */}
      {innerCircleBanner &&
        (bannerShowsText(innerCircleBanner, true) ? (
          <section className="w-full grid grid-cols-1 md:grid-cols-2 md:h-[260px] lg:h-[290px] border-t border-[#E6E1DA] overflow-hidden">
            {/* Left Half: Edge-to-Edge Banner Image */}
            <div className="relative h-[155px] sm:h-[200px] md:h-full bg-[#1D1B1A] overflow-hidden">
              <img
                src={innerCircleBanner.image}
                alt={innerCircleBanner.title || 'SMOL'}
                className="w-full h-full object-cover object-[center_78%]"
              />
            </div>

            {/* Right Half: Solid Deep Emerald Panel (#163029) with Crisp Porcelain Text & Burgundy/Porcelain CTA */}
            <div className="bg-[#163029] text-[#FAF9F7] flex items-center px-5 sm:px-10 lg:px-14 py-6 sm:py-8 md:py-0">
              <div className="w-full max-w-md space-y-2.5 sm:space-y-3">
                {innerCircleBanner.badge && (
                  <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.24em] font-medium text-[#C5A25D] block">
                    {innerCircleBanner.badge}
                  </span>
                )}

                {innerCircleBanner.title && (
                  <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-normal text-[#FAF9F7] leading-[1.08] tracking-tight">
                    {innerCircleBanner.title}
                  </h2>
                )}

                {innerCircleBanner.subtitle && (
                  <p className="text-[11px] sm:text-xs text-[#FAF9F7]/80 leading-relaxed">
                    {innerCircleBanner.subtitle}
                  </p>
                )}

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveCategory(innerCircleBanner.target_category || 'rings')}
                    className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#FAF9F7] hover:bg-white text-[#163029] text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] transition active:scale-95 shadow-sm"
                  >
                    <span>{innerCircleBanner.cta || 'Shop Now'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </section>
        ) : (
          <section
            onClick={() => setActiveCategory(innerCircleBanner.target_category || 'rings')}
            className="w-full border-t border-[#E6E1DA] overflow-hidden cursor-pointer bg-white"
          >
            <img
              src={innerCircleBanner.image}
              alt={innerCircleBanner.title || 'SMOL'}
              className="w-full h-auto block"
            />
          </section>
        ))}
    </div>
  );
}
