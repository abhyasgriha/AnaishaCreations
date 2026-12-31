import { promises as fs } from "fs";
import path from "path";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { OrderRecord, Product, StoreSettings } from "@/lib/types";
import { DEFAULT_SETTINGS, PRODUCTS } from "@/lib/catalog";

interface D1PreparedStatementLike {
  bind: (...values: unknown[]) => D1PreparedStatementLike;
  all: <T = Record<string, unknown>>() => Promise<{ results?: T[] }>;
  first: <T = Record<string, unknown>>() => Promise<T | null>;
  run: () => Promise<{ success?: boolean; meta?: { changes?: number } }>;
}

interface D1DatabaseLike {
  prepare: (query: string) => D1PreparedStatementLike;
}

interface LocalDatabase {
  products: Product[];
  orders: OrderRecord[];
  settings: StoreSettings;
}

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "store-db.json");

let schemaEnsured = false;

async function ensureD1Schema(d1: D1DatabaseLike) {
  if (schemaEnsured) return;
  const statements = [
    `CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY, sku TEXT UNIQUE NOT NULL, slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL, category TEXT NOT NULL, product_type TEXT NOT NULL DEFAULT 'Saree',
      price INTEGER NOT NULL, compare_at_price INTEGER, stock INTEGER NOT NULL DEFAULT 1,
      featured INTEGER NOT NULL DEFAULT 0, bestseller INTEGER NOT NULL DEFAULT 0,
      images_json TEXT NOT NULL, color TEXT NOT NULL, color_hex TEXT NOT NULL, shade TEXT NOT NULL,
      fabric TEXT NOT NULL, weave_type TEXT NOT NULL, zari_type TEXT NOT NULL,
      loom_hours INTEGER NOT NULL DEFAULT 60, blouse_included INTEGER NOT NULL DEFAULT 1,
      length_meters REAL NOT NULL DEFAULT 6.3, occasion_json TEXT NOT NULL,
      weaver_cluster TEXT NOT NULL DEFAULT 'Varanasi', short_description TEXT NOT NULL,
      story TEXT NOT NULL, care_json TEXT NOT NULL, updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY, created_at TEXT NOT NULL, customer_name TEXT NOT NULL,
      phone TEXT NOT NULL, email TEXT, city TEXT NOT NULL, pincode TEXT NOT NULL,
      address TEXT NOT NULL, payment_method TEXT NOT NULL,
      payment_status TEXT NOT NULL DEFAULT 'AWAITING_PAYMENT', upi_utr TEXT,
      promo_code TEXT, promo_discount INTEGER DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'CONFIRMED', total INTEGER NOT NULL, items_json TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS store_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1), settings_json TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT NOT NULL,
      picture TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')),
      last_login_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
  ];
  for (const sql of statements) {
    await d1.prepare(sql).run();
  }
  schemaEnsured = true;
}

async function getD1(): Promise<D1DatabaseLike | null> {
  try {
    const ctx = await getCloudflareContext({ async: true });
    const env = ctx?.env as { DB?: D1DatabaseLike } | undefined;
    if (env?.DB) {
      await ensureD1Schema(env.DB);
      return env.DB;
    }
    return null;
  } catch {
    return null;
  }
}

async function readLocalDb(): Promise<LocalDatabase> {
  try {
    const raw = await fs.readFile(DB_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<LocalDatabase>;
    return {
      products:
        Array.isArray(parsed.products) && parsed.products.length > 0 ? parsed.products : PRODUCTS,
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      settings: parsed.settings ? { ...DEFAULT_SETTINGS, ...parsed.settings } : DEFAULT_SETTINGS,
    };
  } catch {
    return { products: PRODUCTS, orders: [], settings: DEFAULT_SETTINGS };
  }
}

async function writeLocalDb(db: LocalDatabase): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = `${DB_FILE}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(db, null, 2), "utf8");
  await fs.rename(tmp, DB_FILE);
}

function rowToProduct(r: Record<string, unknown>): Product {
  return {
    id: String(r.id),
    sku: String(r.sku),
    slug: String(r.slug),
    name: String(r.name),
    category: String(r.category) as Product["category"],
    productType:
      r.product_type === "Unstitched Suit Set" ? "Unstitched Suit Set" : "Saree",
    price: Number(r.price),
    compareAtPrice: r.compare_at_price ? Number(r.compare_at_price) : undefined,
    stock: Number(r.stock),
    featured: Boolean(r.featured),
    bestseller: Boolean(r.bestseller),
    images: JSON.parse(String(r.images_json || "[]")),
    color: String(r.color),
    colorHex: String(r.color_hex),
    shade: String(r.shade) as Product["shade"],
    fabric: String(r.fabric),
    weaveType: String(r.weave_type),
    zariType: String(r.zari_type),
    loomHours: Number(r.loom_hours || 60),
    blouseIncluded: Boolean(r.blouse_included),
    lengthMeters: Number(r.length_meters || 6.3),
    occasion: JSON.parse(String(r.occasion_json || "[]")),
    weaverCluster: String(r.weaver_cluster || "Varanasi"),
    shortDescription: String(r.short_description || ""),
    story: String(r.story || ""),
    careInstructions: JSON.parse(String(r.care_json || "[]")),
  };
}

