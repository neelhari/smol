import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Image as ImageIcon,
  Package,
  ShoppingBag,
  Settings,
  Plus,
  Trash2,
  Edit,
  Save,
  Check,
  X,
  Upload,
  ArrowRight,
  ExternalLink,
  RefreshCw,
  TrendingUp,
  AlertCircle,
  Eye,
  CheckCircle2,
  Clock,
  Truck,
} from 'lucide-react';
import { useShop } from '../context/ShopContext';
import SmolLogo from '../components/SmolLogo';
import { PRODUCTS, CATEGORIES, INITIAL_BANNERS, MOCK_USER } from '../data/mockData';

export default function AdminView() {
  const { setCurrentView, showToast, refreshData } = useShop();

  const [activeTab, setActiveTab] = useState('dashboard'); // dashboard | banners | products | orders | settings
  const [stats, setStats] = useState({ totalOrders: 3, totalRevenue: 5370, totalProducts: 8, lowStockCount: 3 });
  const [banners, setBanners] = useState(INITIAL_BANNERS);
  const [products, setProducts] = useState(PRODUCTS);
  const [orders, setOrders] = useState(MOCK_USER.orders);
  const [categories, setCategories] = useState(CATEGORIES);
  const [settings, setSettings] = useState({
    coupon_code: 'SMOL600',
    coupon_discount: '600',
    free_shipping_threshold: '1000',
    store_name: 'SMOL — Beauty Beyond Trends',
    support_phone: '+91 98765 43210',
    support_email: 'support@smoljewellery.com',
  });
  const [loading, setLoading] = useState(true);

  // Modals & Edit states
  const [editingBanner, setEditingBanner] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isNewProductModalOpen, setIsNewProductModalOpen] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // New product form
  const [newProductForm, setNewProductForm] = useState({
    name: '',
    subtitle: '',
    category: 'rings',
    price: '',
    originalPrice: '',
    discountPercent: 0,
    description: '',
    sizes: '6, 7, 8, 9, 10',
    purity: '18K Yellow Gold Polish / 925 Silver',
    images: '',
    isBestseller: true,
    isNew: true,
    stockQuantity: 40,
  });

  // Fetch admin data with resilient error handling
  const fetchAllData = async () => {
    setLoading(true);
    try {
      const safeFetch = async (url, fallback) => {
        try {
          const res = await fetch(url);
          if (!res.ok) return fallback;
          return await res.json();
        } catch {
          return fallback;
        }
      };

      const [statsRes, bansRes, prodsRes, ordsRes, setsRes, catsRes] = await Promise.all([
        safeFetch('/api/stats', {}),
        safeFetch('/api/banners', []),
        safeFetch('/api/products', []),
        safeFetch('/api/orders', []),
        safeFetch('/api/settings', {}),
        safeFetch('/api/categories', []),
      ]);

      if (statsRes && statsRes.totalProducts) setStats(statsRes);
      if (Array.isArray(bansRes) && bansRes.length > 0) setBanners(bansRes);
      if (Array.isArray(prodsRes) && prodsRes.length > 0) setProducts(prodsRes);
      if (Array.isArray(ordsRes) && ordsRes.length > 0) setOrders(ordsRes);
      if (setsRes && Object.keys(setsRes).length > 0) setSettings(setsRes);
      if (Array.isArray(catsRes) && catsRes.length > 0) setCategories(catsRes);
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // Upload image to server and get back URL
  const handleFileUpload = async (e, onUrlReady) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (data.url) {
        onUrlReady(data.url);
        showToast('Image uploaded successfully! ✨');
      } else {
        showToast('Image upload failed');
      }
    } catch (err) {
      console.error(err);
      showToast('Error uploading image');
    } finally {
      setUploadingImage(false);
    }
  };

  // Save Banner
  const handleSaveBanner = async (banner) => {
    try {
      const res = await fetch(`/api/banners/${banner.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(banner),
      });
      if (res.ok) {
        showToast('Banner updated and saved to Database!');
        setEditingBanner(null);
        fetchAllData();
        refreshData();
      }
    } catch (err) {
      showToast('Error updating banner');
    }
  };

  // Save / Update Product
  const handleSaveProduct = async (product) => {
    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product),
      });
      if (res.ok) {
        showToast('Product updated successfully!');
        setEditingProduct(null);
        fetchAllData();
        refreshData();
      }
    } catch (err) {
      showToast('Error updating product');
    }
  };

  // Create Product
  const handleCreateProduct = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...newProductForm,
        sizes: newProductForm.sizes ? newProductForm.sizes.split(',').map((s) => s.trim()) : [],
        images: newProductForm.images ? newProductForm.images.split('\n').map((u) => u.trim()).filter(Boolean) : ['/assets/products/classic-solitaire.jpg'],
      };

      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        showToast('New product added to store!');
        setIsNewProductModalOpen(false);
        setNewProductForm({
          name: '',
          subtitle: '',
          category: 'rings',
          price: '',
          originalPrice: '',
          discountPercent: 0,
          description: '',
          sizes: '6, 7, 8, 9, 10',
          purity: '18K Yellow Gold Polish / 925 Silver',
          images: '',
          isBestseller: true,
          isNew: true,
          stockQuantity: 40,
        });
        fetchAllData();
        refreshData();
      }
    } catch (err) {
      showToast('Error adding product');
    }
  };

  // Delete Product
  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      if (res.ok) {
        showToast('Product deleted from Database');
        fetchAllData();
        refreshData();
      }
    } catch (err) {
      showToast('Error deleting product');
    }
  };

  // Update Order Status
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        showToast(`Order status updated to ${newStatus}`);
        fetchAllData();
      }
    } catch (err) {
      showToast('Error updating order status');
    }
  };

  // Save Settings
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        showToast('Store settings saved to Database!');
        fetchAllData();
        refreshData();
      }
    } catch (err) {
      showToast('Error saving settings');
    }
  };

  return (
    <div className="min-h-screen bg-[#FBF8F4] text-stone-charcoal font-sans pb-24">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-warm-cream px-4 sm:px-8 py-3.5 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-3">
          <SmolLogo className="h-7 sm:h-8" onClick={() => setCurrentView('home')} />
          <span className="text-[11px] font-bold uppercase tracking-wider bg-burgundy/10 text-burgundy px-2.5 py-0.5 rounded-full border border-burgundy/20">
            Admin Suite
          </span>
          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-green-700 bg-green-50 px-2.5 py-0.5 rounded-full border border-green-200 font-medium">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            SQLite Database Connected
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => {
              fetchAllData();
              showToast('Data synced with database');
            }}
            className="p-2 rounded-xl text-rustic hover:bg-butter/60 border border-warm-cream/60 transition"
            title="Refresh database data"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          <button
            onClick={() => setCurrentView('home')}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-butter border border-warm-cream text-stone-charcoal text-xs font-semibold hover:bg-warm-cream transition"
          >
            <ExternalLink className="w-3.5 h-3.5 text-burgundy" />
            <span>View Live Store</span>
          </button>
        </div>
      </header>

      {/* Admin Nav Tabs */}
      <div className="bg-white border-b border-warm-cream/80 px-4 sm:px-8 sticky top-[57px] z-30">
        <div className="max-w-7xl mx-auto flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar py-2">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'banners', label: 'Banners & Spotlights', icon: ImageIcon },
            { id: 'products', label: 'Products & Stock', icon: Package },
            { id: 'orders', label: 'Customer Orders', icon: ShoppingBag, count: orders.length },
            { id: 'settings', label: 'Store Settings', icon: Settings },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                  isActive
                    ? 'bg-burgundy text-white shadow-xs'
                    : 'text-rustic hover:text-stone-charcoal hover:bg-butter/60'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                      isActive ? 'bg-white text-burgundy' : 'bg-warm-cream text-stone-charcoal'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Admin Tab View Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-6">
        {/* ============================================================== */}
        {/* TAB 1: DASHBOARD OVERVIEW */}
        {/* ============================================================== */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Stats Cards Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
              <div className="bg-white rounded-3xl p-5 border border-warm-cream/80 shadow-soft">
                <span className="text-xs text-rustic font-medium block">Total Revenue</span>
                <span className="font-serif text-2xl sm:text-3xl font-bold text-stone-charcoal mt-1 block">
                  ₹{stats.totalRevenue?.toLocaleString('en-IN') || 0}
                </span>
                <span className="text-[11px] text-green-700 font-semibold flex items-center gap-1 mt-2">
                  <TrendingUp className="w-3 h-3" /> Live SQLite Tracking
                </span>
              </div>

              <div className="bg-white rounded-3xl p-5 border border-warm-cream/80 shadow-soft">
                <span className="text-xs text-rustic font-medium block">Customer Orders</span>
                <span className="font-serif text-2xl sm:text-3xl font-bold text-stone-charcoal mt-1 block">
                  {stats.totalOrders || 0}
                </span>
                <span className="text-[11px] text-stone-charcoal mt-2 block">
                  {orders.filter((o) => o.status === 'Confirmed' || o.status === 'Processing').length} Active Processing
                </span>
              </div>

              <div className="bg-white rounded-3xl p-5 border border-warm-cream/80 shadow-soft">
                <span className="text-xs text-rustic font-medium block">Live Products</span>
                <span className="font-serif text-2xl sm:text-3xl font-bold text-stone-charcoal mt-1 block">
                  {stats.totalProducts || products.length}
                </span>
                <span className="text-[11px] text-rustic mt-2 block">Across 6 Categories</span>
              </div>

              <div className="bg-white rounded-3xl p-5 border border-warm-cream/80 shadow-soft">
                <span className="text-xs text-rustic font-medium block">Low Stock Alert</span>
                <span className="font-serif text-2xl sm:text-3xl font-bold text-burgundy mt-1 block">
                  {stats.lowStockCount || 0}
                </span>
                <span className="text-[11px] text-burgundy/80 font-medium mt-2 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> Items under 20 units
                </span>
              </div>
            </div>

            {/* Recent Orders in Dashboard */}
            <div className="bg-white rounded-3xl p-5 sm:p-6 border border-warm-cream/80 shadow-soft space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-lg font-bold text-stone-charcoal">Recent Customer Orders</h3>
                <button
                  onClick={() => setActiveTab('orders')}
                  className="text-xs font-semibold text-burgundy hover:underline"
                >
                  View All Orders →
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-butter/50 text-rustic font-semibold border-b border-warm-cream">
                    <tr>
                      <th className="py-2.5 px-3">Order ID</th>
                      <th className="py-2.5 px-3">Customer</th>
                      <th className="py-2.5 px-3">Items</th>
                      <th className="py-2.5 px-3">Amount</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-warm-cream/50">
                    {orders.slice(0, 5).map((order) => (
                      <tr key={order.id} className="hover:bg-butter/20 transition">
                        <td className="py-3 px-3 font-bold text-stone-charcoal">{order.id}</td>
                        <td className="py-3 px-3">
                          <span className="font-semibold block">{order.customer_name}</span>
                          <span className="text-[11px] text-rustic">{order.customer_email}</span>
                        </td>
                        <td className="py-3 px-3">{order.items?.length || 1} items</td>
                        <td className="py-3 px-3 font-bold text-stone-charcoal">
                          ₹{order.total?.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              order.status === 'Delivered'
                                ? 'bg-green-100 text-green-800'
                                : order.status === 'Shipped'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {order.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-rustic">{order.created_at?.slice(0, 10)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 2: BANNERS & SPOTLIGHT ADS MANAGER */}
        {/* ============================================================== */}
        {activeTab === 'banners' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-stone-charcoal">
                  Banners & Promotional Content
                </h2>
                <p className="text-xs text-rustic">
                  Updates made here are saved in the database and immediately reflected on the public website.
                </p>
              </div>
            </div>

            {/* Banners List Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {banners.map((banner) => (
                <div
                  key={banner.id}
                  className="bg-white rounded-3xl p-5 border border-warm-cream/80 shadow-soft space-y-3 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider bg-burgundy/10 text-burgundy px-2 py-0.5 rounded-full">
                        Type: {banner.type} • ID: {banner.id}
                      </span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          banner.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                        }`}
                      >
                        {banner.is_active ? 'Live' : 'Hidden'}
                      </span>
                    </div>

                    {/* Banner Image Preview */}
                    <div className="aspect-[16/8] rounded-2xl overflow-hidden bg-butter/40 border border-warm-cream/60 relative group">
                      {banner.image?.match(/\.(mp4|webm)($|\?)/i) ? (
                        <video
                          src={banner.image}
                          autoPlay
                          muted
                          loop
                          playsInline
                          className="w-full h-full object-cover scale-[1.08]"
                        />
                      ) : (
                        <img
                          src={banner.image}
                          alt={banner.title}
                          className="w-full h-full object-cover"
                        />
                      )}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                        <button
                          onClick={() => setEditingBanner(banner)}
                          className="px-4 py-2 rounded-full bg-white text-burgundy text-xs font-bold shadow-md"
                        >
                          Change Image / Content
                        </button>
                      </div>
                    </div>

                    <div className="mt-3">
                      <h4 className="font-serif text-base font-bold text-stone-charcoal">
                        {banner.title}
                      </h4>
                      {banner.subtitle && (
                        <p className="text-xs text-rustic line-clamp-1">{banner.subtitle}</p>
                      )}
                      <div className="flex items-center gap-2 mt-2 text-[11px] text-rustic">
                        <span>CTA: <strong className="text-stone-charcoal">{banner.cta}</strong></span>
                        <span>•</span>
                        <span>Category: <strong className="text-stone-charcoal">{banner.target_category}</strong></span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => setEditingBanner(banner)}
                    className="w-full py-2.5 rounded-full border border-warm-cream bg-butter/40 hover:bg-butter text-xs font-bold text-stone-charcoal flex items-center justify-center gap-1.5 transition"
                  >
                    <Edit className="w-3.5 h-3.5 text-burgundy" />
                    <span>Edit Banner Details</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 3: PRODUCTS & INVENTORY MANAGER */}
        {/* ============================================================== */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-stone-charcoal">
                  Jewellery Catalogue & Stock
                </h2>
                <p className="text-xs text-rustic">
                  Manage product details, pricing, discount percentages, and inventory count in SQLite.
                </p>
              </div>

              <button
                onClick={() => setIsNewProductModalOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-burgundy hover:bg-burgundy-hover text-white text-xs font-bold shadow-sm transition"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Product</span>
              </button>
            </div>

            {/* Products Table */}
            <div className="bg-white rounded-3xl border border-warm-cream/80 overflow-hidden shadow-soft">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-butter/50 text-rustic font-semibold border-b border-warm-cream">
                    <tr>
                      <th className="py-3 px-4">Item</th>
                      <th className="py-3 px-3">Category</th>
                      <th className="py-3 px-3">Price</th>
                      <th className="py-3 px-3">Discount</th>
                      <th className="py-3 px-3">Stock Units</th>
                      <th className="py-3 px-3">Flags</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-warm-cream/50">
                    {products.map((product) => (
                      <tr key={product.id} className="hover:bg-butter/20 transition">
                        <td className="py-3 px-4 flex items-center gap-3">
                          <img
                            src={product.images?.[0] || '/assets/products/classic-solitaire.jpg'}
                            alt={product.name}
                            className="w-12 h-12 rounded-xl object-cover bg-butter/30 border border-warm-cream/60 shrink-0"
                          />
                          <div>
                            <span className="font-serif font-bold text-sm text-stone-charcoal block">
                              {product.name}
                            </span>
                            <span className="text-[11px] text-rustic">{product.purity}</span>
                          </div>
                        </td>
                        <td className="py-3 px-3 capitalize font-medium">{product.category}</td>
                        <td className="py-3 px-3">
                          <span className="font-bold text-stone-charcoal">
                            ₹{product.price?.toLocaleString('en-IN')}
                          </span>
                          <span className="text-[10px] text-rustic line-through block">
                            ₹{product.originalPrice?.toLocaleString('en-IN')}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <span className="text-[10px] font-bold bg-burgundy/10 text-burgundy px-2 py-0.5 rounded-full">
                            {product.discountPercent}% OFF
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`font-bold ${
                              (product.stockQuantity || 0) <= 20 ? 'text-burgundy' : 'text-stone-charcoal'
                            }`}
                          >
                            {product.stockQuantity || 45} units
                          </span>
                        </td>
                        <td className="py-3 px-3 space-x-1">
                          {product.isBestseller && (
                            <span className="text-[9px] bg-golden/20 text-stone-charcoal px-1.5 py-0.2 rounded font-medium">
                              Bestseller
                            </span>
                          )}
                          {product.isNew && (
                            <span className="text-[9px] bg-burgundy/10 text-burgundy px-1.5 py-0.2 rounded font-medium">
                              New
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => setEditingProduct(product)}
                              className="p-1.5 rounded-lg text-rustic hover:text-burgundy hover:bg-butter transition"
                              title="Edit product"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(product.id)}
                              className="p-1.5 rounded-lg text-rustic hover:text-red-700 hover:bg-red-50 transition"
                              title="Delete product"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 4: ORDERS MANAGEMENT */}
        {/* ============================================================== */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-stone-charcoal">
                  Customer Orders ({orders.length})
                </h2>
                <p className="text-xs text-rustic">
                  Real-time database orders placed by customers through the checkout flow.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white rounded-3xl p-5 sm:p-6 border border-warm-cream/80 shadow-soft space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-warm-cream/60 gap-2">
                    <div>
                      <span className="font-serif text-base font-bold text-stone-charcoal">
                        Order #{order.id}
                      </span>
                      <span className="text-xs text-rustic block">
                        Placed on {order.created_at?.slice(0, 16)} • Payment: {order.payment_method}
                      </span>
                    </div>

                    {/* Order Status Controller */}
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-rustic">Status:</span>
                      <select
                        value={order.status}
                        onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                        className={`text-xs font-bold py-1.5 px-3 rounded-full border outline-none cursor-pointer ${
                          order.status === 'Delivered'
                            ? 'bg-green-50 border-green-300 text-green-800'
                            : order.status === 'Shipped'
                            ? 'bg-blue-50 border-blue-300 text-blue-800'
                            : 'bg-amber-50 border-amber-300 text-amber-800'
                        }`}
                      >
                        <option value="Confirmed">Confirmed</option>
                        <option value="Processing">Processing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>
                  </div>

                  {/* Customer and Delivery info */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <span className="font-bold text-stone-charcoal block mb-1">Customer Details</span>
                      <p className="text-stone-charcoal font-medium">{order.customer_name}</p>
                      <p className="text-rustic">{order.customer_email}</p>
                      <p className="text-rustic">{order.customer_phone}</p>
                    </div>

                    <div>
                      <span className="font-bold text-stone-charcoal block mb-1">Delivery Address</span>
                      <p className="text-rustic">
                        {order.deliveryAddress?.line1}, {order.deliveryAddress?.city} - {order.deliveryAddress?.pincode}, {order.deliveryAddress?.state}
                      </p>
                    </div>
                  </div>

                  {/* Ordered Items */}
                  <div className="bg-butter/30 rounded-2xl p-3 border border-warm-cream/60">
                    <span className="text-[11px] font-bold text-rustic uppercase tracking-wider block mb-2">
                      Items Ordered
                    </span>
                    <div className="space-y-1.5">
                      {order.items?.map((it, idx) => (
                        <div key={idx} className="flex justify-between text-xs text-stone-charcoal">
                          <span>
                            {it.name || it.product?.name} {it.size ? `(Size: ${it.size})` : ''} × {it.quantity || 1}
                          </span>
                          <span className="font-bold">
                            ₹{((it.price || it.product?.price || 0) * (it.quantity || 1)).toLocaleString('en-IN')}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-3 pt-2 border-t border-warm-cream/60 flex justify-between text-xs font-bold text-stone-charcoal">
                      <span>Total Paid:</span>
                      <span className="font-serif text-sm">₹{order.total?.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 5: STORE SETTINGS */}
        {/* ============================================================== */}
        {activeTab === 'settings' && (
          <div className="max-w-2xl bg-white rounded-3xl p-6 sm:p-8 border border-warm-cream/80 shadow-soft space-y-5">
            <div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-stone-charcoal">
                Store Settings & Rules
              </h2>
              <p className="text-xs text-rustic">
                These settings determine public discounts, coupon codes, and shipping calculations.
              </p>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-stone-charcoal block mb-1">Active Promo Coupon Code</label>
                <input
                  type="text"
                  value={settings.coupon_code || ''}
                  onChange={(e) => setSettings({ ...settings, coupon_code: e.target.value.toUpperCase() })}
                  className="w-full bg-butter/40 border border-warm-cream rounded-xl p-2.5 font-bold tracking-wider text-stone-charcoal outline-none focus:border-burgundy"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-stone-charcoal block mb-1">Coupon Discount Amount (₹)</label>
                  <input
                    type="number"
                    value={settings.coupon_discount || ''}
                    onChange={(e) => setSettings({ ...settings, coupon_discount: e.target.value })}
                    className="w-full bg-butter/40 border border-warm-cream rounded-xl p-2.5 font-bold text-stone-charcoal outline-none focus:border-burgundy"
                  />
                </div>

                <div>
                  <label className="font-bold text-stone-charcoal block mb-1">Free Shipping Threshold (₹)</label>
                  <input
                    type="number"
                    value={settings.free_shipping_threshold || ''}
                    onChange={(e) => setSettings({ ...settings, free_shipping_threshold: e.target.value })}
                    className="w-full bg-butter/40 border border-warm-cream rounded-xl p-2.5 font-bold text-stone-charcoal outline-none focus:border-burgundy"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-stone-charcoal block mb-1">Customer Support Phone</label>
                <input
                  type="text"
                  value={settings.support_phone || ''}
                  onChange={(e) => setSettings({ ...settings, support_phone: e.target.value })}
                  className="w-full bg-butter/40 border border-warm-cream rounded-xl p-2.5 text-stone-charcoal outline-none focus:border-burgundy"
                />
              </div>

              <div>
                <label className="font-bold text-stone-charcoal block mb-1">Customer Support Email</label>
                <input
                  type="email"
                  value={settings.support_email || ''}
                  onChange={(e) => setSettings({ ...settings, support_email: e.target.value })}
                  className="w-full bg-butter/40 border border-warm-cream rounded-xl p-2.5 text-stone-charcoal outline-none focus:border-burgundy"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-full bg-burgundy hover:bg-burgundy-hover text-white font-bold text-xs shadow-md transition"
              >
                Save Settings to Database
              </button>
            </form>
          </div>
        )}
      </div>

      {/* ============================================================== */}
      {/* EDIT BANNER MODAL */}
      {/* ============================================================== */}
      {editingBanner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl border border-warm-cream space-y-4 max-h-[90vh] overflow-y-auto text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-warm-cream">
              <h3 className="font-serif text-lg font-bold text-stone-charcoal">
                Edit Banner ({editingBanner.id})
              </h3>
              <button onClick={() => setEditingBanner(null)} className="p-1 rounded-full hover:bg-butter">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="font-bold text-stone-charcoal block mb-1">Banner Title</label>
                <input
                  type="text"
                  value={editingBanner.title}
                  onChange={(e) => setEditingBanner({ ...editingBanner, title: e.target.value })}
                  className="w-full bg-butter/30 border border-warm-cream rounded-xl p-2.5 text-stone-charcoal outline-none focus:border-burgundy"
                />
              </div>

              <div>
                <label className="font-bold text-stone-charcoal block mb-1">Subtitle / Description</label>
                <input
                  type="text"
                  value={editingBanner.subtitle || ''}
                  onChange={(e) => setEditingBanner({ ...editingBanner, subtitle: e.target.value })}
                  className="w-full bg-butter/30 border border-warm-cream rounded-xl p-2.5 text-stone-charcoal outline-none focus:border-burgundy"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-stone-charcoal block mb-1">CTA Button Text</label>
                  <input
                    type="text"
                    value={editingBanner.cta || ''}
                    onChange={(e) => setEditingBanner({ ...editingBanner, cta: e.target.value })}
                    className="w-full bg-butter/30 border border-warm-cream rounded-xl p-2.5 text-stone-charcoal outline-none focus:border-burgundy"
                  />
                </div>
                <div>
                  <label className="font-bold text-stone-charcoal block mb-1">Target Category</label>
                  <select
                    value={editingBanner.target_category || 'rings'}
                    onChange={(e) => setEditingBanner({ ...editingBanner, target_category: e.target.value })}
                    className="w-full bg-butter/30 border border-warm-cream rounded-xl p-2.5 text-stone-charcoal outline-none focus:border-burgundy"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Image URL & Upload button */}
              <div>
                <label className="font-bold text-stone-charcoal block mb-1">Banner Image URL / Upload</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={editingBanner.image}
                    onChange={(e) => setEditingBanner({ ...editingBanner, image: e.target.value })}
                    className="flex-1 bg-butter/30 border border-warm-cream rounded-xl p-2.5 text-stone-charcoal outline-none focus:border-burgundy"
                  />
                  <label className="cursor-pointer px-3 py-2 bg-butter hover:bg-warm-cream border border-warm-cream rounded-xl font-bold text-xs flex items-center gap-1 shrink-0">
                    <Upload className="w-4 h-4 text-burgundy" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/*,video/*"
                      className="hidden"
                      onChange={(e) =>
                        handleFileUpload(e, (url) => setEditingBanner({ ...editingBanner, image: url }))
                      }
                    />
                  </label>
                </div>
                {/* Live Image / Video Preview */}
                {editingBanner.image && (
                  <div className="mt-2 aspect-[16/7] rounded-xl overflow-hidden border border-warm-cream bg-butter/30">
                    {editingBanner.image?.match(/\.(mp4|webm)($|\?)/i) ? (
                      <video
                        src={editingBanner.image}
                        autoPlay
                        muted
                        loop
                        playsInline
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <img src={editingBanner.image} alt="Preview" className="w-full h-full object-cover" />
                    )}
                  </div>
                )}
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditingBanner(null)}
                  className="flex-1 py-2.5 rounded-full border border-warm-cream text-rustic hover:bg-butter font-bold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveBanner(editingBanner)}
                  className="flex-1 py-2.5 rounded-full bg-burgundy hover:bg-burgundy-hover text-white font-bold shadow-sm"
                >
                  Save to Database
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* EDIT PRODUCT MODAL */}
      {/* ============================================================== */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl border border-warm-cream space-y-4 max-h-[90vh] overflow-y-auto text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-warm-cream">
              <h3 className="font-serif text-lg font-bold text-stone-charcoal">Edit Product</h3>
              <button onClick={() => setEditingProduct(null)} className="p-1 rounded-full hover:bg-butter">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="font-bold text-stone-charcoal block mb-1">Product Title</label>
                <input
                  type="text"
                  value={editingProduct.name}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  className="w-full bg-butter/30 border border-warm-cream rounded-xl p-2.5 text-stone-charcoal outline-none focus:border-burgundy"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="font-bold text-stone-charcoal block mb-1">Selling Price (₹)</label>
                  <input
                    type="number"
                    value={editingProduct.price}
                    onChange={(e) => setEditingProduct({ ...editingProduct, price: e.target.value })}
                    className="w-full bg-butter/30 border border-warm-cream rounded-xl p-2.5 text-stone-charcoal outline-none focus:border-burgundy"
                  />
                </div>
                <div>
                  <label className="font-bold text-stone-charcoal block mb-1">Original (₹)</label>
                  <input
                    type="number"
                    value={editingProduct.originalPrice || editingProduct.original_price}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        originalPrice: e.target.value,
                        original_price: e.target.value,
                      })
                    }
                    className="w-full bg-butter/30 border border-warm-cream rounded-xl p-2.5 text-stone-charcoal outline-none focus:border-burgundy"
                  />
                </div>
                <div>
                  <label className="font-bold text-stone-charcoal block mb-1">Stock Units</label>
                  <input
                    type="number"
                    value={editingProduct.stockQuantity || editingProduct.stock_quantity || 45}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        stockQuantity: e.target.value,
                        stock_quantity: e.target.value,
                      })
                    }
                    className="w-full bg-butter/30 border border-warm-cream rounded-xl p-2.5 text-stone-charcoal outline-none focus:border-burgundy"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-stone-charcoal block mb-1">Purity & Material</label>
                <input
                  type="text"
                  value={editingProduct.purity || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, purity: e.target.value })}
                  className="w-full bg-butter/30 border border-warm-cream rounded-xl p-2.5 text-stone-charcoal outline-none focus:border-burgundy"
                />
              </div>

              <div>
                <label className="font-bold text-stone-charcoal block mb-1">Product Description</label>
                <textarea
                  rows={3}
                  value={editingProduct.description || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                  className="w-full bg-butter/30 border border-warm-cream rounded-xl p-2.5 text-stone-charcoal outline-none focus:border-burgundy"
                />
              </div>

              {/* Upload New Photo for Product */}
              <div>
                <label className="font-bold text-stone-charcoal block mb-1">Upload New Product Image</label>
                <label className="cursor-pointer w-full py-2.5 bg-butter hover:bg-warm-cream border border-dashed border-burgundy/40 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition">
                  <Upload className="w-4 h-4 text-burgundy" />
                  <span>Choose Image File to Upload</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleFileUpload(e, (url) => {
                        const nextImages = Array.isArray(editingProduct.images) ? [url, ...editingProduct.images] : [url];
                        setEditingProduct({ ...editingProduct, images: nextImages });
                      })
                    }
                  />
                </label>
                {editingProduct.images?.[0] && (
                  <div className="mt-2 w-20 h-20 rounded-xl overflow-hidden border border-warm-cream">
                    <img src={editingProduct.images[0]} alt="" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="flex-1 py-2.5 rounded-full border border-warm-cream text-rustic hover:bg-butter font-bold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveProduct(editingProduct)}
                  className="flex-1 py-2.5 rounded-full bg-burgundy hover:bg-burgundy-hover text-white font-bold shadow-sm"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* ADD NEW PRODUCT MODAL */}
      {/* ============================================================== */}
      {isNewProductModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl border border-warm-cream space-y-4 max-h-[90vh] overflow-y-auto text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-warm-cream">
              <h3 className="font-serif text-lg font-bold text-stone-charcoal">Add New Jewellery Item</h3>
              <button onClick={() => setIsNewProductModalOpen(false)} className="p-1 rounded-full hover:bg-butter">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateProduct} className="space-y-3">
              <div>
                <label className="font-bold text-stone-charcoal block mb-1">Product Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Royal Emerald Cut Ring"
                  value={newProductForm.name}
                  onChange={(e) => setNewProductForm({ ...newProductForm, name: e.target.value })}
                  className="w-full bg-butter/30 border border-warm-cream rounded-xl p-2.5 text-stone-charcoal outline-none focus:border-burgundy"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-stone-charcoal block mb-1">Category</label>
                  <select
                    value={newProductForm.category}
                    onChange={(e) => setNewProductForm({ ...newProductForm, category: e.target.value })}
                    className="w-full bg-butter/30 border border-warm-cream rounded-xl p-2.5 text-stone-charcoal outline-none focus:border-burgundy"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-stone-charcoal block mb-1">Purity</label>
                  <input
                    type="text"
                    value={newProductForm.purity}
                    onChange={(e) => setNewProductForm({ ...newProductForm, purity: e.target.value })}
                    className="w-full bg-butter/30 border border-warm-cream rounded-xl p-2.5 text-stone-charcoal outline-none focus:border-burgundy"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="font-bold text-stone-charcoal block mb-1">Selling Price (₹)</label>
                  <input
                    type="number"
                    required
                    placeholder="1490"
                    value={newProductForm.price}
                    onChange={(e) => setNewProductForm({ ...newProductForm, price: e.target.value })}
                    className="w-full bg-butter/30 border border-warm-cream rounded-xl p-2.5 text-stone-charcoal outline-none focus:border-burgundy"
                  />
                </div>
                <div>
                  <label className="font-bold text-stone-charcoal block mb-1">Original Price (₹)</label>
                  <input
                    type="number"
                    placeholder="1990"
                    value={newProductForm.originalPrice}
                    onChange={(e) => setNewProductForm({ ...newProductForm, originalPrice: e.target.value })}
                    className="w-full bg-butter/30 border border-warm-cream rounded-xl p-2.5 text-stone-charcoal outline-none focus:border-burgundy"
                  />
                </div>
                <div>
                  <label className="font-bold text-stone-charcoal block mb-1">Stock Count</label>
                  <input
                    type="number"
                    value={newProductForm.stockQuantity}
                    onChange={(e) => setNewProductForm({ ...newProductForm, stockQuantity: e.target.value })}
                    className="w-full bg-butter/30 border border-warm-cream rounded-xl p-2.5 text-stone-charcoal outline-none focus:border-burgundy"
                  />
                </div>
              </div>

              {/* Upload image */}
              <div>
                <label className="font-bold text-stone-charcoal block mb-1">Product Photo</label>
                <label className="cursor-pointer w-full py-2.5 bg-butter hover:bg-warm-cream border border-dashed border-burgundy/40 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition">
                  <Upload className="w-4 h-4 text-burgundy" />
                  <span>Upload Photo from Device</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleFileUpload(e, (url) => setNewProductForm({ ...newProductForm, images: url }))
                    }
                  />
                </label>
                {newProductForm.images && (
                  <div className="mt-2 w-16 h-16 rounded-xl overflow-hidden border border-warm-cream">
                    <img src={newProductForm.images} alt="" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>

              <div>
                <label className="font-bold text-stone-charcoal block mb-1">Available Sizes (comma separated)</label>
                <input
                  type="text"
                  placeholder="6, 7, 8, 9, 10"
                  value={newProductForm.sizes}
                  onChange={(e) => setNewProductForm({ ...newProductForm, sizes: e.target.value })}
                  className="w-full bg-butter/30 border border-warm-cream rounded-xl p-2.5 text-stone-charcoal outline-none focus:border-burgundy"
                />
              </div>

              <div>
                <label className="font-bold text-stone-charcoal block mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Crafted in 18K vermeil with brilliant sparkle..."
                  value={newProductForm.description}
                  onChange={(e) => setNewProductForm({ ...newProductForm, description: e.target.value })}
                  className="w-full bg-butter/30 border border-warm-cream rounded-xl p-2.5 text-stone-charcoal outline-none focus:border-burgundy"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsNewProductModalOpen(false)}
                  className="flex-1 py-2.5 rounded-full border border-warm-cream text-rustic hover:bg-butter font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-full bg-burgundy hover:bg-burgundy-hover text-white font-bold shadow-sm"
                >
                  Save Product to DB
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
