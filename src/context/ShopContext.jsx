import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { MOCK_USER, INITIAL_CART_ITEMS } from '../data/mockData';

const ShopContext = createContext();

export function ShopProvider({ children }) {
  // Navigation State
  const [currentView, setCurrentView] = useState('home'); // home | category | product | cart | checkout | account | wishlist | admin
  const [activeCategory, setActiveCategory] = useState('rings');
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Live Database States
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [banners, setBanners] = useState([]);
  const [orders, setOrders] = useState([]);
  const [storeSettings, setStoreSettings] = useState({
    coupon_code: 'SMOL600',
    coupon_discount: '600',
    free_shipping_threshold: '1000',
    store_name: 'SMOL — Beauty Beyond Trends',
  });
  const [isLoading, setIsLoading] = useState(true);

  // UI States
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState(null);

  // E-commerce cart & wishlist
  const [wishlist, setWishlist] = useState(['classic-solitaire-ring', 'floral-drop-earrings']);
  const [cart, setCart] = useState(INITIAL_CART_ITEMS);
  const [appliedCoupon, setAppliedCoupon] = useState({ code: 'SMOL600', discount: 600 });
  const [selectedAddressId, setSelectedAddressId] = useState('addr-1');
  const [userAddresses, setUserAddresses] = useState(MOCK_USER.addresses);

  // Toast Helper
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  };

  // Fetch all live database data
  const loadDatabaseData = async () => {
    try {
      const [prodsRes, catsRes, bansRes, setsRes, ordsRes] = await Promise.all([
        fetch('/api/products').then((r) => r.json()).catch(() => []),
        fetch('/api/categories').then((r) => r.json()).catch(() => []),
        fetch('/api/banners').then((r) => r.json()).catch(() => []),
        fetch('/api/settings').then((r) => r.json()).catch(() => ({})),
        fetch('/api/orders').then((r) => r.json()).catch(() => []),
      ]);

      if (Array.isArray(prodsRes) && prodsRes.length > 0) {
        setProducts(prodsRes);
        if (!selectedProduct) setSelectedProduct(prodsRes[0]);
      }
      if (Array.isArray(catsRes) && catsRes.length > 0) setCategories(catsRes);
      if (Array.isArray(bansRes) && bansRes.length > 0) setBanners(bansRes);
      if (setsRes && Object.keys(setsRes).length > 0) {
        setStoreSettings(setsRes);
        if (setsRes.coupon_code && setsRes.coupon_discount) {
          setAppliedCoupon({
            code: setsRes.coupon_code,
            discount: parseFloat(setsRes.coupon_discount) || 600,
          });
        }
      }
      if (Array.isArray(ordsRes)) setOrders(ordsRes);
    } catch (err) {
      console.error('Failed to load DB data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDatabaseData();
  }, []);

  // Wishlist actions
  const toggleWishlist = (productId) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      if (exists) {
        showToast('Removed from Wishlist');
        return prev.filter((id) => id !== productId);
      } else {
        showToast('Added to Wishlist ✨');
        return [...prev, productId];
      }
    });
  };

  const isWishlisted = (productId) => wishlist.includes(productId);

  // Cart actions
  const addToCart = (product, size = null, quantity = 1) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.product.id === product.id && item.size === size
      );
      if (existingIndex > -1) {
        const next = [...prev];
        next[existingIndex].quantity += quantity;
        return next;
      } else {
        return [...prev, { product, size, quantity }];
      }
    });
    showToast(`Added ${product.name} to Bag`);
  };

  const updateCartQuantity = (productId, size, delta) => {
    setCart((prev) => {
      return prev
        .map((item) => {
          if (item.product.id === productId && item.size === size) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean);
    });
  };

  const removeFromCart = (productId, size) => {
    setCart((prev) =>
      prev.filter((item) => !(item.product.id === productId && item.size === size))
    );
    showToast('Item removed from Bag');
  };

  // Cart calculations
  const cartCalculations = useMemo(() => {
    const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
    const discount = appliedCoupon ? Math.min(appliedCoupon.discount, subtotal) : 0;
    const threshold = parseFloat(storeSettings.free_shipping_threshold) || 1000;
    const shipping = subtotal >= threshold || subtotal === 0 ? 0 : 99;
    const total = Math.max(0, subtotal - discount + shipping);
    const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
    return { subtotal, discount, shipping, total, totalItems };
  }, [cart, appliedCoupon, storeSettings]);

  // Place order directly into the database
  const placeOrder = async ({ customerName, customerEmail, customerPhone, deliveryAddress, paymentMethod }) => {
    try {
      const payload = {
        customerName: customerName || MOCK_USER.name,
        customerEmail: customerEmail || MOCK_USER.email,
        customerPhone: customerPhone || MOCK_USER.phone,
        deliveryAddress: deliveryAddress || userAddresses[0],
        items: cart.map((i) => ({
          product: { id: i.product.id, name: i.product.name, price: i.product.price },
          size: i.size,
          quantity: i.quantity,
        })),
        subtotal: cartCalculations.subtotal,
        discount: cartCalculations.discount,
        shipping: cartCalculations.shipping,
        total: cartCalculations.total,
        paymentMethod: paymentMethod || 'UPI / GPay',
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error('Order placement failed');
      const savedOrder = await res.json();

      // Clear cart
      setCart([]);
      loadDatabaseData(); // refresh orders & stock count
      return savedOrder;
    } catch (err) {
      console.error('Order error:', err);
      showToast('Error placing order');
      return null;
    }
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

  const applyCouponCode = (code) => {
    const activeCode = storeSettings.coupon_code || 'SMOL600';
    const activeDisc = parseFloat(storeSettings.coupon_discount) || 600;

    if (code.toUpperCase() === activeCode.toUpperCase()) {
      setAppliedCoupon({ code: activeCode.toUpperCase(), discount: activeDisc });
      showToast(`Coupon applied: ₹${activeDisc} OFF!`);
      return true;
    } else {
      showToast('Invalid Coupon Code');
      return false;
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    showToast('Coupon removed');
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
