import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { query, get, run, seedDatabaseIfEmpty, useMySQL } from './database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Ensure uploads folder exists
const uploadsDir = path.join(__dirname, '..', 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Serve uploaded files statically
app.use('/uploads', express.static(uploadsDir));

// Multer Storage Configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const cleanName = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, '');
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e4);
    cb(null, `${cleanName}-${uniqueSuffix}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image and video files are allowed!'), false);
    }
  },
});

// Seed Database on startup
seedDatabaseIfEmpty().catch((err) => {
  console.error('Database initialization error:', err);
});

// Health Check Endpoint (Reports live DB mode: mysql vs sqlite)
app.get('/api/health', async (req, res) => {
  try {
    await get('SELECT 1 as ok');
    res.json({ ok: true, db: useMySQL ? 'mysql' : 'sqlite' });
  } catch (error) {
    res.status(500).json({ ok: false, db: useMySQL ? 'mysql' : 'sqlite', error: error.message });
  }
});

// ==========================================
// 1. IMAGE / VIDEO UPLOAD ENDPOINT
// ==========================================
app.post('/api/upload', upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file uploaded' });
    }
    const fileUrl = `/uploads/${req.file.filename}`;
    res.json({ success: true, url: fileUrl, filename: req.file.filename });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to upload image' });
  }
});

// ==========================================
// 2. BANNERS API
// ==========================================
app.get('/api/banners', async (req, res) => {
  try {
    const banners = await query('SELECT * FROM banners ORDER BY sort_order ASC');
    res.json(banners);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/banners/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, subtitle, cta, image, target_category, badge, sort_order, is_active } = req.body;

    await run(
      `UPDATE banners
       SET title = COALESCE(?, title),
           subtitle = COALESCE(?, subtitle),
           cta = COALESCE(?, cta),
           image = COALESCE(?, image),
           target_category = COALESCE(?, target_category),
           badge = COALESCE(?, badge),
           sort_order = COALESCE(?, sort_order),
           is_active = COALESCE(?, is_active)
       WHERE id = ?`,
      [title, subtitle, cta, image, target_category, badge, sort_order, is_active, id]
    );

    const updated = await get('SELECT * FROM banners WHERE id = ?', [id]);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/banners', async (req, res) => {
  try {
    const { type, title, subtitle, cta, image, target_category, badge, sort_order, is_active } = req.body;
    const id = `${type || 'hero'}-${Date.now()}`;
    await run(
      `INSERT INTO banners (id, type, title, subtitle, cta, image, target_category, badge, sort_order, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        type || 'hero',
        title || 'New Banner',
        subtitle || '',
        cta || 'Shop Now',
        image || '/assets/banner-hero-retina.jpg',
        target_category || 'rings',
        badge || '',
        parseInt(sort_order || 1, 10),
        is_active !== undefined ? (is_active ? 1 : 0) : 1,
      ]
    );
    const created = await get('SELECT * FROM banners WHERE id = ?', [id]);
    res.status(201).json(created);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/banners/:id', async (req, res) => {
  try {
    await run('DELETE FROM banners WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// 3. PRODUCTS API
// ==========================================
app.get('/api/products', async (req, res) => {
  try {
    const rawProducts = await query('SELECT * FROM products');
    const products = rawProducts.map((p) => ({
      ...p,
      isBestseller: Boolean(p.is_bestseller),
      isNew: Boolean(p.is_new),
      originalPrice: p.original_price,
      discountPercent: p.discount_percent,
      reviewsCount: p.reviews_count,
      defaultSize: p.default_size,
      stockQuantity: p.stock_quantity,
      sizes: p.sizes ? JSON.parse(p.sizes) : [],
      images: p.images ? JSON.parse(p.images) : [],
    }));
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/products', async (req, res) => {
  try {
    const {
      name,
      subtitle,
      category,
      price,
      originalPrice,
      discountPercent,
      description,
      sizes,
      defaultSize,
      purity,
      images,
      isBestseller,
      isNew,
      stockQuantity,
    } = req.body;

    const id = name.toLowerCase().replace(/[^a-z0-9]/g, '-') + '-' + Math.round(Math.random() * 1000);

    await run(
      `INSERT INTO products (
        id, name, subtitle, category, price, original_price, discount_percent,
        rating, reviews_count, is_bestseller, is_new, description, sizes,
        default_size, purity, images, stock_quantity
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        name,
        subtitle || '',
        category || 'rings',
        parseFloat(price),
        parseFloat(originalPrice || price),
        parseInt(discountPercent || 0, 10),
        4.9,
        1,
        isBestseller ? 1 : 0,
        isNew ? 1 : 0,
        description || '',
        JSON.stringify(sizes || []),
        defaultSize || (sizes?.length ? sizes[0] : null),
        purity || '18K Yellow Gold Polish',
        JSON.stringify(images || []),
        parseInt(stockQuantity || 50, 10),
      ]
    );

    const created = await get('SELECT * FROM products WHERE id = ?', [id]);
    res.status(201).json(created);
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      subtitle,
      category,
      price,
      originalPrice,
      discountPercent,
      description,
      sizes,
      defaultSize,
      purity,
      images,
      isBestseller,
      isNew,
      stockQuantity,
    } = req.body;

    await run(
      `UPDATE products
       SET name = COALESCE(?, name),
           subtitle = COALESCE(?, subtitle),
           category = COALESCE(?, category),
           price = COALESCE(?, price),
           original_price = COALESCE(?, original_price),
           discount_percent = COALESCE(?, discount_percent),
           description = COALESCE(?, description),
           sizes = COALESCE(?, sizes),
           default_size = COALESCE(?, default_size),
           purity = COALESCE(?, purity),
           images = COALESCE(?, images),
           is_bestseller = COALESCE(?, is_bestseller),
           is_new = COALESCE(?, is_new),
           stock_quantity = COALESCE(?, stock_quantity)
       WHERE id = ?`,
      [
        name,
        subtitle,
        category,
        price !== undefined ? parseFloat(price) : null,
        originalPrice !== undefined ? parseFloat(originalPrice) : null,
        discountPercent !== undefined ? parseInt(discountPercent, 10) : null,
        description,
        sizes !== undefined ? JSON.stringify(sizes) : null,
        defaultSize,
        purity,
        images !== undefined ? JSON.stringify(images) : null,
        isBestseller !== undefined ? (isBestseller ? 1 : 0) : null,
        isNew !== undefined ? (isNew ? 1 : 0) : null,
        stockQuantity !== undefined ? parseInt(stockQuantity, 10) : null,
        id,
      ]
    );

    const updated = await get('SELECT * FROM products WHERE id = ?', [id]);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await run('DELETE FROM products WHERE id = ?', [id]);
    res.json({ success: true, message: 'Product deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// 4. CATEGORIES API
// ==========================================
app.get('/api/categories', async (req, res) => {
  try {
    const categories = await query('SELECT * FROM categories');
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/categories/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, tagline, description, image } = req.body;
    await run(
      `UPDATE categories
       SET name = COALESCE(?, name),
           tagline = COALESCE(?, tagline),
           description = COALESCE(?, description),
           image = COALESCE(?, image)
       WHERE id = ?`,
      [name, tagline, description, image, id]
    );

    const updated = await get('SELECT * FROM categories WHERE id = ?', [id]);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// 5. ORDERS API
// ==========================================
app.get('/api/orders', async (req, res) => {
  try {
    const rawOrders = await query('SELECT * FROM orders ORDER BY created_at DESC');
    const orders = rawOrders.map((o) => ({
      ...o,
      deliveryAddress: JSON.parse(o.delivery_address || '{}'),
      items: JSON.parse(o.items || '[]'),
    }));
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/orders', async (req, res) => {
  try {
    const {
      customerName,
      customerEmail,
      customerPhone,
      deliveryAddress,
      items,
      subtotal,
      discount,
      shipping,
      total,
      paymentMethod,
    } = req.body;

    const orderId = 'SMOL-' + Math.floor(1000 + Math.random() * 9000);
    const createdAt = new Date().toISOString().slice(0, 19).replace('T', ' ');

    await run(
      `INSERT INTO orders (
        id, customer_name, customer_email, customer_phone, delivery_address,
        items, subtotal, discount, shipping, total, payment_method, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Confirmed', ?)`,
      [
        orderId,
        customerName || 'Guest Customer',
        customerEmail || 'customer@email.com',
        customerPhone || '+91 98765 43210',
        JSON.stringify(deliveryAddress || {}),
        JSON.stringify(items || []),
        parseFloat(subtotal || 0),
        parseFloat(discount || 0),
        parseFloat(shipping || 0),
        parseFloat(total || 0),
        paymentMethod || 'UPI',
        createdAt,
      ]
    );

    // Deduct inventory
    if (Array.isArray(items)) {
      for (const it of items) {
        const qty = parseInt(it.quantity || 1, 10);
        const prodId = it.product?.id || it.id;
        if (prodId) {
          await run(
            `UPDATE products
             SET stock_quantity = CASE WHEN stock_quantity > ? THEN stock_quantity - ? ELSE 0 END
             WHERE id = ?`,
            [qty, qty, prodId]
          );
        }
      }
    }

    const created = await get('SELECT * FROM orders WHERE id = ?', [orderId]);
    res.status(201).json({
      ...created,
      deliveryAddress: JSON.parse(created.delivery_address),
      items: JSON.parse(created.items),
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/orders/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    await run('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
    const updated = await get('SELECT * FROM orders WHERE id = ?', [id]);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// 6. STORE SETTINGS API
// ==========================================
app.get('/api/settings', async (req, res) => {
  try {
    const rows = await query('SELECT * FROM store_settings');
    const settings = {};
    for (const r of rows) {
      settings[r.key] = r.value;
    }
    res.json(settings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/settings', async (req, res) => {
  try {
    const entries = Object.entries(req.body);
    for (const [k, v] of entries) {
      await run('REPLACE INTO store_settings (`key`, value) VALUES (?, ?)', [k, String(v)]);
    }
    res.json({ success: true, message: 'Settings saved' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// 7. ANALYTICS / STATS FOR ADMIN DASHBOARD
// ==========================================
app.get('/api/stats', async (req, res) => {
  try {
    const totalOrdersRow = await get('SELECT COUNT(*) as count FROM orders');
    const totalRevenueRow = await get("SELECT COALESCE(SUM(total), 0) as total FROM orders WHERE status != 'Cancelled'");
    const totalProductsRow = await get('SELECT COUNT(*) as count FROM products');
    const lowStockRow = await get('SELECT COUNT(*) as count FROM products WHERE stock_quantity <= 20');

    res.json({
      totalOrders: Number(totalOrdersRow?.count || 0),
      totalRevenue: Number(totalRevenueRow?.total || 0),
      totalProducts: Number(totalProductsRow?.count || 0),
      lowStockCount: Number(lowStockRow?.count || 0),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Serve built React frontend (dist) when running in production (e.g. Hostinger)
const distDir = path.join(__dirname, '..', 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api') && !req.path.startsWith('/uploads')) {
      return res.sendFile(path.join(distDir, 'index.html'));
    }
    next();
  });
}

// Start Express Server
app.listen(PORT, () => {
  console.log(`SMOL Jewellery Backend API running on http://localhost:${PORT}`);
});
