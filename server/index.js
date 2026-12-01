import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import db, { seedDatabaseIfEmpty } from './database.js';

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
seedDatabaseIfEmpty();

// ==========================================
// 1. IMAGE UPLOAD ENDPOINT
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
// 2. BANNERS API (Hero, New Arrivals, Timeless, 4 Spotlights)
// ==========================================
app.get('/api/banners', (req, res) => {
  try {
    const banners = db.prepare('SELECT * FROM banners ORDER BY sort_order ASC').all();
    res.json(banners);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/banners/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { title, subtitle, cta, image, target_category, badge, sort_order, is_active } = req.body;

    const stmt = db.prepare(`
      UPDATE banners
      SET title = COALESCE(?, title),
          subtitle = COALESCE(?, subtitle),
          cta = COALESCE(?, cta),
          image = COALESCE(?, image),
          target_category = COALESCE(?, target_category),
          badge = COALESCE(?, badge),
          sort_order = COALESCE(?, sort_order),
          is_active = COALESCE(?, is_active)
      WHERE id = ?
    `);

    stmt.run(title, subtitle, cta, image, target_category, badge, sort_order, is_active, id);
    const updated = db.prepare('SELECT * FROM banners WHERE id = ?').get(id);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// 3. PRODUCTS API
// ==========================================
app.get('/api/products', (req, res) => {
  try {
    const rawProducts = db.prepare('SELECT * FROM products').all();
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

app.post('/api/products', (req, res) => {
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

    const stmt = db.prepare(`
      INSERT INTO products (
        id, name, subtitle, category, price, original_price, discount_percent,
        rating, reviews_count, is_bestseller, is_new, description, sizes,
        default_size, purity, images, stock_quantity
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      id,
      name,
      subtitle || '',
      category || 'rings',
      parseFloat(price),
      parseFloat(originalPrice || price),
      parseInt(discountPercent || 0),
      4.9,
      1,
      isBestseller ? 1 : 0,
      isNew ? 1 : 0,
      description || '',
      JSON.stringify(sizes || []),
      defaultSize || (sizes?.length ? sizes[0] : null),
      purity || '18K Yellow Gold Polish',
      JSON.stringify(images || []),
      parseInt(stockQuantity || 50)
    );

    const created = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    res.status(201).json(created);
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/products/:id', (req, res) => {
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

    const stmt = db.prepare(`
      UPDATE products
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
      WHERE id = ?
    `);

    stmt.run(
      name,
      subtitle,
      category,
      price !== undefined ? parseFloat(price) : null,
      originalPrice !== undefined ? parseFloat(originalPrice) : null,
      discountPercent !== undefined ? parseInt(discountPercent) : null,
      description,
      sizes !== undefined ? JSON.stringify(sizes) : null,
      defaultSize,
      purity,
      images !== undefined ? JSON.stringify(images) : null,
      isBestseller !== undefined ? (isBestseller ? 1 : 0) : null,
      isNew !== undefined ? (isNew ? 1 : 0) : null,
      stockQuantity !== undefined ? parseInt(stockQuantity) : null,
      id
    );

    const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/products/:id', (req, res) => {
  try {
    const { id } = req.params;
    db.prepare('DELETE FROM products WHERE id = ?').run(id);
    res.json({ success: true, message: 'Product deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// 4. CATEGORIES API
// ==========================================
app.get('/api/categories', (req, res) => {
  try {
    const categories = db.prepare('SELECT * FROM categories').all();
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/categories/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { name, tagline, description, image } = req.body;
    db.prepare(`
      UPDATE categories
      SET name = COALESCE(?, name),
          tagline = COALESCE(?, tagline),
          description = COALESCE(?, description),
          image = COALESCE(?, image)
      WHERE id = ?
    `).run(name, tagline, description, image, id);

    const updated = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// 5. ORDERS API
// ==========================================
app.get('/api/orders', (req, res) => {
  try {
    const rawOrders = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all();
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

app.post('/api/orders', (req, res) => {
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

    const stmt = db.prepare(`
      INSERT INTO orders (
        id, customer_name, customer_email, customer_phone, delivery_address,
        items, subtotal, discount, shipping, total, payment_method, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Confirmed', datetime('now'))
    `);

    stmt.run(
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
      paymentMethod || 'UPI'
    );

    // Deduct inventory
    if (Array.isArray(items)) {
      const deductStmt = db.prepare(`
        UPDATE products
        SET stock_quantity = MAX(0, stock_quantity - ?)
        WHERE id = ?
      `);
      for (const it of items) {
        if (it.product?.id) {
          deductStmt.run(it.quantity || 1, it.product.id);
        } else if (it.id) {
          deductStmt.run(it.quantity || 1, it.id);
        }
      }
    }

    const created = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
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

app.put('/api/orders/:id/status', (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, id);
    const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// 6. STORE SETTINGS API
// ==========================================
app.get('/api/settings', (req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM store_settings').all();
    const settings = {};
    for (const r of rows) {
      settings[r.key] = r.value;
    }
    res.json(settings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/settings', (req, res) => {
  try {
    const entries = Object.entries(req.body);
    const stmt = db.prepare('INSERT OR REPLACE INTO store_settings (key, value) VALUES (?, ?)');
    for (const [k, v] of entries) {
      stmt.run(k, String(v));
    }
    res.json({ success: true, message: 'Settings saved' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// 7. ANALYTICS / STATS FOR ADMIN DASHBOARD
// ==========================================
app.get('/api/stats', (req, res) => {
  try {
    const totalOrders = db.prepare('SELECT COUNT(*) as count FROM orders').get().count;
    const totalRevenue = db.prepare("SELECT COALESCE(SUM(total), 0) as total FROM orders WHERE status != 'Cancelled'").get().total;
    const totalProducts = db.prepare('SELECT COUNT(*) as count FROM products').get().count;
    const lowStockCount = db.prepare('SELECT COUNT(*) as count FROM products WHERE stock_quantity <= 20').get().count;

    res.json({
      totalOrders,
      totalRevenue,
      totalProducts,
      lowStockCount,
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
