import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  PRODUCTS,
  CATEGORIES,
  INITIAL_BANNERS,
  INITIAL_SETTINGS,
  MOCK_USER,
  INITIAL_CART_ITEMS,
} from '../data/mockData';

const ShopContext = createContext();

export function ShopProvider({ children }) {
  // Navigation State
  const [currentView, setCurrentView] = useState('home'); // home | category | product | cart | checkout | account | wishlist | admin
  const [activeCategory, setActiveCategory] = useState('rings');
  const [selectedProduct, setSelectedProduct] = useState(PRODUCTS[0]);

  // Data States
  const [products, setProducts] = useState(PRODUCTS);
  const [categories, setCategories] = useState(CATEGORIES);
  const [banners, setBanners] = useState(INITIAL_BANNERS);
  const [coupons, setCoupons] = useState([]);
  const [orders, setOrders] = useState([]);
  const [storeSettings, setStoreSettings] = useState(INITIAL_SETTINGS);
  const [isLoading, setIsLoading] = useState(false);

  // UI States
  const [showSplash, setShowSplash] = useState(true);
  const triggerSplash = () => setShowSplash(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState(null);

  // E-commerce cart & wishlist (Zero forced coupons!)
  const [wishlist, setWishlist] = useState(['classic-solitaire-ring', 'floral-drop-earrings']);
  const [cart, setCart] = useState(INITIAL_CART_ITEMS);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [selectedAddressId, setSelectedAddressId] = useState('addr-1');
  const [userAddresses, setUserAddresses] = useState(MOCK_USER.addresses);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  };

  const loadDatabaseData = async () => {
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

      const [prodsRes, catsRes, bansRes, setsRes, ordsRes, cpnsRes] = await Promise.all([
        fetchJson('/api/products'),
        fetchJson('/api/categories'),
        fetchJson('/api/banners'),
        fetchJson('/api/settings'),
        fetchJson('/api/orders'),
        fetchJson('/api/coupons'),
      ]);

      if (Array.isArray(prodsRes)) {
        setProducts(prodsRes);
        setSelectedProduct((prev) => {
          if (!prev) return prodsRes[0] || null;
          return prodsRes.find((p) => p.id === prev.id) || prodsRes[0] || prev;
        });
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
      if (Array.isArray(ordsRes)) {
        setOrders(ordsRes);
      }
      if (Array.isArray(cpnsRes)) {
        setCoupons(cpnsRes);
      }
    } catch (err) {
      console.warn('API sync silent fallback to built-in catalogue:', err);
    }
  };

  useEffect(() => {
    loadDatabaseData();
    let lastSyncAt = Date.now();
    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && Date.now() - lastSyncAt > 15000) {
        lastSyncAt = Date.now();
        loadDatabaseData();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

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

  // Cart actions
  const addToCart = (product, size = null, quantity = 1) => {
    const qty = Math.max(1, Number(quantity) || 1);
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.product.id === product.id && item.size === size
      );
      if (existingIndex > -1) {
        const next = [...prev];
        next[existingIndex] = { ...next[existingIndex], quantity: next[existingIndex].quantity + qty };
        return next;
      }
      return [...prev, { product, size, quantity: qty }];
    });
    showToast(`Added ${product.name} to Bag`);
  };

  const updateCartQuantity = (productId, size, delta) => {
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
      customerName: customerName || MOCK_USER.name,
      customerEmail: customerEmail || MOCK_USER.email,
      customerPhone: customerPhone || MOCK_USER.phone,
      deliveryAddress: deliveryAddress || userAddresses[0],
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
        body: JSON.stringify(orderPayload),
      });

      if (res.ok) {
        const saved = await res.json();
        setCart([]);
        setAppliedCoupon(null);
        await loadDatabaseData();
        return saved;
      }
    } catch {
      // Offline fallback
    }

    const fallbackOrder = {
      id: 'SMOL-' + Math.floor(1000 + Math.random() * 9000),
      customer_name: orderPayload.customerName,
      customer_email: orderPayload.customerEmail,
      customer_phone: orderPayload.customerPhone,
      deliveryAddress: orderPayload.deliveryAddress,
      items: orderPayload.items,
      subtotal: cartCalculations.subtotal,
      discount: cartCalculations.discount,
      shipping: cartCalculations.shipping,
      total: cartCalculations.total,
      payment_method: orderPayload.paymentMethod,
      status: 'Confirmed',
      created_at: new Date().toISOString(),
    };
    setOrders((prev) => [fallbackOrder, ...prev]);
    setCart([]);
    setAppliedCoupon(null);
    return fallbackOrder;
  };

  // Navigation helpers
  const navigateToProduct = (product) => {
    setSelectedProduct(product);
    setCurrentView('product');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToCategory = (catId = 'rings') => {
    setActiveCategory(catId);
    setCurrentView('category');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateTo = (view) => {
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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

  return (
    <ShopContext.Provider
      value={{
        currentView,
        setCurrentView: navigateTo,
        activeCategory,
        setActiveCategory: navigateToCategory,
        selectedProduct,
        setSelectedProduct: navigateToProduct,
        products,
        categories,
        banners,
        coupons,
        orders,
        storeSettings,
        refreshData: loadDatabaseData,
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
        user: MOCK_USER,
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

export function useShop() {
  const context = useContext(ShopContext);
  if (!context) {
    throw new Error('useShop must be used within a ShopProvider');
  }
  return context;
}
