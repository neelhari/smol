import React, { useState, useMemo } from 'react';
import { SlidersHorizontal, ChevronDown, LayoutGrid, List, ChevronRight, X, Check } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import ProductCard from '../components/ProductCard';

export default function CategoryView() {
  const {
    activeCategory,
    setActiveCategory,
    categories,
    products,
    setCurrentView,
  } = useShop();

  const [sortBy, setSortBy] = useState('popular'); // popular | price-asc | price-desc | rating
  const [layoutMode, setLayoutMode] = useState('grid'); // grid | list
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [priceFilter, setPriceFilter] = useState('all'); // all | under-1500 | 1500-2500 | above-2500

  const currentCategoryData = categories.find((c) => c.id === activeCategory) || categories[0];

  // Filter & Sort Products
  const filteredProducts = useMemo(() => {
    let result = products.filter((p) => p.category === activeCategory);

    // If category has few items, include others so catalog is rich and full
    if (result.length < 4) {
      const rest = products.filter((p) => p.category !== activeCategory);
      result = [...result, ...rest.slice(0, 4 - result.length)];
    }

    // Price filter
    if (priceFilter === 'under-1500') {
      result = result.filter((p) => p.price < 1500);
    } else if (priceFilter === '1500-2500') {
      result = result.filter((p) => p.price >= 1500 && p.price <= 2500);
    } else if (priceFilter === 'above-2500') {
      result = result.filter((p) => p.price > 2500);
    }

    // Sort
    if (sortBy === 'price-asc') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }

    return result;
  }, [products, activeCategory, priceFilter, sortBy]);

  return (
    <div className="pb-20 md:pb-12 max-w-7xl mx-auto px-4 sm:px-6 pt-3 space-y-5">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-1.5 text-xs text-rustic">
        <button
          onClick={() => setCurrentView('home')}
          className="hover:text-burgundy transition"
        >
          Home
        </button>
        <ChevronRight className="w-3 h-3 text-rustic/60" />
        <span className="font-semibold text-stone-charcoal capitalize">
          {currentCategoryData.name}
        </span>
      </nav>

      {/* Category Header */}
      <div className="bg-white/80 rounded-3xl p-6 border border-warm-cream/80 shadow-soft">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] uppercase tracking-[0.2em] text-rustic font-medium block mb-1">
              The Collection
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-normal text-stone-charcoal tracking-tight">
              {currentCategoryData.name}
            </h1>
            <p className="text-xs sm:text-sm text-rustic mt-1.5 max-w-xl leading-relaxed">
              {currentCategoryData.description}
            </p>
          </div>

          {/* Category Chips Switcher */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => setActiveCategory(c.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  activeCategory === c.id
                    ? 'bg-burgundy text-white shadow-sm'
                    : 'bg-butter/70 text-stone-charcoal hover:bg-butter border border-warm-cream/60'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Filter and Sorting Toolbar (Matches Image 1 & 2) */}
      <div className="flex items-center justify-between bg-white rounded-2xl p-2.5 px-4 border border-warm-cream/80 shadow-sm">
        {/* Filter Button */}
        <button
          onClick={() => setIsFilterModalOpen(true)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-butter/60 hover:bg-butter text-xs font-semibold text-stone-charcoal border border-warm-cream/60 transition"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-burgundy" />
          <span>Filter</span>
          {priceFilter !== 'all' && (
            <span className="w-2 h-2 rounded-full bg-burgundy" />
          )}
        </button>

        {/* Sort & View Mode */}
        <div className="flex items-center gap-3">
          {/* Sort Dropdown */}
          <div className="relative flex items-center gap-1.5 text-xs text-stone-charcoal">
            <span className="text-rustic hidden sm:inline">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-butter/60 border border-warm-cream/60 rounded-full py-1.5 pl-3 pr-7 text-xs font-semibold text-stone-charcoal appearance-none outline-none cursor-pointer hover:bg-butter transition"
            >
              <option value="popular">Popular</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
            <ChevronDown className="w-3 h-3 text-rustic absolute right-2.5 pointer-events-none" />
          </div>

          {/* Grid / List View Toggle */}
          <div className="flex items-center bg-butter/60 rounded-full p-0.5 border border-warm-cream/60">
            <button
              onClick={() => setLayoutMode('grid')}
              className={`p-1.5 rounded-full transition ${
                layoutMode === 'grid' ? 'bg-burgundy text-white shadow-xs' : 'text-rustic hover:text-stone-charcoal'
              }`}
              aria-label="Grid layout"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setLayoutMode('list')}
              className={`p-1.5 rounded-full transition ${
                layoutMode === 'list' ? 'bg-burgundy text-white shadow-xs' : 'text-rustic hover:text-stone-charcoal'
              }`}
              aria-label="List layout"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Product List / Grid */}
      {layoutMode === 'grid' ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} layout="horizontal" />
          ))}
        </div>
      )}

      {/* Filter Modal Drawer */}
      {isFilterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-porcelain rounded-t-3xl sm:rounded-3xl shadow-2xl border border-warm-cream overflow-hidden">
            <div className="p-4 bg-butter/60 border-b border-warm-cream flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold text-stone-charcoal">Filter Jewellery</h3>
              <button
                onClick={() => setIsFilterModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-rustic hover:bg-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <label className="text-xs font-semibold text-rustic uppercase tracking-wider block mb-2">
                  Price Range
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'all', label: 'All Prices' },
                    { id: 'under-1500', label: 'Under ₹1,500' },
                    { id: '1500-2500', label: '₹1,500 - ₹2,500' },
                    { id: 'above-2500', label: 'Above ₹2,500' },
                  ].map((option) => (
                    <button
                      key={option.id}
                      onClick={() => setPriceFilter(option.id)}
                      className={`p-2.5 rounded-xl text-xs font-semibold border text-left flex items-center justify-between transition ${
                        priceFilter === option.id
                          ? 'border-burgundy bg-burgundy/5 text-burgundy'
                          : 'border-warm-cream bg-white text-stone-charcoal hover:bg-butter/30'
                      }`}
                    >
                      <span>{option.label}</span>
                      {priceFilter === option.id && <Check className="w-3.5 h-3.5 text-burgundy" />}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-rustic uppercase tracking-wider block mb-2">
                  Metal & Finish
                </label>
                <div className="flex flex-wrap gap-2">
                  {['18K Gold Vermeil', 'Solid 925 Silver', 'Rose Gold', 'Freshwater Pearl'].map((metal) => (
                    <span
                      key={metal}
                      className="px-3 py-1.5 rounded-full bg-white border border-warm-cream text-xs text-stone-charcoal"
                    >
                      {metal}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  onClick={() => {
                    setPriceFilter('all');
                    setIsFilterModalOpen(false);
                  }}
                  className="flex-1 py-2.5 rounded-full border border-warm-cream text-xs font-semibold text-rustic hover:bg-butter"
                >
                  Reset
                </button>
                <button
                  onClick={() => setIsFilterModalOpen(false)}
                  className="flex-1 py-2.5 rounded-full bg-burgundy text-white text-xs font-semibold hover:bg-burgundy-hover shadow-md"
                >
                  Show Results
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
