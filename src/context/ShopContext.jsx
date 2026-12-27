import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  PRODUCTS,
  CATEGORIES,
  INITIAL_BANNERS,
  INITIAL_SETTINGS,
} from '../data/mockData';

function readStoredList(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function parseLocationToRoute(pathname = '/', search = '', hash = '') {
  const rawPath = String(pathname || '/').trim();
  const cleanPath = rawPath.replace(/\/+$/, '') || '/';
  const lower = cleanPath.toLowerCase();
  const lowerSearch = String(search || '').toLowerCase();
  const lowerHash = String(hash || '').toLowerCase();

  if (lower.startsWith('/admin') || lowerHash.includes('admin') || lowerSearch.includes('admin')) {
    return { view: 'admin' };
  }
  if (lower === '/cart' || lower === '/bag') {
    return { view: 'cart' };
  }
  if (lower === '/checkout') {
    return { view: 'checkout' };
  }
  if (lower === '/myorders' || lower === '/my-orders' || lower === '/orders') {
    return { view: 'account', accountSection: 'orders' };
  }
  if (lower === '/myaddress' || lower === '/my-address' || lower === '/addresses') {
    return { view: 'account', accountSection: 'address' };
  }
  if (lower === '/profile' || lower === '/account/settings') {
    return { view: 'account', accountSection: 'settings' };
  }
  if (
    lower === '/account' ||
    lower === '/login' ||
    lower === '/signin' ||
    lower === '/register' ||
    lower === '/signup'
  ) {
    return { view: 'account', accountSection: null };
  }
  if (lower === '/wishlist') {
    return { view: 'wishlist' };
  }
  if (lower === '/aboutus' || lower === '/about' || lower === '/about-us') {
    return { view: 'about' };
  }
  if (lower === '/terms-and-conditions' || lower === '/terms') {
    return { view: 'terms' };
  }
  if (lower === '/privacy-policy' || lower === '/privacy') {
    return { view: 'privacy' };
  }
  if (lower === '/categories' || lower === '/shop') {
    return { view: 'category', categoryId: 'all' };
  }
  if (lower.startsWith('/categories/')) {
    const id = decodeURIComponent(cleanPath.slice('/categories/'.length)).trim() || 'all';
    return { view: 'category', categoryId: id };
  }
  if (lower.startsWith('/category/')) {
    const id = decodeURIComponent(cleanPath.slice('/category/'.length)).trim() || 'all';
    return { view: 'category', categoryId: id };
  }
  if (lower.startsWith('/product/')) {
    const id = decodeURIComponent(cleanPath.slice('/product/'.length)).trim();
    if (id) return { view: 'product', productId: id };
  }
  if (lower === '/home' || lower === '/') {
    return { view: 'home' };
  }
  return { view: 'home' };
}

function buildPathForRoute(view, opts = {}) {
  switch (view) {
    case 'home':
      return '/home';
    case 'cart':
      return '/cart';
    case 'checkout':
      return '/checkout';
    case 'account':
      if (opts.accountSection === 'orders') return '/myorders';
      if (opts.accountSection === 'address') return '/myaddress';
      if (opts.accountSection === 'settings') return '/profile';
      return '/account';
    case 'wishlist':
      return '/wishlist';
    case 'about':
      return '/aboutus';
    case 'terms':
      return '/terms-and-conditions';
    case 'privacy':
      return '/privacy-policy';
    case 'admin':
      return '/admin';
    case 'category':
      return opts.categoryId && opts.categoryId !== 'all'
        ? `/categories/${encodeURIComponent(opts.categoryId)}`
        : '/categories';
    case 'product':
      return opts.productId ? `/product/${encodeURIComponent(opts.productId)}` : '/home';
    default:
      return '/home';
  }
}

function scrollToPageTop() {
  if (typeof window === 'undefined') return;
  if (window.__smolLenis && typeof window.__smolLenis.scrollTo === 'function') {
    window.__smolLenis.scrollTo(0, { immediate: true });
  } else {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
}

function pushRouteUrl(path, replace = false) {
  if (typeof window === 'undefined' || !window.history) return;
  const target = path || '/';
  if (window.location.pathname === target && !window.location.search && !window.location.hash) return;
  try {
    if (replace) {
      window.history.replaceState({ path: target }, '', target);
    } else if (window.location.pathname !== target) {
      window.history.pushState({ path: target }, '', target);
    }
  } catch {
    // ignore history API errors in restricted environments
  }
}

const VIEW_TITLES = {
  home: 'SMOL — Beauty Beyond Trends',
  category: 'Shop Collections — SMOL',
  cart: 'Your Bag — SMOL',
  checkout: 'Checkout — SMOL',
  account: 'My Account — SMOL',
  wishlist: 'Wishlist — SMOL',
  about: 'About Us — SMOL',
  terms: 'Terms & Conditions — SMOL',
  privacy: 'Privacy Policy — SMOL',
  admin: 'Admin Panel — SMOL',
};

const ShopContext = createContext();

function getInitialRoute() {
  return typeof window !== 'undefined'
    ? parseLocationToRoute(
      window.location.pathname,
      window.location.search,
      window.location.hash
    )
    : { view: 'home' };
}

export function ShopProvider({ children }) {
  // Navigation State (synced with browser URL via lazy initializers)
  const [currentView, setCurrentView] = useState(() => getInitialRoute().view); // home | category | product | cart | checkout | account | wishlist | about | terms | privacy | admin
  const [accountSection, setAccountSectionState] = useState(() => getInitialRoute().accountSection || null);
  const [activeCategory, setActiveCategory] = useState(() => getInitialRoute().categoryId || 'all');
  const [selectedProduct, setSelectedProduct] = useState(() => {
    const r = getInitialRoute();
    if (r.view === 'product' && r.productId) {
      return PRODUCTS.find((p) => p.id === r.productId) || PRODUCTS[0];
    }
    return PRODUCTS[0];
  });

  // Data States
  const [products, setProducts] = useState(PRODUCTS);
  const [categories, setCategories] = useState(CATEGORIES);
  const [banners, setBanners] = useState(INITIAL_BANNERS);
  const [coupons, setCoupons] = useState([]);
  const [orders] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [storeSettings, setStoreSettings] = useState(INITIAL_SETTINGS);
  const [isLoading] = useState(false);

  // UI States
  const [showSplash, setShowSplash] = useState(() => getInitialRoute().view === 'home');
  const triggerSplash = () => setShowSplash(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState(null);
  const [postAuthView, setPostAuthView] = useState(null);

  // E-commerce cart & wishlist (Persisted locally & reconciled with live catalogue)
  const [wishlist, setWishlist] = useState(() => readStoredList('smol_wishlist_v1'));
  const [cart, setCart] = useState(() => readStoredList('smol_cart_v1'));
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [selectedAddressId, setSelectedAddressId] = useState(() => {
    const saved = readStoredList('smol_addresses_v1');
    return saved[0]?.id || '';
  });
  const [userAddresses, setUserAddresses] = useState(() => readStoredList('smol_addresses_v1'));

  // Customer Authentication State (backed by HttpOnly cookie)
  const [user, setUser] = useState(null);
  const [userOrders, setUserOrders] = useState([]);
  const [authLoading, setAuthLoading] = useState(true);

  const toastTimerRef = useRef(null);
  const currentViewRef = useRef(currentView);
  const productsRef = useRef(products);
  const pendingProductIdRef = useRef(null);

  // Capture initial /product/:id on mount so live DB products can resolve it
  useEffect(() => {
    const r = getInitialRoute();
    if (r.view === 'product' && r.productId) {
      pendingProductIdRef.current = r.productId;
    }
  }, []);

  useEffect(() => {
    currentViewRef.current = currentView;
  }, [currentView]);

  useEffect(() => {
    productsRef.current = products;
  }, [products]);

  // Sync browser document title with current page
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (currentView === 'product' && selectedProduct?.name) {
      document.title = `${selectedProduct.name} — SMOL`;
    } else if (currentView === 'account' && accountSection === 'orders') {
      document.title = 'My Orders — SMOL';
    } else if (currentView === 'account' && accountSection === 'address') {
      document.title = 'My Address — SMOL';
    } else if (currentView === 'account' && accountSection === 'settings') {
      document.title = 'Profile Settings — SMOL';
    } else {
      document.title = VIEW_TITLES[currentView] || 'SMOL — Beauty Beyond Trends';
    }
  }, [currentView, selectedProduct, accountSection]);

  // Listen to browser Back / Forward buttons
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const handlePopState = () => {
      const route = parseLocationToRoute(
        window.location.pathname,
        window.location.search,
        window.location.hash
      );
      if (route.view === 'category' && route.categoryId) {
        setActiveCategory(route.categoryId);
      }
      if (route.view === 'product' && route.productId) {
        const match = productsRef.current.find((p) => p.id === route.productId);
        if (match) setSelectedProduct(match);
        else pendingProductIdRef.current = route.productId;
      }
      if (route.view === 'account') {
        setAccountSectionState(route.accountSection || null);
      } else {
        setAccountSectionState(null);
      }
      if (route.view !== 'home') {
        setShowSplash(false);
      }
      setCurrentView(route.view);
      scrollToPageTop();
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('smol_addresses_v1', JSON.stringify(userAddresses));
    } catch {
      // ignore storage errors
    }
  }, [userAddresses]);

  useEffect(() => {
    try {
      localStorage.setItem('smol_wishlist_v1', JSON.stringify(wishlist));
    } catch {
      // ignore storage errors
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      localStorage.setItem('smol_cart_v1', JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 4200);
  }, []);

  const loadDatabaseData = useCallback(async () => {
    try {
      const fetchJson = async (url) => {
        try {
          const res = await fetch(url, { cache: 'no-store' });
          if (!res.ok) return null;
          return await res.json();
        } catch {
          return null;
        }
      };

      const [prodsRes, catsRes, bansRes, setsRes, cpnsRes, revsRes] = await Promise.all([
        fetchJson('/api/products'),
        fetchJson('/api/categories'),
        fetchJson('/api/banners'),
        fetchJson('/api/settings'),
        fetchJson('/api/coupons'),
        fetchJson('/api/reviews'),
      ]);

      if (Array.isArray(prodsRes)) {
        setProducts(prodsRes);
        setSelectedProduct((prev) => {
          if (pendingProductIdRef.current) {
            const urlMatch = prodsRes.find((p) => p.id === pendingProductIdRef.current);
            pendingProductIdRef.current = null;
            if (urlMatch) return urlMatch;
          }
          if (!prev) return prodsRes[0] || null;
          return prodsRes.find((p) => p.id === prev.id) || prodsRes[0] || prev;
        });
        if (prodsRes.length > 0) {
          const liveById = new Map(prodsRes.map((p) => [p.id, p]));
          setCart((prev) =>
            prev
              .map((item) => {
                const fresh = item?.product?.id ? liveById.get(item.product.id) : null;
                return fresh ? { ...item, product: fresh } : null;
              })
              .filter(Boolean)
          );
          setWishlist((prev) => prev.filter((id) => liveById.has(id)));
        }
      }
      if (Array.isArray(catsRes)) {
        setCategories(catsRes);
      }
      if (Array.isArray(bansRes)) {
        setBanners(bansRes);
      }
      if (setsRes && typeof setsRes === 'object') {
        setStoreSettings((prev) => ({ ...prev, ...setsRes }));
      }
      if (Array.isArray(cpnsRes)) {
        setCoupons(cpnsRes);
      }
      if (Array.isArray(revsRes)) {
        setReviews(revsRes);
      }

      try {
        const ordRes = await fetch('/api/auth/orders', {
          cache: 'no-store',
          credentials: 'same-origin',
        });
        if (ordRes.ok) {
          const myOrds = await ordRes.json();
          if (Array.isArray(myOrds)) setUserOrders(myOrds);
        }
      } catch {
        // Ignore unauthenticated or offline order sync error
      }
    } catch (err) {
      console.warn('API sync silent fallback to built-in catalogue:', err);
    }
  }, []);

  const fetchAuthenticatedProfile = useCallback(async () => {
    try {
      const [meRes, ordRes] = await Promise.all([
        fetch('/api/auth/me', {
          cache: 'no-store',
          credentials: 'same-origin',
        }),
        fetch('/api/auth/orders', {
          cache: 'no-store',
          credentials: 'same-origin',
        }),
      ]);

      if (meRes.status === 401) {
        setUser(null);
        setUserOrders([]);
        return;
      }

      if (meRes.ok) {
        const meData = await meRes.json();
        setUser(meData.user || null);
      }
      if (ordRes.ok) {
        const myOrders = await ordRes.json();
        if (Array.isArray(myOrders)) setUserOrders(myOrders);
      }
    } catch {
      // keep existing state on transient offline failure
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.removeItem('smol_auth_token');
    } catch {
      // ignore
    }
    const bootstrap = async () => {
      await Promise.all([fetchAuthenticatedProfile(), loadDatabaseData()]);
    };
    bootstrap();

    let lastSyncAt = Date.now();
    const syncIfStale = () => {
      if (currentViewRef.current === 'admin') return;
      if (Date.now() - lastSyncAt > 2000) {
        lastSyncAt = Date.now();
        loadDatabaseData();
      }
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') syncIfStale();
    };
    const handleFocus = () => syncIfStale();
    const handleStorage = (e) => {
      if (e.key === 'smol_cms_updated_at') {
        lastSyncAt = Date.now();
        loadDatabaseData();
      }
    };

    let channel = null;
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        channel = new BroadcastChannel('smol-cms-sync');
        channel.onmessage = () => {
          lastSyncAt = Date.now();
          loadDatabaseData();
        };
      } catch {
        channel = null;
      }
    }

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', handleFocus);
    window.addEventListener('storage', handleStorage);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('storage', handleStorage);
      if (channel) channel.close();
    };
  }, [fetchAuthenticatedProfile, loadDatabaseData]);

  // Gentle real-time polling for customer reviews while tab is visible
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const pollReviews = async () => {
      if (document.visibilityState !== 'visible' || currentViewRef.current === 'admin') return;
      try {
        const res = await fetch('/api/reviews', { cache: 'no-store' });
        if (!res.ok) return;
        const fresh = await res.json();
        if (!Array.isArray(fresh)) return;
        setReviews((prev) => {
          const prevSig = prev.map((r) => `${r.id}:${r.rating}:${r.is_verified}`).join('|');
          const nextSig = fresh.map((r) => `${r.id}:${r.rating}:${r.is_verified}`).join('|');
          return prevSig === nextSig ? prev : fresh;
        });
      } catch {
        // ignore transient offline polling error
      }
    };
    const interval = setInterval(pollReviews, 20000);
    return () => clearInterval(interval);
  }, []);

  const refreshDataAndBroadcast = useCallback(async () => {
    await loadDatabaseData();
    try {
      localStorage.setItem('smol_cms_updated_at', String(Date.now()));
    } catch {
      // ignore storage errors
    }
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        const ch = new BroadcastChannel('smol-cms-sync');
        ch.postMessage({ type: 'cms-updated', at: Date.now() });
        ch.close();
      } catch {
        // ignore
      }
    }
  }, [loadDatabaseData]);

  // Wishlist actions
  const toggleWishlist = (productId) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      if (exists) {
        showToast('Removed from Wishlist');
        return prev.filter((id) => id !== productId);
      }
      showToast('Added to Wishlist ✨');
      return [...prev, productId];
    });
  };

  const isWishlisted = (productId) => wishlist.includes(productId);

  // Cart actions (strict stock quantity enforcement)
  const addToCart = (product, size = null, quantity = 1) => {
    if (!product) return false;
    const qty = Math.max(1, Number(quantity) || 1);
    const hasStockField = product.stockQuantity !== undefined && product.stockQuantity !== null;
    const maxStock = hasStockField ? Math.max(0, Number(product.stockQuantity)) : Infinity;

    if (maxStock <= 0) {
      showToast(`${product.name} is currently out of stock`);
      return false;
    }

    const totalForProductInCart = cart
      .filter((item) => item.product.id === product.id)
      .reduce((sum, item) => sum + Number(item.quantity || 0), 0);
    const remaining = maxStock - totalForProductInCart;

    if (remaining <= 0) {
      showToast(`Only ${maxStock} unit${maxStock === 1 ? '' : 's'} of ${product.name} in stock`);
      return false;
    }

    const qtyToAdd = Math.min(qty, remaining);
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.product.id === product.id && item.size === size
      );
      if (existingIndex > -1) {
        const next = [...prev];
        next[existingIndex] = {
          ...next[existingIndex],
          quantity: next[existingIndex].quantity + qtyToAdd,
        };
        return next;
      }
      return [...prev, { product, size, quantity: qtyToAdd }];
    });

    if (qtyToAdd < qty) {
      showToast(`Added ${qtyToAdd} (max ${maxStock} in stock) of ${product.name}`);
    } else {
      showToast(`Added ${product.name} to Bag`);
    }
    return true;
  };

  const updateCartQuantity = (productId, size, delta) => {
    if (delta > 0) {
      const targetItem = cart.find(
        (item) => item.product.id === productId && item.size === size
      );
      if (targetItem) {
        const hasStockField =
          targetItem.product.stockQuantity !== undefined &&
          targetItem.product.stockQuantity !== null;
        const maxStock = hasStockField
          ? Math.max(0, Number(targetItem.product.stockQuantity))
          : Infinity;
        const totalForProduct = cart
          .filter((item) => item.product.id === productId)
          .reduce((sum, item) => sum + Number(item.quantity || 0), 0);
        if (totalForProduct + delta > maxStock) {
          showToast(
            maxStock <= 0
              ? `${targetItem.product.name} is currently out of stock`
              : `Only ${maxStock} unit${maxStock === 1 ? '' : 's'} available in stock`
          );
          return;
        }
      }
    }

    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id === productId && item.size === size) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const removeFromCart = (productId, size) => {
    setCart((prev) =>
      prev.filter((item) => !(item.product.id === productId && item.size === size))
    );
    showToast('Item removed from Bag');
  };

  // Exact Cart Calculations (no forced discounts, no negative totals)
  const cartCalculations = useMemo(() => {
    const subtotal = cart.reduce(
      (acc, item) => acc + Math.round(Number(item.product.price || 0)) * Number(item.quantity || 1),
      0
    );

    let discount = 0;
    if (appliedCoupon && subtotal > 0) {
      const minOrder = Number(appliedCoupon.min_order || 0);
      if (subtotal >= minOrder) {
        const val = Number(appliedCoupon.discount_value ?? appliedCoupon.discount ?? 0);
        discount =
          appliedCoupon.discount_type === 'percent'
            ? Math.min(subtotal, Math.round((subtotal * val) / 100))
            : Math.min(subtotal, Math.round(val));
      }
    }

    const threshold = parseFloat(storeSettings.free_shipping_threshold) || 1000;
    const shipping = subtotal === 0 || subtotal >= threshold ? 0 : 99;
    const total = Math.max(0, subtotal - discount + shipping);
    const totalItems = cart.reduce((acc, item) => acc + Number(item.quantity || 1), 0);

    return { subtotal, discount, shipping, total, totalItems };
  }, [cart, appliedCoupon, storeSettings]);

  // Place order directly into DB
  const placeOrder = async ({
    customerName,
    customerEmail,
    customerPhone,
    deliveryAddress,
    paymentMethod,
    orderSource,
  }) => {
    const activeCouponCode =
      appliedCoupon && cartCalculations.discount > 0 ? appliedCoupon.code : null;

    const orderPayload = {
      customerName: customerName || user?.name || 'Guest',
      customerEmail: customerEmail || user?.email || '',
      customerPhone: customerPhone || user?.phone || '',
      deliveryAddress: deliveryAddress || userAddresses[0] || {},
      items: cart.map((i) => ({
        id: i.product.id,
        name: i.product.name,
        price: Math.round(Number(i.product.price)),
        size: i.size,
        quantity: Number(i.quantity || 1),
      })),
      couponCode: activeCouponCode,
      paymentMethod: paymentMethod || 'UPI',
      orderSource: orderSource || 'website',
    };

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(orderPayload),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setCart([]);
        setAppliedCoupon(null);
        await loadDatabaseData();
        return data;
      }
      showToast(data?.error || 'Could not place your order. Please verify stock and details.');
      return null;
    } catch {
      showToast('Unable to reach server to place order. Please try again.');
      return null;
    }
  };

  // Navigation helpers (synced with browser URL & history)
  const navigateToProduct = useCallback((product) => {
    if (!product) return;
    pendingProductIdRef.current = null;
    setSelectedProduct(product);
    setCurrentView('product');
    pushRouteUrl(buildPathForRoute('product', { productId: product.id }));
    scrollToPageTop();
  }, []);

  const navigateToCategory = useCallback((catId = 'rings') => {
    setActiveCategory(catId);
    setCurrentView('category');
    pushRouteUrl(buildPathForRoute('category', { categoryId: catId }));
    scrollToPageTop();
  }, []);

  const navigateToAccountSection = useCallback((section = null) => {
    setShowSplash(false);
    setCurrentView('account');
    setAccountSectionState(section || null);
    pushRouteUrl(buildPathForRoute('account', { accountSection: section || null }));
    scrollToPageTop();
  }, []);

  const navigateTo = useCallback((view) => {
    if (view !== 'home') {
      setShowSplash(false);
    }
    if (view === 'category') {
      setActiveCategory('all');
      setCurrentView('category');
      pushRouteUrl(buildPathForRoute('category', { categoryId: 'all' }));
      scrollToPageTop();
      return;
    }
    if (view === 'account') {
      setAccountSectionState(null);
    }
    setCurrentView(view);
    pushRouteUrl(buildPathForRoute(view));
    scrollToPageTop();
  }, []);

  const requireAuthForCheckout = useCallback(() => {
    if (user) {
      setCurrentView('checkout');
      pushRouteUrl(buildPathForRoute('checkout'));
      scrollToPageTop();
      return true;
    }
    setPostAuthView('checkout');
    showToast('Please sign in or create an account to continue to checkout');
    setAccountSectionState(null);
    setCurrentView('account');
    pushRouteUrl(buildPathForRoute('account'));
    scrollToPageTop();
    return false;
  }, [user, showToast]);

  // Validate coupon strictly against Admin-created coupons in DB
  const applyCouponCode = async (code) => {
    const cleanCode = String(code || '').trim().toUpperCase();
    if (!cleanCode) {
      showToast('Please enter a coupon code');
      return false;
    }

    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: cleanCode, subtotal: cartCalculations.subtotal }),
      });
      const data = await res.json();
      if (res.ok && data.valid && data.coupon) {
        setAppliedCoupon({ ...data.coupon, discount: data.discount });
        showToast(`Coupon ${data.coupon.code} applied: ₹${data.discount.toLocaleString('en-IN')} OFF!`);
        return true;
      }
      showToast(data.error || 'Invalid or inactive coupon code');
      return false;
    } catch {
      // Offline fallback against loaded coupons
      const match = coupons.find((c) => c.code.toUpperCase() === cleanCode && c.is_active);
      if (!match) {
        showToast('Invalid or inactive coupon code');
        return false;
      }
      if (cartCalculations.subtotal < Number(match.min_order || 0)) {
        showToast(`Minimum order ₹${Number(match.min_order).toLocaleString('en-IN')} required`);
        return false;
      }
      const disc =
        match.discount_type === 'percent'
          ? Math.min(cartCalculations.subtotal, Math.round((cartCalculations.subtotal * Number(match.discount_value)) / 100))
          : Math.min(cartCalculations.subtotal, Math.round(Number(match.discount_value)));
      setAppliedCoupon({ ...match, discount: disc });
      showToast(`Coupon ${match.code} applied: ₹${disc.toLocaleString('en-IN')} OFF!`);
      return true;
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    showToast('Coupon removed');
  };

  const finalizeExternalOrder = async () => {
    setCart([]);
    setAppliedCoupon(null);
    await loadDatabaseData();
  };

  // Auth Actions (backed by HttpOnly session cookies)
  const saveAuthSession = async (nextUser) => {
    setUser(nextUser);
    try {
      const ordRes = await fetch('/api/auth/orders', {
        cache: 'no-store',
        credentials: 'same-origin',
      });
      if (ordRes.ok) {
        const myOrders = await ordRes.json();
        if (Array.isArray(myOrders)) setUserOrders(myOrders);
      }
    } catch {
      // ignore
    }
  };

  const registerUser = async ({ email, password, phone, name }) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ email, password, phone, name }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data.error || 'Could not create account' };
      }
      await saveAuthSession(data.user);
      showToast(`Welcome to SMOL, ${data.user.name || data.user.email}!`);
      return { ok: true, user: data.user };
    } catch {
      return { ok: false, error: 'Unable to connect to server' };
    }
  };

  const loginUser = async ({ email, password }) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data.error || 'Invalid email or password' };
      }
      await saveAuthSession(data.user);
      showToast(`Welcome back, ${data.user.name || data.user.email}`);
      return { ok: true, user: data.user };
    } catch {
      return { ok: false, error: 'Unable to connect to server' };
    }
  };

  const logoutUser = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
    } catch {
      // ignore
    }
    setUser(null);
    setUserOrders([]);
    showToast('Signed out of your account');
  };

  const requestPasswordReset = async (email) => {
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      return { ok: res.ok, status: res.status, data };
    } catch {
      return { ok: false, status: 0, data: { error: 'Unable to connect to server' } };
    }
  };

  const confirmPasswordReset = async ({ email, code, newPassword }) => {
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code, newPassword }),
      });
      const data = await res.json();
      return { ok: res.ok, status: res.status, data };
    } catch {
      return { ok: false, status: 0, data: { error: 'Unable to connect to server' } };
    }
  };

  const updateUserProfile = async ({ name, phone }) => {
    if (!user) return { ok: false, error: 'Not authenticated' };
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data.error || 'Failed to update profile' };
      }
      setUser(data.user);
      showToast('Profile updated successfully');
      return { ok: true, user: data.user };
    } catch {
      return { ok: false, error: 'Unable to connect to server' };
    }
  };

  const submitWebsiteReview = async ({ rating, title, comment, location }) => {
    if (!user) {
      return { ok: false, error: 'Please sign in with a registered account to submit a review' };
    }
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating, title, comment, location }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data.error || 'Could not publish review' };
      }
      if (!data.pendingModeration) {
        setReviews((prev) => [data, ...prev.filter((r) => r.id !== data.id)]);
        refreshDataAndBroadcast();
      }
      showToast(data.message || 'Thank you! Your review is now live.');
      return { ok: true, review: data, message: data.message };
    } catch {
      return { ok: false, error: 'Unable to connect to server' };
    }
  };

  return (
    <ShopContext.Provider
      value={{
        currentView,
        setCurrentView: navigateTo,
        accountSection,
        setAccountSection: navigateToAccountSection,
        postAuthView,
        setPostAuthView,
        requireAuthForCheckout,
        activeCategory,
        setActiveCategory: navigateToCategory,
        selectedProduct,
        setSelectedProduct: navigateToProduct,
        products,
        categories,
        banners,
        coupons,
        orders,
        reviews,
        storeSettings,
        refreshData: refreshDataAndBroadcast,
        wishlist,
        toggleWishlist,
        isWishlisted,
        cart,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        cartCalculations,
        appliedCoupon,
        applyCouponCode,
        removeCoupon,
        placeOrder,
        finalizeExternalOrder,
        selectedAddressId,
        setSelectedAddressId,
        userAddresses,
        setUserAddresses,
        isMobileMenuOpen,
        setIsMobileMenuOpen,
        isSearchOpen,
        setIsSearchOpen,
        searchQuery,
        setSearchQuery,
        toastMessage,
        showToast,
        user,
        authLoading,
        userOrders,
        registerUser,
        loginUser,
        logoutUser,
        requestPasswordReset,
        confirmPasswordReset,
        updateUserProfile,
        submitWebsiteReview,
        showSplash,
        setShowSplash,
        triggerSplash,
        isLoading,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
}

// oxlint-disable-next-line react/only-export-components
export function useShop() {
  const context = useContext(ShopContext);
  if (!context) {
    throw new Error('useShop must be used within a ShopProvider');
  }
  return context;
}
