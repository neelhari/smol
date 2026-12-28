import React, { useState, useMemo } from 'react';
import {
  SlidersHorizontal,
  LayoutGrid,
  List,
  ChevronRight,
  Search,
  X,
  Check,
} from 'lucide-react';
import { useShop } from '../context/ShopContext';
import ProductCard from '../components/ProductCard';

export default function CategoryView() {
  const {
    activeCategory,
    setActiveCategory,
    categories,
    products,
    banners,
    setCurrentView,
  } = useShop();

  const [localSearch, setLocalSearch] = useState('');
  const [sortBy, setSortBy] = useState('popular'); // popular | price-asc | price-desc | rating
  const [layoutMode, setLayoutMode] = useState('grid'); // grid | list
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [activeFilterTab, setActiveFilterTab] = useState('category'); // category | price | sort | highlights
  const [priceFilter, setPriceFilter] = useState('all'); // all | under-1500 | 1500-2500 | above-2500
  const [highlightFilter, setHighlightFilter] = useState('all'); // all | bestseller | new

  const isAllCategories =
    !activeCategory || activeCategory === 'all' || activeCategory === 'collections';
  const currentCategoryData = isAllCategories
    ? {
        id: 'all',
        name: 'All Jewellery',
        description: 'Explore every handcrafted SMOL piece.',
        image:
          categories.find((c) => c.id === 'collections')?.image ||
          categories[0]?.image,
      }
    : categories.find((c) => c.id === activeCategory) ||
      categories[0] || {
        id: 'all',
        name: 'All Jewellery',
        description: 'Explore every handcrafted SMOL piece.',
      };
  const categoryBanner = banners.find((b) => b.type === 'category_banner' && b.is_active);
  const filterCategories = categories.some((c) => c.id === 'collections')
    ? categories
    : [...categories, { id: 'collections', name: 'All Jewellery' }];
  const quickPillCategories = categories.filter((c) => c.id !== 'collections');

  const activeFilterCount =
    (priceFilter !== 'all' ? 1 : 0) +
    (sortBy !== 'popular' ? 1 : 0) +
    (highlightFilter !== 'all' ? 1 : 0);

  // Filter & Sort Products
  const filteredProducts = useMemo(() => {
    let result = isAllCategories
      ? [...products]
      : products.filter((p) => p.category === activeCategory);

    // Multi-word search across all products when typing
    const tokens = localSearch.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (tokens.length > 0) {
      result = products.filter((p) => {
        const haystack = [p.name, p.subtitle, p.category, p.purity, p.description]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return tokens.every((t) => haystack.includes(t));
      });
    }

    // Price filter
    if (priceFilter === 'under-1500') {
      result = result.filter((p) => p.price < 1500);
    } else if (priceFilter === '1500-2500') {
      result = result.filter((p) => p.price >= 1500 && p.price <= 2500);
    } else if (priceFilter === 'above-2500') {
      result = result.filter((p) => p.price > 2500);
    }

    // Highlight filter
    if (highlightFilter === 'bestseller') {
      result = result.filter((p) => p.isBestseller || p.is_bestseller);
    } else if (highlightFilter === 'new') {
      result = result.filter((p) => p.isNew || p.is_new);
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
  }, [products, activeCategory, isAllCategories, localSearch, priceFilter, highlightFilter, sortBy]);

  return (
    <div className="pb-20 md:pb-12 max-w-7xl mx-auto px-4 sm:px-6 pt-3 space-y-4 sm:space-y-5">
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

      {/* 1. UPLOADABLE IMAGE BANNER (2-option mode: Image Only OR Image + Editable Text) */}
      {(() => {
        const showCategoryBannerText = categoryBanner
          ? categoryBanner.show_text !== undefined && categoryBanner.show_text !== null
            ? Number(categoryBanner.show_text) === 1
            : false
          : false;
        const bannerTitle = categoryBanner?.title?.trim() || currentCategoryData.name;
        const bannerSubtitle =
          categoryBanner?.subtitle?.trim() || currentCategoryData.description;
        const bannerBadge = categoryBanner?.badge?.trim() || 'The Collection';

        return (
          <>
            <h1 className="sr-only">{currentCategoryData.name}</h1>
            <div className="relative w-full rounded-2xl sm:rounded-3xl overflow-hidden border border-warm-cream/80 shadow-soft bg-white">
              <img
                src={categoryBanner?.image || currentCategoryData.image}
                alt={bannerTitle}
                className={
                  categoryBanner?.image && !showCategoryBannerText
                    ? 'w-full h-auto block'
                    : showCategoryBannerText
                      ? 'w-full h-[168px] sm:h-[210px] object-cover object-center block'
                      : 'w-full h-[168px] sm:h-[195px] object-cover object-center block'
                }
              />
              {showCategoryBannerText && (
                <div className="absolute inset-0 bg-gradient-to-r from-stone-charcoal/70 via-stone-charcoal/25 to-transparent flex flex-col justify-end p-5 sm:p-7">
                  {bannerBadge && (
                    <span className="text-[10px] uppercase tracking-[0.22em] text-golden font-medium block mb-0.5">
                      {bannerBadge}
                    </span>
                  )}
                  <h2 className="font-serif text-3xl sm:text-4xl font-normal text-white tracking-tight leading-none">
                    {bannerTitle}
                  </h2>
                  {bannerSubtitle && (
                    <p className="text-[11px] sm:text-xs text-soft-cream/85 mt-1.5 line-clamp-1 max-w-md">
                      {bannerSubtitle}
                    </p>
                  )}
                </div>
              )}
            </div>
          </>
        );
      })()}

      {/* 1B. QUICK-SWITCH CATEGORY PILLS */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 -mx-1 px-1">
        <button
          type="button"
          onClick={() => setActiveCategory('all')}
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 border transition ${
            isAllCategories
              ? 'bg-burgundy border-burgundy text-white shadow-xs'
              : 'bg-white border-warm-cream text-stone-charcoal hover:border-burgundy/50 hover:text-burgundy'
          }`}
        >
          All
        </button>
        {quickPillCategories.map((cat) => {
          const isSelected = !isAllCategories && activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 border transition ${
                isSelected
                  ? 'bg-burgundy border-burgundy text-white shadow-xs'
                  : 'bg-white border-warm-cream text-stone-charcoal hover:border-burgundy/50 hover:text-burgundy'
              }`}
            >
              {cat.name}
            </button>
          );
        })}
      </div>

      {/* 2. SEARCH (60%) + MYNTRA-STYLE FILTER BAR (40%) */}
      <div className="flex items-center gap-2 sm:gap-3 bg-white rounded-2xl p-2 border border-warm-cream/80 shadow-sm">
        {/* 60% Search Input */}
        <div className="w-[60%] relative flex items-center">
          <Search className="w-4 h-4 text-rustic absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder={`Search ${currentCategoryData.name.toLowerCase()}...`}
            className="w-full bg-butter/50 border border-warm-cream/80 rounded-xl pl-9 pr-8 py-2 text-xs text-stone-charcoal placeholder:text-rustic/70 outline-none focus:border-burgundy focus:bg-white transition"
          />
          {localSearch && (
            <button
              type="button"
              onClick={() => setLocalSearch('')}
              className="absolute right-2.5 text-rustic hover:text-burgundy"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Remaining 40%: Myntra-Style Filter Button + View Toggle */}
        <div className="w-[40%] flex items-center justify-end gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setIsFilterModalOpen(true)}
            className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl bg-butter/70 hover:bg-butter text-xs font-semibold text-stone-charcoal border border-warm-cream/80 transition"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-burgundy shrink-0" />
            <span>Filter</span>
            {activeFilterCount > 0 && (
              <span className="min-w-4 h-4 px-1 rounded-full bg-burgundy text-white text-[10px] font-bold flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>

          {/* Compact Grid / List Toggle */}
          <div className="hidden sm:flex items-center bg-butter/60 rounded-xl p-0.5 border border-warm-cream/60 shrink-0">
            <button
              onClick={() => setLayoutMode('grid')}
              className={`p-1.5 rounded-lg transition ${
                layoutMode === 'grid' ? 'bg-burgundy text-white shadow-xs' : 'text-rustic hover:text-stone-charcoal'
              }`}
              aria-label="Grid layout"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setLayoutMode('list')}
              className={`p-1.5 rounded-lg transition ${
                layoutMode === 'list' ? 'bg-burgundy text-white shadow-xs' : 'text-rustic hover:text-stone-charcoal'
              }`}
              aria-label="List layout"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Live Result Count & Active Filter Chips */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs">
        <span className="text-rustic">
          Showing <strong className="text-stone-charcoal">{filteredProducts.length}</strong>{' '}
          {filteredProducts.length === 1 ? 'piece' : 'pieces'}
          {localSearch.trim() ? ` matching "${localSearch.trim()}"` : ''}
        </span>
        {(localSearch.trim() || activeFilterCount > 0) && (
          <div className="flex flex-wrap items-center gap-1.5">
            {localSearch.trim() && (
              <button
                type="button"
                onClick={() => setLocalSearch('')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-butter border border-warm-cream text-[11px] font-medium text-stone-charcoal hover:border-burgundy"
              >
                <span>"{localSearch.trim()}"</span>
                <X className="w-3 h-3 text-burgundy" />
              </button>
            )}
            {priceFilter !== 'all' && (
              <button
                type="button"
                onClick={() => setPriceFilter('all')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-butter border border-warm-cream text-[11px] font-medium text-stone-charcoal hover:border-burgundy"
              >
                <span>
                  {priceFilter === 'under-1500'
                    ? 'Under ₹1,500'
                    : priceFilter === '1500-2500'
                      ? '₹1,500 – ₹2,500'
                      : 'Above ₹2,500'}
                </span>
                <X className="w-3 h-3 text-burgundy" />
              </button>
            )}
            {highlightFilter !== 'all' && (
              <button
                type="button"
                onClick={() => setHighlightFilter('all')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-butter border border-warm-cream text-[11px] font-medium text-stone-charcoal hover:border-burgundy"
              >
                <span>{highlightFilter === 'bestseller' ? 'Bestsellers' : 'New Arrivals'}</span>
                <X className="w-3 h-3 text-burgundy" />
              </button>
            )}
            {sortBy !== 'popular' && (
              <button
                type="button"
                onClick={() => setSortBy('popular')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-butter border border-warm-cream text-[11px] font-medium text-stone-charcoal hover:border-burgundy"
              >
                <span>
                  {sortBy === 'price-asc'
                    ? 'Price: Low-High'
                    : sortBy === 'price-desc'
                      ? 'Price: High-Low'
                      : 'Top Rated'}
                </span>
                <X className="w-3 h-3 text-burgundy" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Product List / Grid */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 text-center border border-warm-cream/80 space-y-2">
          <p className="font-serif text-xl text-stone-charcoal">No matching jewellery found</p>
          <p className="text-xs text-rustic">Try clearing your search or adjusting your filters.</p>
          <button
            onClick={() => {
              setLocalSearch('');
              setPriceFilter('all');
              setHighlightFilter('all');
              setSortBy('popular');
            }}
            className="mt-2 px-5 py-2 rounded-full bg-burgundy text-white text-xs font-semibold"
          >
            Reset Filters
          </button>
        </div>
      ) : layoutMode === 'grid' ? (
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

      {/* MYNTRA-STYLE SPLIT-PANE FILTER DRAWER */}
      {isFilterModalOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsFilterModalOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200"
        >
          <div className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-warm-cream overflow-hidden flex flex-col max-h-[82vh]">
            {/* Header */}
            <div className="px-5 py-3.5 bg-butter/50 border-b border-warm-cream flex items-center justify-between">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-burgundy" />
                <h3 className="font-serif text-lg font-normal text-stone-charcoal">Filters</h3>
              </div>
              <button
                onClick={() => setIsFilterModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-rustic hover:bg-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Split-Pane Body (Left Tabs + Right Options) */}
            <div className="flex flex-1 min-h-[290px] overflow-hidden">
              {/* Left Filter Categories */}
              <div className="w-1/3 bg-butter/35 border-r border-warm-cream flex flex-col">
                {[
                  { id: 'category', label: 'Category' },
                  { id: 'price', label: 'Price' },
                  { id: 'sort', label: 'Sort By' },
                  { id: 'highlights', label: 'Highlights' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveFilterTab(tab.id)}
                    className={`px-4 py-3.5 text-left text-xs font-semibold border-l-2 transition ${
                      activeFilterTab === tab.id
                        ? 'bg-white text-burgundy border-burgundy'
                        : 'text-stone-charcoal/80 border-transparent hover:bg-butter/60'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Right Filter Options */}
              <div className="w-2/3 p-4 overflow-y-auto space-y-2">
                {activeFilterTab === 'category' &&
                  filterCategories.map((c) => {
                    const selected =
                      activeCategory === c.id || (isAllCategories && c.id === 'collections');
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setActiveCategory(c.id)}
                        className={`w-full px-3 py-2.5 rounded-xl text-xs flex items-center justify-between border transition ${
                          selected
                            ? 'border-burgundy bg-burgundy/5 text-burgundy font-semibold'
                            : 'border-warm-cream/60 text-stone-charcoal hover:bg-butter/30'
                        }`}
                      >
                        <span>{c.name}</span>
                        {selected && <Check className="w-4 h-4 text-burgundy" />}
                      </button>
                    );
                  })}

                {activeFilterTab === 'price' &&
                  [
                    { id: 'all', label: 'All Prices' },
                    { id: 'under-1500', label: 'Under ₹1,500' },
                    { id: '1500-2500', label: '₹1,500 – ₹2,500' },
                    { id: 'above-2500', label: 'Above ₹2,500' },
                  ].map((opt) => {
                    const selected = priceFilter === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPriceFilter(opt.id)}
                        className={`w-full px-3 py-2.5 rounded-xl text-xs flex items-center justify-between border transition ${
                          selected
                            ? 'border-burgundy bg-burgundy/5 text-burgundy font-semibold'
                            : 'border-warm-cream/60 text-stone-charcoal hover:bg-butter/30'
                        }`}
                      >
                        <span>{opt.label}</span>
                        {selected && <Check className="w-4 h-4 text-burgundy" />}
                      </button>
                    );
                  })}

                {activeFilterTab === 'sort' &&
                  [
                    { id: 'popular', label: 'Popular' },
                    { id: 'price-asc', label: 'Price: Low to High' },
                    { id: 'price-desc', label: 'Price: High to Low' },
                    { id: 'rating', label: 'Top Rated' },
                  ].map((opt) => {
                    const selected = sortBy === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSortBy(opt.id)}
                        className={`w-full px-3 py-2.5 rounded-xl text-xs flex items-center justify-between border transition ${
                          selected
                            ? 'border-burgundy bg-burgundy/5 text-burgundy font-semibold'
                            : 'border-warm-cream/60 text-stone-charcoal hover:bg-butter/30'
                        }`}
                      >
                        <span>{opt.label}</span>
                        {selected && <Check className="w-4 h-4 text-burgundy" />}
                      </button>
                    );
                  })}

                {activeFilterTab === 'highlights' &&
                  [
                    { id: 'all', label: 'All Jewellery' },
                    { id: 'bestseller', label: 'Bestsellers Only' },
                    { id: 'new', label: 'New Arrivals Only' },
                  ].map((opt) => {
                    const selected = highlightFilter === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setHighlightFilter(opt.id)}
                        className={`w-full px-3 py-2.5 rounded-xl text-xs flex items-center justify-between border transition ${
                          selected
                            ? 'border-burgundy bg-burgundy/5 text-burgundy font-semibold'
                            : 'border-warm-cream/60 text-stone-charcoal hover:bg-butter/30'
                        }`}
                      >
                        <span>{opt.label}</span>
                        {selected && <Check className="w-4 h-4 text-burgundy" />}
                      </button>
                    );
                  })}
              </div>
            </div>

            {/* Bottom Clear / Apply Bar */}
            <div className="p-3.5 border-t border-warm-cream bg-white flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setPriceFilter('all');
                  setSortBy('popular');
                  setHighlightFilter('all');
                  setLocalSearch('');
                }}
                className="flex-1 py-2.5 rounded-xl border border-warm-cream text-xs font-semibold text-rustic hover:bg-butter/40 transition uppercase tracking-wider"
              >
                Clear All
              </button>
              <button
                type="button"
                onClick={() => setIsFilterModalOpen(false)}
                className="flex-1 py-2.5 rounded-xl bg-burgundy hover:bg-burgundy-hover text-white text-xs font-semibold shadow-sm transition uppercase tracking-wider"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
