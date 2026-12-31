-- Anaisha Creations — Cloudflare D1 (SQLite) Production Schema
-- Run via: wrangler d1 execute anaisha-creations-db --remote --file=db/schema.sql

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  sku TEXT UNIQUE NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  product_type TEXT NOT NULL DEFAULT 'Saree',
  price INTEGER NOT NULL,
  compare_at_price INTEGER,
  stock INTEGER NOT NULL DEFAULT 1,
  featured INTEGER NOT NULL DEFAULT 0,
  bestseller INTEGER NOT NULL DEFAULT 0,
  images_json TEXT NOT NULL,
  color TEXT NOT NULL,
  color_hex TEXT NOT NULL,
  shade TEXT NOT NULL,
  fabric TEXT NOT NULL,
  weave_type TEXT NOT NULL,
  zari_type TEXT NOT NULL,
  loom_hours INTEGER NOT NULL DEFAULT 60,
  blouse_included INTEGER NOT NULL DEFAULT 1,
  length_meters REAL NOT NULL DEFAULT 6.3,
  occasion_json TEXT NOT NULL,
  weaver_cluster TEXT NOT NULL DEFAULT 'Varanasi',
  short_description TEXT NOT NULL,
  story TEXT NOT NULL,
  care_json TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  city TEXT NOT NULL,
  pincode TEXT NOT NULL,
  address TEXT NOT NULL,
  payment_method TEXT NOT NULL,
  payment_status TEXT NOT NULL DEFAULT 'AWAITING_PAYMENT',
  upi_utr TEXT,
  promo_code TEXT,
  promo_discount INTEGER DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'CONFIRMED',
  total INTEGER NOT NULL,
  items_json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS store_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  settings_json TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  picture TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  last_login_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_email ON orders(email);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
