import React, { useState } from 'react';
import { Heart, Star, ChevronRight, Plus, Minus, Share2 } from 'lucide-react';
import { useShop } from '../context/ShopContext';

export default function ProductDetailView() {
  const {
    selectedProduct,
    setCurrentView,
    setActiveCategory,
    addToCart,
    toggleWishlist,
    isWishlisted,
    showToast,
  } = useShop();

  const product = selectedProduct;
  const wishlisted = isWishlisted(product.id);

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState(
    product.defaultSize || (product.sizes?.length ? product.sizes[0] : null)
  );
  const [quantity, setQuantity] = useState(1);

  const handleBuyNow = () => {
    addToCart(product, selectedSize, quantity);
    setCurrentView('cart');
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: product.name,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(window.location.href);
      showToast('Link copied!');
    }
  };

  return (
    <div className="pb-28 md:pb-16 max-w-5xl mx-auto px-4 sm:px-6 pt-3 space-y-4">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-1.5 text-xs text-rustic">
        <button onClick={() => setCurrentView('home')} className="hover:text-burgundy transition">
          Home
        </button>
        <ChevronRight className="w-3 h-3 text-rustic/60" />
        <button
          onClick={() => setActiveCategory(product.category)}
          className="hover:text-burgundy transition capitalize"
        >
          {product.category}
        </button>
        <ChevronRight className="w-3 h-3 text-rustic/60" />
        <span className="font-semibold text-stone-charcoal truncate max-w-[180px]">
          {product.name}
        </span>
      </nav>

      {/* Main Product Card Container */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 bg-white rounded-3xl p-4 sm:p-8 border border-warm-cream/80 shadow-soft items-start">
        {/* Left Column: Product Image Gallery */}
        <div className="md:col-span-6 space-y-3">
          <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-[#FAF6F0] flex items-center justify-center border border-warm-cream/60">
            <img
              src={product.images[activeImageIndex] || product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover"
            />

            {/* Wishlist Button */}
            <button
              onClick={() => toggleWishlist(product.id)}
              className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition shadow-sm ${
                wishlisted
                  ? 'bg-burgundy text-white'
                  : 'bg-white/90 text-rustic hover:text-burgundy hover:bg-white'
              }`}
              aria-label="Wishlist"
            >
              <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} strokeWidth={1.8} />
            </button>

            {/* Share Button */}
            <button
              onClick={handleShare}
              className="absolute top-3 left-3 w-9 h-9 rounded-full bg-white/90 text-rustic hover:text-stone-charcoal flex items-center justify-center transition shadow-sm"
              aria-label="Share"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>

          {/* Thumbnails Row */}
          {product.images.length > 1 && (
            <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden bg-[#FAF6F0] border-2 transition shrink-0 ${
                    activeImageIndex === idx
                      ? 'border-burgundy ring-2 ring-burgundy/20'
                      : 'border-warm-cream/60 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Clean Wanted Details */}
        <div className="md:col-span-6 flex flex-col justify-between space-y-4 sm:space-y-5">
          <div>
            <span className="text-[10px] sm:text-[11px] font-medium tracking-[0.2em] uppercase text-rustic block">
              {product.purity || '18K Yellow Gold Polish'}
            </span>

            <h1 className="font-serif text-3xl sm:text-4xl font-normal text-stone-charcoal tracking-tight mt-1">
              {product.name}
            </h1>

            {/* Rating */}
            <div className="flex items-center gap-2 mt-1.5">
              <div className="flex items-center text-golden">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-golden" />
                ))}
              </div>
              <span className="text-xs font-bold text-stone-charcoal">{product.rating}</span>
              <span className="text-xs text-rustic">({product.reviewsCount} Reviews)</span>
            </div>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3 py-2 border-y border-warm-cream/60">
            <span className="font-serif text-2xl sm:text-3xl font-bold text-stone-charcoal">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
            <span className="text-sm text-rustic line-through">
              ₹{product.originalPrice.toLocaleString('en-IN')}
            </span>
            <span className="text-xs font-bold text-burgundy bg-burgundy/10 px-2.5 py-0.5 rounded-full">
              {product.discountPercent}% OFF
            </span>
          </div>

          {/* Ring Size Selection (If applicable) */}
          {product.sizes && product.sizes.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-stone-charcoal uppercase tracking-wider block">
                Select Size
              </span>
              <div className="flex items-center gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSelectedSize(s)}
                    className={`min-w-9 h-9 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center ${
                      selectedSize === s
                        ? 'bg-burgundy text-white shadow-sm'
                        : 'bg-butter/50 hover:bg-butter text-stone-charcoal border border-warm-cream/80'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity Stepper */}
          <div className="space-y-1.5">
            <span className="text-xs font-bold text-stone-charcoal uppercase tracking-wider block">
              Quantity
            </span>
            <div className="inline-flex items-center bg-butter/60 border border-warm-cream/80 rounded-xl p-0.5">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-stone-charcoal hover:bg-white transition"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="w-8 text-center font-bold text-xs text-stone-charcoal">
                {quantity}
              </span>
              <button
                onClick={() => setQuantity((q) => q + 1)}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-stone-charcoal hover:bg-white transition"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* Primary Action Buttons (Desktop and Tablet) */}
          <div className="hidden sm:grid grid-cols-2 gap-3 pt-2">
            <button
              onClick={() => addToCart(product, selectedSize, quantity)}
              className="py-3 px-5 rounded-full border-2 border-burgundy text-burgundy font-semibold text-xs uppercase tracking-wider hover:bg-burgundy/5 transition"
            >
              Add to Bag
            </button>
            <button
              onClick={handleBuyNow}
              className="py-3 px-5 rounded-full bg-burgundy hover:bg-burgundy-hover text-white font-semibold text-xs uppercase tracking-wider shadow-md transition"
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Action Bar */}
      <div className="sm:hidden fixed bottom-14 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-warm-cream p-3 px-4 shadow-floating">
        <div className="flex items-center gap-3 max-w-md mx-auto">
          <button
            onClick={() => addToCart(product, selectedSize, quantity)}
            className="flex-1 py-3 px-4 rounded-full border border-burgundy text-burgundy text-xs font-bold hover:bg-burgundy/5 transition uppercase tracking-wide"
          >
            Add to Bag
          </button>
          <button
            onClick={handleBuyNow}
            className="flex-1 py-3 px-4 rounded-full bg-burgundy hover:bg-burgundy-hover text-white text-xs font-bold shadow-md transition uppercase tracking-wide"
          >
            Buy Now
          </button>
        </div>
      </div>
    </div>
  );
}
