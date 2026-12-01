import React, { useState } from 'react';
import { Heart, Plus } from 'lucide-react';
import { useShop } from '../context/ShopContext';

export default function ProductCard({ product, layout = 'grid' }) {
  const { setSelectedProduct, toggleWishlist, isWishlisted, addToCart } = useShop();
  const wishlisted = isWishlisted(product.id);
  const [imgSrc, setImgSrc] = useState(product.images[0]);

  const handleImageError = () => {
    // If local asset failed, fallback to secondary image
    if (product.images[1]) {
      setImgSrc(product.images[1]);
    }
  };

  if (layout === 'horizontal') {
    return (
      <div 
        onClick={() => setSelectedProduct(product)}
        className="flex items-center gap-3 p-3 bg-white rounded-2xl border border-warm-cream/60 shadow-sm cursor-pointer hover:border-burgundy/30 transition-all"
      >
        <div className="w-20 h-20 rounded-xl overflow-hidden bg-butter/40 shrink-0">
          <img 
            src={imgSrc} 
            alt={product.name} 
            onError={handleImageError}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-sm sm:text-base font-normal text-stone-charcoal truncate font-serif">
            {product.name}
          </h4>
          <p className="text-[10px] uppercase tracking-[0.16em] text-rustic">{product.category}</p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-sm font-bold text-stone-charcoal">₹{product.price.toLocaleString('en-IN')}</span>
            <span className="text-xs text-rustic line-through">₹{product.originalPrice.toLocaleString('en-IN')}</span>
            <span className="text-[10px] font-bold text-burgundy bg-burgundy/10 px-1.5 py-0.5 rounded">
              {product.discountPercent}% OFF
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={() => setSelectedProduct(product)}
      className="group relative flex flex-col cursor-pointer"
    >
      {/* Image Container with Minimal Editorial Badges */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-white border border-warm-cream/60 flex items-center justify-center shadow-soft group-hover:shadow-card transition-all duration-300">
        <img
          src={imgSrc}
          alt={product.name}
          onError={handleImageError}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />

        {/* Top-Left Editorial Badge (BESTSELLER / NEW / % OFF) */}
        {(product.isBestseller || product.is_bestseller || product.isNew || product.is_new || product.discountPercent > 0) && (
          <div className="absolute top-2.5 left-2.5 bg-butter/95 text-stone-charcoal text-[9px] font-medium tracking-[0.18em] uppercase px-2.5 py-0.5 rounded-full shadow-2xs">
            {product.isBestseller || product.is_bestseller
              ? 'Bestseller'
              : product.isNew || product.is_new
              ? 'New'
              : `${product.discountPercent}% Off`}
          </div>
        )}

        {/* Wishlist Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          className={`absolute top-2.5 right-2.5 w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-all ${
            wishlisted
              ? 'bg-burgundy text-white shadow-md'
              : 'bg-white/90 text-rustic hover:text-burgundy hover:bg-white shadow-xs opacity-90 sm:opacity-0 sm:group-hover:opacity-100'
          }`}
          aria-label="Wishlist"
        >
          <Heart className={`w-3.5 h-3.5 ${wishlisted ? 'fill-current' : ''}`} strokeWidth={1.8} />
        </button>

        {/* Bottom-Right Quick Add Pill */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            addToCart(product, product.defaultSize, 1);
          }}
          className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-full bg-burgundy/90 hover:bg-burgundy text-white text-[9px] sm:text-[10px] font-medium tracking-[0.16em] uppercase flex items-center gap-1 transition-all active:scale-95 shadow-sm sm:opacity-0 sm:group-hover:opacity-100"
          title="Add to bag"
        >
          <Plus className="w-2.5 h-2.5" />
          <span>Add</span>
        </button>
      </div>

      {/* Editorial Details Below Image */}
      <div className="pt-2.5 space-y-0.5">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-serif text-sm sm:text-base font-normal text-stone-charcoal truncate group-hover:text-burgundy transition-colors">
            {product.name}
          </h3>
          <span className="font-serif text-sm sm:text-base font-normal text-stone-charcoal shrink-0">
            ₹{product.price.toLocaleString('en-IN')}
          </span>
        </div>

        <div className="flex items-center justify-between text-[9px] sm:text-[10px] uppercase tracking-[0.18em] text-rustic">
          <span>{product.category}</span>
          {product.originalPrice > product.price && (
            <span className="line-through opacity-75">
              ₹{product.originalPrice.toLocaleString('en-IN')}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
