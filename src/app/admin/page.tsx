"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CheckCircle2,
  Lock,
  LogOut,
  Package,
  Plus,
  RefreshCw,
  Settings,
  ShieldAlert,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import type { OrderRecord, Product, StoreSettings, WeaveCategory } from "@/lib/types";
import { formatINR, WEAVE_CATEGORIES } from "@/lib/catalog";
import { GoogleSignInButton } from "@/components/GoogleSignInButton";

type Tab = "orders" | "products" | "settings";

export default function AdminPage() {
  const [authChecked, setAuthChecked] = useState(false);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [usingDefaultPassword, setUsingDefaultPassword] = useState(false);

  // Login form
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  // Dashboard state
  const [tab, setTab] = useState<Tab>("orders");
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // New Saree quick-add form
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newPrice, setNewPrice] = useState("16500");
  const [newCategory, setNewCategory] = useState<WeaveCategory>("katan-silk");
  const [newStock, setNewStock] = useState("2");
  const [newColor, setNewColor] = useState("Kashi Crimson");
  const [newImage, setNewImage] = useState("/images/products/katan-red.jpg");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const loadAllData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [ordRes, prodRes, setRes] = await Promise.all([
        fetch("/api/orders"),
        fetch("/api/products"),
        fetch("/api/settings"),
      ]);
      if (ordRes.ok) {
        const d = await ordRes.json();
        setOrders(d.orders || []);
      }
      if (prodRes.ok) {
        const d = await prodRes.json();
        setProducts(d.products || []);
      }
      if (setRes.ok) {
        const d = await setRes.json();
        setSettings(d.settings || null);
      }
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/auth");
        const data = await res.json();
        if (data.authenticated && data.email) {
          setAdminEmail(data.email);
          setUsingDefaultPassword(Boolean(data.usingDefaultPassword));
          await loadAllData();
        }
      } finally {
        setAuthChecked(true);
      }
    })();
  }, [loadAllData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError(null);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailInput, password: passwordInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || "Sign in failed.");
        return;
      }
      setAdminEmail(data.email);
      setUsingDefaultPassword(Boolean(data.usingDefaultPassword));
      setPasswordInput("");
      await loadAllData();
    } catch {
      setLoginError("Network error while signing in.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAdminEmail(null);
    setOrders([]);
  };

  const updateOrder = async (
    id: string,
    patch: { status?: OrderRecord["status"]; paymentStatus?: OrderRecord["paymentStatus"] }
  ) => {
    const res = await fetch("/api/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    if (res.ok) {
      setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, ...patch } : o)));
      showToast(`Order ${id} updated`);
    }
  };

  const updateProductField = async (product: Product, patch: Partial<Product>) => {
    const updated = { ...product, ...patch };
    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updated),
    });
    if (res.ok) {
      const data = await res.json();
      setProducts((prev) => prev.map((p) => (p.id === product.id ? data.product : p)));
      showToast(`Updated ${product.name}`);
    }
  };

  const addProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newName,
        price: Number(newPrice),
        category: newCategory,
        stock: Number(newStock),
        color: newColor,
        images: [newImage],
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setProducts((prev) => [data.product, ...prev]);
      setNewName("");
      setShowAddForm(false);
      showToast(`Added ${data.product.name}`);
    }
  };

  const deleteProduct = async (id: string, name: string) => {
    const res = await fetch(`/api/products?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      showToast(`Removed ${name}`);
    }
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      showToast("Store settings saved to database.");
    }
  };

  if (!authChecked) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center text-sm text-muted">
        Verifying admin session…
      </div>
    );
  }

  // Strictly Email-Locked Login Screen
  if (!adminEmail) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 sm:py-24">
        <div className="glass-panel p-7 sm:p-9 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-full bg-sindoor/12 border border-sindoor/30 text-sindoor flex items-center justify-center mx-auto">
              <Lock className="w-5 h-5" />
            </div>
            <p className="eyebrow">Restricted Access</p>
            <h1 className="display text-3xl text-ink">Anaisha Admin</h1>
            <p className="text-xs text-muted">
              Only allowlisted owner email addresses can sign in to manage orders, inventory, and
              pricing.
            </p>
          </div>

          <div className="space-y-4">
            <GoogleSignInButton
              next="/admin"
              label="Continue with Google (Owner)"
              className="w-full"
            />
            <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.18em] text-muted">
              <span className="flex-1 h-px bg-line" />
              <span>or password</span>
              <span className="flex-1 h-px bg-line" />
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-muted mb-1.5">
                Authorized Admin Email
              </label>
              <input
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="owner@yourdomain.com"
                className="w-full h-11 px-4 rounded-xl bg-canvas border border-line text-sm text-ink"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted mb-1.5">
                Admin Password
              </label>
              <input
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Enter admin password"
                className="w-full h-11 px-4 rounded-xl bg-canvas border border-line text-sm text-ink"
              />
            </div>

            {loginError && (
              <p className="p-3 rounded-xl bg-sindoor/10 border border-sindoor/30 text-xs text-sindoor font-medium">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="btn-royal h-11 w-full cursor-pointer disabled:opacity-50"
            >
              {loggingIn ? "Verifying…" : "Sign In to Admin"}
            </button>
          </form>

          <Link href="/" className="block text-center text-xs text-muted hover:text-ink">
            ← Return to Storefront
          </Link>
        </div>
      </div>
    );
  }

  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const lowStockCount = products.filter((p) => p.stock <= 2).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      {/* Header */}
      <div className="glass-panel p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Atelier Administration</p>
          <h1 className="display text-3xl sm:text-4xl text-ink mt-0.5">
            Anaisha Creations Control Room
          </h1>
          <p className="text-xs text-muted mt-1">
            Signed in as <strong className="text-ink">{adminEmail}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={loadAllData}
            className="btn-outline h-9 px-4 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="btn-royal h-9 px-4 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {usingDefaultPassword && (
        <div className="p-4 rounded-2xl bg-zari/15 border border-zari/45 flex items-center gap-3 text-xs text-ink">
          <ShieldAlert className="w-4 h-4 text-zari shrink-0" />
          <span>
            Development password is active. Set <code className="font-mono">ADMIN_PASSWORD</code>,{" "}
            <code className="font-mono">ADMIN_ALLOWED_EMAILS</code>, and{" "}
            <code className="font-mono">ADMIN_SESSION_SECRET</code> as Cloudflare Worker secrets
            before going live.
          </span>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl bg-[#160F0C] text-[#FAF0E0] border border-[#ECC373]/50 text-xs font-medium flex items-center gap-2 shadow-2xl">
          <CheckCircle2 className="w-4 h-4 text-leaf" />
          <span>{toast}</span>
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel p-5">
          <p className="text-[11px] uppercase tracking-[0.14em] text-muted">Total Orders</p>
          <p className="font-serif text-3xl font-semibold text-ink mt-1 tabular-nums">
            {orders.length}
          </p>
        </div>
        <div className="glass-panel p-5">
          <p className="text-[11px] uppercase tracking-[0.14em] text-muted">Order Value</p>
          <p className="font-serif text-3xl font-semibold text-sindoor mt-1 tabular-nums">
            {formatINR(totalRevenue)}
          </p>
        </div>
        <div className="glass-panel p-5">
          <p className="text-[11px] uppercase tracking-[0.14em] text-muted">Active Sarees</p>
          <p className="font-serif text-3xl font-semibold text-ink mt-1 tabular-nums">
            {products.length}
          </p>
        </div>
        <div className="glass-panel p-5">
          <p className="text-[11px] uppercase tracking-[0.14em] text-muted">Low Stock (≤ 2)</p>
          <p className="font-serif text-3xl font-semibold text-zari mt-1 tabular-nums">
            {lowStockCount}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "orders", label: `Orders (${orders.length})`, icon: ShoppingBag },
          { id: "products", label: `Sarees & Stock (${products.length})`, icon: Package },
          { id: "settings", label: "Store Settings", icon: Settings },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as Tab)}
              aria-pressed={active}
              className="glass-pill h-10 px-4 text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: ORDERS */}
      {tab === "orders" && (
        <div className="glass-panel p-5 sm:p-6 space-y-4">
          <h2 className="font-serif text-2xl font-semibold text-ink">Customer Orders</h2>
          {orders.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted">
              No orders placed yet. Orders from /checkout will appear here in real time.
            </p>
          ) : (
            <div className="space-y-3">
              {orders.map((o) => (
                <div
                  key={o.id}
                  className="p-4 rounded-2xl bg-surface/80 border border-line flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-sm text-ink">{o.id}</span>
                      <span className="px-2 py-0.5 rounded-full bg-zari/15 text-zari text-[10px] font-semibold">
                        {o.paymentMethod}
                      </span>
                      {o.upiUtr && (
                        <span className="px-2 py-0.5 rounded-full bg-leaf/12 text-leaf text-[10px] font-semibold">
                          UTR: {o.upiUtr}
                        </span>
                      )}
                      <span className="text-xs text-muted">
                        {new Date(o.createdAt).toLocaleString("en-IN")}
                      </span>
                    </div>
                    <p className="text-xs text-ink font-medium">
                      {o.customerName} · {o.phone} · {o.address}, {o.city} ({o.pincode})
                    </p>
                    <p className="text-xs text-muted">
                      {o.items.map((i) => `${i.name} × ${i.quantity}`).join(", ")}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <span className="text-base font-bold text-ink tabular-nums mr-1">
                      {formatINR(o.total)}
                    </span>
                    <select
                      value={o.paymentStatus || "AWAITING_PAYMENT"}
                      onChange={(e) =>
                        updateOrder(o.id, {
                          paymentStatus: e.target.value as OrderRecord["paymentStatus"],
                        })
                      }
                      aria-label={`Payment status for ${o.id}`}
                      className="h-9 px-2.5 rounded-lg bg-canvas border border-line text-xs font-semibold text-zari cursor-pointer"
                    >
                      <option value="AWAITING_PAYMENT">Awaiting Payment</option>
                      <option value="PENDING_VERIFICATION">UPI — Verify UTR</option>
                      <option value="PAID">Paid</option>
                      <option value="COD_DUE">COD Due</option>
                      <option value="REFUNDED">Refunded</option>
                    </select>
                    <select
                      value={o.status}
                      onChange={(e) =>
                        updateOrder(o.id, {
                          status: e.target.value as OrderRecord["status"],
                        })
                      }
                      aria-label={`Order status for ${o.id}`}
                      className="h-9 px-2.5 rounded-lg bg-canvas border border-line text-xs font-semibold text-ink cursor-pointer"
                    >
                      <option value="CONFIRMED">Confirmed</option>
                      <option value="WEAVER_CHECK">Weaver Check</option>
                      <option value="SHIPPED">Shipped</option>
                      <option value="DELIVERED">Delivered</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PRODUCTS & STOCK */}
      {tab === "products" && (
        <div className="glass-panel p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-serif text-2xl font-semibold text-ink">Inventory &amp; Pricing</h2>
            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="btn-royal h-9 px-4 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Saree</span>
            </button>
          </div>

          {showAddForm && (
            <form
              onSubmit={addProduct}
              className="p-5 rounded-2xl bg-surface/85 border border-line grid sm:grid-cols-3 gap-4"
            >
              <input
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Saree Title *"
                className="h-10 px-3.5 rounded-xl bg-canvas border border-line text-xs text-ink sm:col-span-2"
              />
              <input
                required
                type="number"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                placeholder="Price (INR) *"
                className="h-10 px-3.5 rounded-xl bg-canvas border border-line text-xs text-ink"
              />
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as WeaveCategory)}
                className="h-10 px-3.5 rounded-xl bg-canvas border border-line text-xs text-ink"
              >
                {WEAVE_CATEGORIES.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
              <input
                value={newColor}
                onChange={(e) => setNewColor(e.target.value)}
                placeholder="Color Name"
                className="h-10 px-3.5 rounded-xl bg-canvas border border-line text-xs text-ink"
              />
              <input
                type="number"
                min={0}
                value={newStock}
                onChange={(e) => setNewStock(e.target.value)}
                placeholder="Stock Qty"
                className="h-10 px-3.5 rounded-xl bg-canvas border border-line text-xs text-ink"
              />
              <input
                value={newImage}
                onChange={(e) => setNewImage(e.target.value)}
                placeholder="Image URL (/images/products/...)"
                className="h-10 px-3.5 rounded-xl bg-canvas border border-line text-xs text-ink sm:col-span-2"
              />
              <button type="submit" className="btn-gold h-10 cursor-pointer">
                Save to Database
              </button>
            </form>
          )}

          <div className="divide-y divide-line">
            {products.map((p) => (
              <div
                key={p.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="relative w-12 h-16 rounded-lg overflow-hidden bg-surface shrink-0 border border-line">
                    <Image src={p.images[0]} alt={p.name} fill sizes="48px" className="object-cover" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-[0.14em] text-zari font-semibold">
                      {p.sku} · {p.weaveType}
                    </p>
                    <p className="font-serif text-lg font-semibold text-ink truncate">{p.name}</p>
                    <p className="text-xs font-bold text-ink tabular-nums">{formatINR(p.price)}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs text-muted">Stock:</span>
                  <button
                    type="button"
                    onClick={() => updateProductField(p, { stock: Math.max(0, p.stock - 1) })}
                    className="w-7 h-7 rounded-full border border-line text-xs font-bold cursor-pointer hover:border-sindoor"
                  >
                    −
                  </button>
                  <span className="w-7 text-center text-xs font-bold tabular-nums">{p.stock}</span>
                  <button
                    type="button"
                    onClick={() => updateProductField(p, { stock: p.stock + 1 })}
                    className="w-7 h-7 rounded-full border border-line text-xs font-bold cursor-pointer hover:border-sindoor"
                  >
                    +
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteProduct(p.id, p.name)}
                    aria-label={`Delete ${p.name}`}
                    className="ml-2 w-8 h-8 rounded-full text-muted hover:text-sindoor hover:bg-sindoor/10 flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: STORE SETTINGS */}
      {tab === "settings" && settings && (
        <form onSubmit={saveSettings} className="glass-panel p-5 sm:p-7 space-y-5 max-w-2xl">
          <h2 className="font-serif text-2xl font-semibold text-ink">
            Boutique Contact, UPI &amp; Shipping
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-muted mb-1">WhatsApp Number</label>
              <input
                value={settings.whatsappNumber}
                onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
                className="w-full h-10 px-3.5 rounded-xl bg-canvas border border-line text-sm text-ink"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted mb-1">Display Phone</label>
              <input
                value={settings.phoneDisplay}
                onChange={(e) => setSettings({ ...settings, phoneDisplay: e.target.value })}
                className="w-full h-10 px-3.5 rounded-xl bg-canvas border border-line text-sm text-ink"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted mb-1">UPI ID (for QR)</label>
              <input
                value={settings.upiId}
                onChange={(e) => setSettings({ ...settings, upiId: e.target.value })}
                className="w-full h-10 px-3.5 rounded-xl bg-canvas border border-line text-sm text-ink"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted mb-1">Store Email</label>
              <input
                value={settings.email}
                onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                className="w-full h-10 px-3.5 rounded-xl bg-canvas border border-line text-sm text-ink"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted mb-1">
                Free Shipping Threshold (₹)
              </label>
              <input
                type="number"
                value={settings.freeShippingThreshold}
                onChange={(e) =>
                  setSettings({ ...settings, freeShippingThreshold: Number(e.target.value) })
                }
                className="w-full h-10 px-3.5 rounded-xl bg-canvas border border-line text-sm text-ink"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted mb-1">
                Fall &amp; Pico Fee (₹)
              </label>
              <input
                type="number"
                value={settings.fallPicoFee}
                onChange={(e) => setSettings({ ...settings, fallPicoFee: Number(e.target.value) })}
                className="w-full h-10 px-3.5 rounded-xl bg-canvas border border-line text-sm text-ink"
              />
            </div>
          </div>
          <button type="submit" className="btn-royal h-11 px-7 cursor-pointer">
            Save Settings
          </button>
        </form>
      )}
    </div>
  );
}
