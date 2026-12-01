import React from 'react';
import { Heart, ShoppingBag, ArrowRight } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import ProductCard from '../components/ProductCard';

export default function WishlistView() {
  const { wishlist, products, setCurrentView } = useShop();

  const wishlistedProducts = products.filter((p) => wishlist.includes(p.id));

  if (wishlistedProducts.length === 0) {
    return (
      <div className="pb-24 max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-butter mx-auto flex items-center justify-center text-burgundy shadow-sm">
          <Heart className="w-8 h-8" />
        </div>
        <h2 className="font-serif text-3xl font-normal text-stone-charcoal tracking-tight">
          Your Wishlist is <span className="italic">Empty</span>
        </h2>
        <p className="text-xs text-rustic">
          Tap the heart icon on any jewelry item to save it for later.
        </p>
        <button
          onClick={() => setCurrentView('category')}
          className="mt-2 px-6 py-2.5 rounded-full bg-burgundy text-white text-xs font-semibold hover:bg-burgundy-hover transition shadow-md"
        >
          Discover Jewellery
        </button>
      </div>
    );
  }

  return (
    <div className="pb-24 md:pb-16 max-w-7xl mx-auto px-4 sm:px-6 pt-3 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[10px] uppercase tracking-[0.2em] text-rustic font-medium block mb-0.5">
            Saved Pieces
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-stone-charcoal tracking-tight">
            My <span className="italic">Wishlist</span>
          </h1>
          <p className="text-xs text-rustic mt-0.5">{wishlistedProducts.length} saved jewellery pieces</p>
        </div>
        <button
          onClick={() => setCurrentView('category')}
          className="text-xs font-semibold text-burgundy hover:underline flex items-center gap-1"
        >
          <span>Continue Shopping</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
        {wishlistedProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