function rowToOrder(r: Record<string, unknown>): OrderRecord {
  return {
    id: String(r.id),
    createdAt: String(r.created_at),
    customerName: String(r.customer_name),
    phone: String(r.phone),
    email: r.email ? String(r.email) : undefined,
    city: String(r.city),
    pincode: String(r.pincode),
    address: String(r.address),
    paymentMethod: String(r.payment_method) as OrderRecord["paymentMethod"],
    paymentStatus: (String(r.payment_status || "AWAITING_PAYMENT") as OrderRecord["paymentStatus"]),
    upiUtr: r.upi_utr ? String(r.upi_utr) : undefined,
    promoCode: r.promo_code ? String(r.promo_code) : undefined,
    promoDiscount: r.promo_discount ? Number(r.promo_discount) : 0,
    status: String(r.status) as OrderRecord["status"],
    total: Number(r.total),
    items: JSON.parse(String(r.items_json || "[]")),
  };
}

async function seedD1ProductsIfEmpty(d1: D1DatabaseLike) {
  const countRow = await d1.prepare("SELECT COUNT(*) as c FROM products").first<{ c: number }>();
  if (countRow && Number(countRow.c) > 0) return;
  for (const p of PRODUCTS) {
    await upsertD1Product(d1, p);
  }
}

async function upsertD1Product(d1: D1DatabaseLike, p: Product) {
  await d1
    .prepare(
      `INSERT INTO products (
        id, sku, slug, name, category, product_type, price, compare_at_price, stock,
        featured, bestseller, images_json, color, color_hex, shade, fabric, weave_type,
        zari_type, loom_hours, blouse_included, length_meters, occasion_json,
        weaver_cluster, short_description, story, care_json, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
      ON CONFLICT(id) DO UPDATE SET
        sku=excluded.sku, slug=excluded.slug, name=excluded.name, category=excluded.category,
        product_type=excluded.product_type, price=excluded.price, compare_at_price=excluded.compare_at_price,
        stock=excluded.stock, featured=excluded.featured, bestseller=excluded.bestseller,
        images_json=excluded.images_json, color=excluded.color, color_hex=excluded.color_hex,
        shade=excluded.shade, fabric=excluded.fabric, weave_type=excluded.weave_type,
        zari_type=excluded.zari_type, loom_hours=excluded.loom_hours, blouse_included=excluded.blouse_included,
        length_meters=excluded.length_meters, occasion_json=excluded.occasion_json,
        weaver_cluster=excluded.weaver_cluster, short_description=excluded.short_description,
        story=excluded.story, care_json=excluded.care_json, updated_at=datetime('now')`
    )
    .bind(
      p.id,
      p.sku,
      p.slug,
      p.name,
      p.category,
      p.productType,
      p.price,
      p.compareAtPrice ?? null,
      p.stock,
      p.featured ? 1 : 0,
      p.bestseller ? 1 : 0,
      JSON.stringify(p.images),
      p.color,
      p.colorHex,
      p.shade,
      p.fabric,
      p.weaveType,
      p.zariType,
      p.loomHours,
      p.blouseIncluded ? 1 : 0,
      p.lengthMeters,
      JSON.stringify(p.occasion),
      p.weaverCluster,
      p.shortDescription,
      p.story,
      JSON.stringify(p.careInstructions)
    )
    .run();
}

// --- Products ---

export async function dbGetProducts(): Promise<Product[]> {
  const d1 = await getD1();
  if (d1) {
    await seedD1ProductsIfEmpty(d1);
    const { results } = await d1
      .prepare("SELECT * FROM products ORDER BY featured DESC, updated_at DESC")
      .all();
    return (results || []).map(rowToProduct);
  }
  const db = await readLocalDb();
  return db.products;
}

export async function dbUpsertProduct(product: Product): Promise<Product> {
  const d1 = await getD1();
  if (d1) {
    await upsertD1Product(d1, product);
    return product;
  }
  const db = await readLocalDb();
  const idx = db.products.findIndex((p) => p.id === product.id);
  if (idx >= 0) db.products[idx] = product;
  else db.products.unshift(product);
  await writeLocalDb(db);
  return product;
}

export async function dbDeleteProduct(id: string): Promise<boolean> {
  const d1 = await getD1();
  if (d1) {
    const res = await d1.prepare("DELETE FROM products WHERE id = ?").bind(id).run();
    return Boolean(res.meta?.changes && res.meta.changes > 0);
  }
  const db = await readLocalDb();
  const before = db.products.length;
  db.products = db.products.filter((p) => p.id !== id);
  if (db.products.length === before) return false;
  await writeLocalDb(db);
  return true;
}

// --- Orders ---

export async function dbGetOrders(): Promise<OrderRecord[]> {
  const d1 = await getD1();
  if (d1) {
    const { results } = await d1
      .prepare("SELECT * FROM orders ORDER BY created_at DESC LIMIT 200")
      .all();
    return (results || []).map(rowToOrder);
  }
  const db = await readLocalDb();
  return db.orders;
}

