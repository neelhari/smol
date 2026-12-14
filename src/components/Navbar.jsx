import React, { useEffect } from 'react';
import { Menu, Search, ShoppingBag, Heart, User, X } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import SmolLogo from './SmolLogo';

export default function Navbar() {
  const {
    currentView,
    setCurrentView,
    activeCategory,
    setActiveCategory,
    cartCalculations,
    wishlist,
    user,
    isMobileMenuOpen,
    setIsMobileMenuOpen,
    isSearchOpen,
    setIsSearchOpen,
    searchQuery,
    setSearchQuery,
    categories,
    products,
    setSelectedProduct,
    storeSettings,
  } = useShop();

  // Escape key closes search modal
  useEffect(() => {
    if (!isSearchOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
        setSearchQuery('');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSearchOpen, setIsSearchOpen, setSearchQuery]);

  // Multi-word search across live catalogue fields
  const searchTokens = searchQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const searchResults =
    searchTokens.length > 0
      ? products.filter((p) => {
          const haystack = [p.name, p.subtitle, p.category, p.purity, p.description]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          return searchTokens.every((t) => haystack.includes(t));
        })
      : [];

  const popularTags = Array.from(
    new Set([
      ...categories.filter((c) => c.id !== 'collections').map((c) => c.name),
      ...products.slice(0, 6).map((p) => p.name),
    ].filter(Boolean))
  ).slice(0, 6);

  return (
    <>
      {/* Main Sticky Header (Announcement bar removed as requested) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-warm-cream/80 transition-all shadow-xs">
        {/* Navigation Bar */}
        <div className="max-w-7xl mx-auto px-4 py-2.5 sm:py-3 flex items-center justify-between gap-3">
          {/* 1. LEFT: SMOL Logo (Placed where hamburger used to be, 100% transparent, no white box) */}
          <div className="shrink-0 flex items-center py-0.5">
            <SmolLogo onClick={() => setCurrentView('home')} />
          </div>

          {/* Desktop Central Category Links (Subtle and clean) */}
          <nav className="hidden lg:flex items-center gap-1">
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => setActiveCategory(c.id)}
                className={`px-3 py-1 rounded-full text-[11px] uppercase tracking-[0.16em] font-medium transition ${
                  currentView === 'category' && activeCategory === c.id
                    ? 'bg-burgundy text-white'
                    : 'text-stone-charcoal hover:bg-butter/70'
                }`}
              >
                {c.name}
              </button>
            ))}
          </nav>

          {/* RIGHT ACTIONS: [Search] -> [Desktop Wishlist] -> [Bag] -> [Desktop Account] -> [Menu] */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* 2. SEARCH BUTTON */}
            <button
              onClick={() => setIsSearchOpen(true)}
              className="w-9 h-9 rounded-full flex items-center justify-center text-stone-charcoal hover:bg-butter/60 active:scale-95 transition"
              aria-label="Search"
            >
              <Search className="w-5 h-5 text-stone-charcoal" strokeWidth={1.8} />
            </button>

            {/* 2B. DESKTOP WISHLIST BUTTON WITH BADGE */}
            <button
              onClick={() => setCurrentView('wishlist')}
              className={`hidden md:flex relative w-9 h-9 rounded-full items-center justify-center transition active:scale-95 ${
                currentView === 'wishlist'
                  ? 'bg-burgundy/10 text-burgundy'
                  : 'text-stone-charcoal hover:bg-butter/60'
              }`}
              aria-label="Wishlist"
              title="Wishlist"
            >
              <Heart
                className={`w-5 h-5 ${currentView === 'wishlist' ? 'fill-burgundy text-burgundy' : ''}`}
                strokeWidth={1.8}
              />
              {wishlist.length > 0 && (
                <span className="absolute top-0.5 right-0 min-w-4 h-4 px-1 rounded-full bg-burgundy text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* 3. BAG BUTTON WITH BADGE */}
            <button
              onClick={() => setCurrentView('cart')}
              className="relative w-9 h-9 rounded-full flex items-center justify-center text-stone-charcoal hover:bg-butter/60 active:scale-95 transition"
              aria-label="Cart"
              title="Shopping Bag"
            >
              <ShoppingBag className="w-5 h-5 text-stone-charcoal" strokeWidth={1.8} />
              {cartCalculations.totalItems > 0 && (
                <span className="absolute top-0.5 right-0 min-w-4 h-4 px-1 rounded-full bg-burgundy text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
                  {cartCalculations.totalItems}
                </span>
              )}
            </button>

            {/* 3B. DESKTOP ACCOUNT BUTTON */}
            <button
              onClick={() => setCurrentView('account')}
              className={`hidden md:flex relative w-9 h-9 rounded-full items-center justify-center transition active:scale-95 ${
                currentView === 'account'
                  ? 'bg-burgundy/10 text-burgundy'
                  : 'text-stone-charcoal hover:bg-butter/60'
              }`}
              aria-label="Account"
              title={user ? user.name || user.email : 'Sign In / Account'}
            >
              <User className="w-5 h-5" strokeWidth={1.8} />
              {user && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-emerald-600 ring-2 ring-white" />
              )}
            </button>

            {/* 4. THREE-TAB (HAMBURGER) BUTTON AT RIGHT LAST CORNER */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="w-9 h-9 rounded-full flex items-center justify-center text-stone-charcoal hover:bg-butter/60 active:scale-95 transition -mr-1"
              aria-label="Open menu"
            >
              <Menu className="w-6 h-6 text-stone-charcoal" strokeWidth={1.9} />
            </button>
          </div>
        </div>
      </header>

      {/* Slide-out Navigation Drawer when 3-tab button is clicked */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileMenuOpen(false)}
          />

          {/* Drawer Content */}
          <div className="relative w-4/5 max-w-sm bg-porcelain h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-right duration-300">
            {/* Drawer Header */}
            <div className="p-4 border-b border-warm-cream flex items-center justify-between bg-white">
              <SmolLogo size="sm" onClick={() => { setCurrentView('home'); setIsMobileMenuOpen(false); }} />
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-rustic hover:bg-butter"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Links */}
            <div className="flex-1 overflow-y-auto py-3 px-4 divide-y divide-warm-cream/60">
              <div className="py-2 space-y-1">
                <button
                  onClick={() => {
                    setCurrentView('home');
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-2.5 rounded-xl font-semibold text-sm text-stone-charcoal hover:bg-butter flex items-center justify-between"
                >
                  <span>Home</span>
                </button>

                <div className="px-3 pt-3 pb-1 text-[11px] font-bold text-rustic uppercase tracking-wider">
                  Shop Categories
                </div>

                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setActiveCategory(cat.id);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-sm transition flex items-center justify-between ${
                      currentView === 'category' && activeCategory === cat.id
                        ? 'bg-burgundy text-white font-medium'
                        : 'text-stone-charcoal hover:bg-butter'
                    }`}
                  >
                    <span>{cat.name}</span>
                    <span className="text-xs opacity-70">({cat.itemCount ?? cat.item_count ?? 0})</span>
                  </button>
                ))}
              </div>

              {/* Quick links */}
              <div className="py-3 space-y-1">
                <button
                  onClick={() => {
                    setCurrentView('cart');
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium text-stone-charcoal hover:bg-butter flex items-center gap-2.5"
                >
                  <ShoppingBag className="w-4 h-4 text-burgundy" />
                  <span>Shopping Bag ({cartCalculations.totalItems})</span>
                </button>

                <button
                  onClick={() => {
                    setCurrentView('wishlist');
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium text-stone-charcoal hover:bg-butter flex items-center gap-2.5"
                >
                  <Heart className="w-4 h-4 text-burgundy" />
                  <span>My Wishlist ({wishlist.length})</span>
                </button>

                <button
                  onClick={() => {
                    setCurrentView('account');
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium text-stone-charcoal hover:bg-butter flex items-center gap-2.5"
                >
                  <User className="w-4 h-4 text-burgundy" />
                  <span>{user ? `Account (${user.name || user.email})` : 'My Account & Orders'}</span>
                </button>

                <button
                  onClick={() => {
                    setCurrentView('about');
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium text-stone-charcoal hover:bg-butter flex items-center gap-2.5"
                >
                  <span>About Us</span>
                </button>
              </div>

              {/* Customer Care info */}
              <div className="py-4 px-3 text-xs text-rustic space-y-1">
                <p className="font-semibold text-stone-charcoal">Need Assistance?</p>
                <p>Call or WhatsApp: {storeSettings.support_phone || '+91 96035 63863'}</p>
                <p>Mon - Sat, 10 AM to 7 PM IST</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Global Search Modal */}
      {isSearchOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setIsSearchOpen(false);
              setSearchQuery('');
            }
          }}
          className="fixed inset-0 z-50 flex items-start justify-center pt-4 sm:pt-16 px-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div className="w-full max-w-2xl bg-porcelain rounded-3xl shadow-2xl border border-warm-cream overflow-hidden">
            <div className="p-4 border-b border-warm-cream/80 flex items-center gap-3 bg-white">
              <Search className="w-5 h-5 text-rustic shrink-0" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search rings, earrings, pendants, gold..."
                className="flex-1 bg-transparent border-none outline-none text-base text-stone-charcoal placeholder:text-rustic/60 font-sans"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="p-1 rounded-full hover:bg-warm-cream/50 text-rustic"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={() => {
                  setIsSearchOpen(false);
                  setSearchQuery('');
                }}
                className="text-xs font-semibold text-burgundy px-2 py-1 rounded-lg hover:bg-burgundy/10"
              >
                Close
              </button>
            </div>

            {/* Results */}
            <div className="max-h-96 overflow-y-auto p-4">
              {searchQuery.trim() === '' ? (
                <div className="space-y-3">
                  <p className="text-xs font-semibold text-rustic uppercase tracking-wider">
                    Popular Searches
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {popularTags.map((tag) => (
                      <button
                        key={tag}
                        onClick={() => setSearchQuery(tag)}
                        className="px-3 py-1.5 rounded-full bg-butter border border-warm-cream text-xs text-stone-charcoal hover:bg-warm-cream transition"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              ) : searchResults.length > 0 ? (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-rustic uppercase tracking-wider mb-2">
                    {searchResults.length} Products Found
                  </p>
                  {searchResults.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => {
                        setSelectedProduct(item);
                        setIsSearchOpen(false);
                        setSearchQuery('');
                      }}
                      className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-butter cursor-pointer transition"
                    >
                      <img
                        src={item.images[0]}
                        alt={item.name}
                        className="w-12 h-12 rounded-lg object-cover bg-white shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-semibold text-stone-charcoal truncate">
                          {item.name}
                        </h4>
                        <p className="text-xs text-rustic capitalize">{item.category}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-bold text-stone-charcoal">
                          ₹{item.price.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-rustic">
                  <p className="text-sm font-medium">No jewelry items found for "{searchQuery}"</p>
                  <p className="text-xs mt-1">Try searching for "ring", "earrings", or "necklace"</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
