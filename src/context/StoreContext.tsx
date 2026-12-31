"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { CartItem, OrderRecord, Product, StoreSettings } from "@/lib/types";
import type { AuthUser } from "@/lib/user-auth";
import { DEFAULT_SETTINGS, PRODUCTS } from "@/lib/catalog";

interface StoreContextValue {
  products: Product[];
  settings: StoreSettings;
  user: AuthUser | null;
  isAdmin: boolean;
  signOut: () => Promise<void>;
  cart: CartItem[];
  cartCount: number;
  bagPulse: number;
  subtotal: number;
  addonsTotal: number;
  shippingFeeApplied: number;
  promoCode: string;
  promoDiscount: number;
  grandTotal: number;
  isCartOpen: boolean;
  isSearchOpen: boolean;
  quickViewProduct: Product | null;
  wishlist: string[];
  orders: OrderRecord[];
  openCart: () => void;
  closeCart: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  openQuickView: (product: Product) => void;
  closeQuickView: () => void;
  addToCart: (
    product: Product,
    quantity?: number,
    opts?: { fallPico?: boolean; kuchuTassels?: boolean; silent?: boolean }
  ) => void;
  updateQuantity: (key: string, nextQty: number) => void;
  removeFromCart: (key: string) => void;
  toggleItemAddon: (key: string, addon: "fallPico" | "kuchuTassels") => void;
  applyPromo: (code: string) => { ok: boolean; message: string };
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  saveOrder: (order: OrderRecord) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function makeCartKey(productId: string, fallPico: boolean, kuchuTassels: boolean) {
  return `${productId}:${fallPico ? 1 : 0}:${kuchuTassels ? 1 : 0}`;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [promoCode, setPromoCode] = useState("");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [bagPulse, setBagPulse] = useState(0);
  const hydratedRef = React.useRef(false);

  // Sync live products, store settings, and signed-in Google user
  useEffect(() => {
    let active = true;
    Promise.all([fetch("/api/products"), fetch("/api/settings"), fetch("/api/auth/me")])
      .then(async ([pRes, sRes, uRes]) => {
        if (!active) return;
        if (pRes.ok) {
          const pd = await pRes.json();
          if (Array.isArray(pd.products) && pd.products.length > 0) setProducts(pd.products);
        }
        if (sRes.ok) {
          const sd = await sRes.json();
          if (sd.settings) setSettings(sd.settings);
        }
        if (uRes.ok) {
          const ud = await uRes.json();
          if (ud.authenticated && ud.user) {
            setUser(ud.user);
            setIsAdmin(Boolean(ud.isAdmin));
          }
        }
      })
      .catch(() => {
        // fallback to static defaults
      });
    return () => {
      active = false;
    };
  }, []);

  const signOut = useCallback(async () => {
    await fetch("/api/auth/me", { method: "DELETE" });
    setUser(null);
    setIsAdmin(false);
  }, []);

  // Hydrate persisted bag, wishlist, and orders safely on mount BEFORE any save runs
  useEffect(() => {
    try {
      const rawCart = localStorage.getItem("anaisha_bag_v2");
      if (rawCart) {
        const parsed = JSON.parse(rawCart) as Array<{
          productId: string;
          quantity: number;
          fallPico: boolean;
          kuchuTassels: boolean;
        }>;
        const hydrated: CartItem[] = [];
        for (const line of parsed) {
          const p = products.find((x) => x.id === line.productId);
          if (p && line.quantity > 0) {
            hydrated.push({
              key: makeCartKey(p.id, Boolean(line.fallPico), Boolean(line.kuchuTassels)),
              product: p,
              quantity: Math.min(line.quantity, Math.max(1, p.stock)),
              fallPico: Boolean(line.fallPico),
              kuchuTassels: Boolean(line.kuchuTassels),
            });
          }
        }
        if (hydrated.length > 0) {
          queueMicrotask(() => setCart(hydrated));
        }
      }
      const rawWish = localStorage.getItem("anaisha_wish_v2");
      if (rawWish) {
        const parsedWish = JSON.parse(rawWish);
        if (Array.isArray(parsedWish) && parsedWish.length > 0) {
          queueMicrotask(() => setWishlist(parsedWish));
        }
      }
      const rawOrders = localStorage.getItem("anaisha_orders_v2");
      if (rawOrders) {
        const parsedOrders = JSON.parse(rawOrders);
        if (Array.isArray(parsedOrders) && parsedOrders.length > 0) {
          queueMicrotask(() => setOrders(parsedOrders));
        }
      }
    } catch {
      // ignore storage errors
    } finally {
      queueMicrotask(() => {
        hydratedRef.current = true;
      });
    }
  }, [products]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    try {
      const compact = cart.map((c) => ({
        productId: c.product.id,
        quantity: c.quantity,
        fallPico: c.fallPico,
        kuchuTassels: c.kuchuTassels,
      }));
      localStorage.setItem("anaisha_bag_v2", JSON.stringify(compact));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    try {
      localStorage.setItem("anaisha_wish_v2", JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    try {
      localStorage.setItem("anaisha_orders_v2", JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders]);

  // Global Cmd+K / Ctrl+K shortcut for instant search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsSearchOpen((v) => !v);
      } else if (e.key === "Escape") {
        setIsSearchOpen(false);
        setQuickViewProduct(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const addToCart = useCallback(
    (
      product: Product,
      quantity = 1,
      opts?: { fallPico?: boolean; kuchuTassels?: boolean; silent?: boolean }
    ) => {
      const fallPico = product.productType === "Saree" && Boolean(opts?.fallPico);
      const kuchuTassels = product.productType === "Saree" && Boolean(opts?.kuchuTassels);
      const key = makeCartKey(product.id, fallPico, kuchuTassels);

      setCart((prev) => {
        const idx = prev.findIndex((i) => i.key === key);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = {
            ...next[idx],
            quantity: Math.min(product.stock, next[idx].quantity + quantity),
          };
          return next;
        }
        return [...prev, { key, product, quantity: Math.min(product.stock, quantity), fallPico, kuchuTassels }];
      });
      setBagPulse((n) => n + 1);
      if (!opts?.silent) setIsCartOpen(true);
    },
    []
  );

  const updateQuantity = useCallback((key: string, nextQty: number) => {
    setCart((prev) =>
      nextQty <= 0
        ? prev.filter((i) => i.key !== key)
        : prev.map((i) => (i.key === key ? { ...i, quantity: Math.min(i.product.stock, nextQty) } : i))
    );
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const toggleItemAddon = useCallback((key: string, addon: "fallPico" | "kuchuTassels") => {
    setCart((prev) =>
      prev.map((i) => {
        if (i.key !== key) return i;
        const nextFall = addon === "fallPico" ? !i.fallPico : i.fallPico;
        const nextTassels = addon === "kuchuTassels" ? !i.kuchuTassels : i.kuchuTassels;
        return {
          ...i,
          fallPico: nextFall,
          kuchuTassels: nextTassels,
          key: makeCartKey(i.product.id, nextFall, nextTassels),
        };
      })
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setPromoCode("");
  }, []);

  const toggleWishlist = useCallback((productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  }, []);

  const isWishlisted = useCallback((id: string) => wishlist.includes(id), [wishlist]);

  const saveOrder = useCallback((order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
  }, []);

  const subtotal = useMemo(
    () => cart.reduce((sum, i) => sum + i.product.price * i.quantity, 0),
    [cart]
  );

  const addonsTotal = useMemo(
    () =>
      cart.reduce(
        (sum, i) =>
          sum +
          ((i.fallPico ? settings.fallPicoFee : 0) +
            (i.kuchuTassels ? settings.kuchuTasselsFee : 0)) *
            i.quantity,
        0
      ),
    [cart, settings.fallPicoFee, settings.kuchuTasselsFee]
  );

  const promoDiscount = useMemo(() => {
    const code = promoCode.trim().toUpperCase();
    if (!code || subtotal === 0) return 0;
    if (code === "WELCOME500" && subtotal >= 5000) return 500;
    if (code === "KASHI10") return Math.min(2500, Math.round(subtotal * 0.1));
    return 0;
  }, [promoCode, subtotal]);

  const applyPromo = useCallback(
    (code: string) => {
      const clean = code.trim().toUpperCase();
      if (clean === "WELCOME500") {
        if (subtotal < 5000) return { ok: false, message: "Minimum order ₹5,000 for WELCOME500." };
        setPromoCode(clean);
        return { ok: true, message: "₹500 welcome privilege applied." };
      }
      if (clean === "KASHI10") {
        setPromoCode(clean);
        return { ok: true, message: "10% Kashi privilege applied (up to ₹2,500)." };
      }
      return { ok: false, message: "Try WELCOME500 or KASHI10." };
    },
    [subtotal]
  );

  const shippingFeeApplied =
    subtotal === 0 || subtotal >= settings.freeShippingThreshold ? 0 : settings.shippingFee;

  const grandTotal = Math.max(0, subtotal + addonsTotal + shippingFeeApplied - promoDiscount);
  const cartCount = useMemo(() => cart.reduce((sum, i) => sum + i.quantity, 0), [cart]);

  const value = useMemo<StoreContextValue>(
    () => ({
      products,
      settings,
      user,
      isAdmin,
      signOut,
      cart,
      cartCount,
      bagPulse,
      subtotal,
      addonsTotal,
      shippingFeeApplied,
      promoCode,
      promoDiscount,
      grandTotal,
      isCartOpen,
      isSearchOpen,
      quickViewProduct,
      wishlist,
      orders,
      openCart: () => setIsCartOpen(true),
      closeCart: () => setIsCartOpen(false),
      openSearch: () => setIsSearchOpen(true),
      closeSearch: () => setIsSearchOpen(false),
      openQuickView: (p) => setQuickViewProduct(p),
      closeQuickView: () => setQuickViewProduct(null),
      addToCart,
      updateQuantity,
      removeFromCart,
      toggleItemAddon,
      applyPromo,
      clearCart,
      toggleWishlist,
      isWishlisted,
      saveOrder,
    }),
    [
      products,
      settings,
      user,
      isAdmin,
      signOut,
      cart,
      cartCount,
      bagPulse,
      subtotal,
      addonsTotal,
      shippingFeeApplied,
      promoCode,
      promoDiscount,
      grandTotal,
      isCartOpen,
      isSearchOpen,
      quickViewProduct,
      wishlist,
      orders,
      addToCart,
      updateQuantity,
      removeFromCart,
      toggleItemAddon,
      applyPromo,
      clearCart,
      toggleWishlist,
      isWishlisted,
      saveOrder,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