export async function dbGetOrderById(id: string): Promise<OrderRecord | null> {
  const d1 = await getD1();
  if (d1) {
    const row = await d1
      .prepare("SELECT * FROM orders WHERE lower(id) = lower(?) LIMIT 1")
      .bind(id)
      .first();
    return row ? rowToOrder(row) : null;
  }
  const db = await readLocalDb();
  return db.orders.find((o) => o.id.toLowerCase() === id.toLowerCase()) || null;
}

export async function dbCreateOrder(order: OrderRecord): Promise<OrderRecord> {
  const d1 = await getD1();
  if (d1) {
    await d1
      .prepare(
        `INSERT INTO orders (
          id, created_at, customer_name, phone, email, city, pincode, address,
          payment_method, payment_status, upi_utr, promo_code, promo_discount,
          status, total, items_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        order.id,
        order.createdAt,
        order.customerName,
        order.phone,
        order.email ?? null,
        order.city,
        order.pincode,
        order.address,
        order.paymentMethod,
        order.paymentStatus,
        order.upiUtr ?? null,
        order.promoCode ?? null,
        order.promoDiscount ?? 0,
        order.status,
        order.total,
        JSON.stringify(order.items)
      )
      .run();

    for (const item of order.items) {
      await d1
        .prepare("UPDATE products SET stock = MAX(0, stock - ?) WHERE sku = ?")
        .bind(item.quantity, item.sku)
        .run();
    }
    return order;
  }

  const db = await readLocalDb();
  db.orders = [order, ...db.orders];
  for (const item of order.items) {
    const prod = db.products.find((p) => p.sku === item.sku);
    if (prod) prod.stock = Math.max(0, prod.stock - item.quantity);
  }
  await writeLocalDb(db);
  return order;
}

export async function dbUpdateOrder(
  id: string,
  patch: { status?: OrderRecord["status"]; paymentStatus?: OrderRecord["paymentStatus"] }
): Promise<OrderRecord | null> {
  const d1 = await getD1();
  if (d1) {
    if (patch.status) {
      await d1
        .prepare("UPDATE orders SET status = ? WHERE lower(id) = lower(?)")
        .bind(patch.status, id)
        .run();
    }
    if (patch.paymentStatus) {
      await d1
        .prepare("UPDATE orders SET payment_status = ? WHERE lower(id) = lower(?)")
        .bind(patch.paymentStatus, id)
        .run();
    }
    return dbGetOrderById(id);
  }
  const db = await readLocalDb();
  const order = db.orders.find((o) => o.id.toLowerCase() === id.toLowerCase());
  if (!order) return null;
  if (patch.status) order.status = patch.status;
  if (patch.paymentStatus) order.paymentStatus = patch.paymentStatus;
  await writeLocalDb(db);
  return order;
}

export async function dbGetOrdersByEmail(email: string): Promise<OrderRecord[]> {
  const clean = email.trim().toLowerCase();
  if (!clean) return [];
  const d1 = await getD1();
  if (d1) {
    const { results } = await d1
      .prepare("SELECT * FROM orders WHERE lower(email) = ? ORDER BY created_at DESC LIMIT 50")
      .bind(clean)
      .all();
    return (results || []).map(rowToOrder);
  }
  const db = await readLocalDb();
  return db.orders.filter((o) => (o.email || "").toLowerCase() === clean);
}

export async function dbUpsertUser(user: {
  id: string;
  email: string;
  name: string;
  picture?: string;
}): Promise<void> {
  const d1 = await getD1();
  if (d1) {
    await d1
      .prepare(
        `INSERT INTO users (id, email, name, picture, created_at, last_login_at)
         VALUES (?, ?, ?, ?, datetime('now'), datetime('now'))
         ON CONFLICT(email) DO UPDATE SET
           name=excluded.name, picture=excluded.picture, last_login_at=datetime('now')`
      )
      .bind(user.id, user.email.toLowerCase(), user.name, user.picture ?? null)
      .run();
  }
}

// --- Store Settings ---

export async function dbGetSettings(): Promise<StoreSettings> {
  const d1 = await getD1();
  if (d1) {
    const row = await d1
      .prepare("SELECT settings_json FROM store_settings WHERE id = 1")
      .first<{ settings_json: string }>();
    if (row?.settings_json) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(row.settings_json) };
    }
    return DEFAULT_SETTINGS;
  }
  const db = await readLocalDb();
  return db.settings;
}

export async function dbUpdateSettings(patch: Partial<StoreSettings>): Promise<StoreSettings> {
  const current = await dbGetSettings();
  const next = { ...current, ...patch };
  const d1 = await getD1();
  if (d1) {
    await d1
      .prepare(
        `INSERT INTO store_settings (id, settings_json, updated_at)
         VALUES (1, ?, datetime('now'))
         ON CONFLICT(id) DO UPDATE SET settings_json=excluded.settings_json, updated_at=datetime('now')`
      )
      .bind(JSON.stringify(next))
      .run();
    return next;
  }
  const db = await readLocalDb();
  db.settings = next;
  await writeLocalDb(db);
  return next;
}
