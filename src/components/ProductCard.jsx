import React, { useState } from 'react';
import { Heart, Star, ShoppingBag, Plus } from 'lucide-react';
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
          <h4 className="text-sm font-semibold text-stone-charcoal truncate font-serif">
            {product.name}
          </h4>
          <p className="text-xs text-rustic capitalize">{product.category}</p>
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
      className="group relative flex flex-col bg-white rounded-2xl border border-warm-cream/60 p-2 sm:p-3 shadow-soft hover:shadow-card transition-all duration-300 cursor-pointer overflow-hidden"
    >
      {/* Image Container with Badges */}
      <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-[#FAF6F0] flex items-center justify-center">
        <img
          src={imgSrc}
          alt={product.name}
          onError={handleImageError}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />

        {/* Discount Badge */}
        {product.discountPercent > 0 && (
          <div className="absolute bottom-2 left-2 bg-burgundy text-white text-[9px] sm:text-[10px] font-bold tracking-wide uppercase px-2 py-0.5 rounded-full shadow-sm">
            {product.discountPercent}% OFF
          </div>
        )}

        {/* Wishlist Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          className={`absolute top-2 right-2 w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-all ${
            wishlisted
              ? 'bg-burgundy text-white shadow-md'
              : 'bg-white/90 text-rustic hover:text-burgundy hover:bg-white shadow-xs'
          }`}
          aria-label="Wishlist"
        >
          <Heart className={`w-3.5 h-3.5 ${wishlisted ? 'fill-current' : ''}`} strokeWidth={1.8} />
        </button>
      </div>

      {/* Details */}
      <div className="flex flex-col mt-2 flex-1 justify-between">
        <div>
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] text-rustic mb-0.5">
            <span className="capitalize">{product.category}</span>
            {product.rating && (
              <span className="flex items-center gap-0.5 text-stone-charcoal font-medium">
                <Star className="w-2.5 h-2.5 fill-golden text-golden" />
                {product.rating}
              </span>
            )}
          </div>
          
          <h3 className="font-serif text-xs sm:text-sm font-semibold text-stone-charcoal line-clamp-1 group-hover:text-burgundy transition-colors">
            {product.name}
          </h3>
        </div>

        {/* Pricing and Quick Add */}
        <div className="flex items-center justify-between mt-2 pt-1 border-t border-warm-cream/40">
          <div className="flex items-baseline gap-1 sm:gap-1.5">
            <span className="text-xs sm:text-sm font-bold text-stone-charcoal tracking-tight">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
            <span className="text-[10px] sm:text-xs text-rustic line-through">
              ₹{product.originalPrice.toLocaleString('en-IN')}
            </span>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              addToCart(product, product.defaultSize, 1);
            }}
            className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-butter border border-warm-cream hover:bg-burgundy hover:text-white text-burgundy flex items-center justify-center transition active:scale-95 shadow-2xs"
            title="Add to bag"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
