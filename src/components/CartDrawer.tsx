"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, animate, motion, useMotionValue } from "motion/react";
import { Minus, Plus, Tag, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/lib/catalog";
import { projectMomentum, rubberband, SPRING_SHEET } from "@/lib/apple-motion";

export function CartDrawer() {
  const {
    cart,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeFromCart,
    toggleItemAddon,
    subtotal,
    addonsTotal,
    shippingFeeApplied,
    promoCode,
    promoDiscount,
    applyPromo,
    grandTotal,
    settings,
  } = useStore();
  const [promoInput, setPromoInput] = useState("");
  const [promoMsg, setPromoMsg] = useState<string | null>(null);
  const sheetX = useMotionValue(0);
  const dragRef = useRef({
    active: false,
    pointerId: -1,
    startX: 0,
    history: [] as Array<{ x: number; t: number }>,
  });

  const remaining = Math.max(0, settings.freeShippingThreshold - subtotal);
  const pct = Math.min(100, Math.round((subtotal / Math.max(1, settings.freeShippingThreshold)) * 100));

  const onHeaderPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button, a")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    sheetX.stop();
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX - sheetX.get(),
      history: [{ x: e.clientX, t: performance.now() }],
    };
  };

  const onHeaderPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragRef.current;
    if (!st.active || st.pointerId !== e.pointerId) return;
    const raw = e.clientX - st.startX;
    sheetX.set(raw < 0 ? rubberband(raw, 260, 0.35) : raw);
    st.history.push({ x: e.clientX, t: performance.now() });
    if (st.history.length > 5) st.history.shift();
  };

  const onHeaderPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragRef.current;
    if (!st.active || st.pointerId !== e.pointerId) return;
    st.active = false;
    let velocity = 0;
    if (st.history.length >= 2) {
      const a = st.history[0];
      const b = st.history[st.history.length - 1];
      const dt = (b.t - a.t) / 1000;
      if (dt > 0.004) velocity = (b.x - a.x) / dt;
    }
    const projected = sheetX.get() + projectMomentum(velocity, 0.99);
    if (projected > 140) {
      closeCart();
      sheetX.set(0);
    } else {
      animate(sheetX, 0, { ...SPRING_SHEET, velocity });
    }
  };

  const handlePromo = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyPromo(promoInput);
    setPromoMsg(res.message);
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Shopping Bag">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/45 backdrop-blur-xs"
            onClick={closeCart}
          />
          <motion.div
            style={{ x: sheetX }}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={SPRING_SHEET}
            className="absolute inset-y-0 sm:inset-y-3 right-0 sm:right-3 w-full sm:max-w-md glass-panel-strong sm:rounded-[24px] flex flex-col overflow-hidden"
          >
            {/* Draggable Header */}
            <div
              onPointerDown={onHeaderPointerDown}
              onPointerMove={onHeaderPointerMove}
              onPointerUp={onHeaderPointerUp}
              onPointerCancel={onHeaderPointerUp}
              className="flex items-center justify-between h-16 px-6 border-b border-line select-none touch-none cursor-grab active:cursor-grabbing"
            >
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-zari font-semibold">
                  Anaisha Atelier
                </p>
                <h2 className="font-serif text-2xl font-semibold leading-none text-ink mt-0.5">
                  Shopping Bag
                </h2>
              </div>
              <button
                type="button"
                onClick={closeCart}
                aria-label="Close shopping bag"
                className="btn-tactile w-8 h-8 rounded-full bg-ink/8 flex items-center justify-center text-ink cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {cart.length > 0 && (
              <div className="px-6 py-3 border-b border-line text-xs bg-surface/65">
                {remaining === 0 ? (
                  <p className="text-leaf font-semibold">
                    Complimentary Insured Pan-India Shipping Unlocked
                  </p>
                ) : (
                  <p className="text-muted">
                    Add <span className="text-ink font-semibold">{formatINR(remaining)}</span> for
                    free insured dispatch.
                  </p>
                )}
                <div className="mt-2 h-1.5 rounded-full bg-line overflow-hidden">
                  <div
                    className="h-full bg-sindoor rounded-full transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto overscroll-contain px-6">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center gap-4 py-16">
                  <p className="font-serif text-2xl font-semibold text-ink">
                    Your trousseau bag is empty
                  </p>
                  <p className="text-sm text-muted max-w-xs">
                    Discover pure mulberry Katan, Kora organza, and bridal zari weaves straight from
                    Varanasi.
                  </p>
                  <Link
                    href="/shop"
                    onClick={closeCart}
                    className="btn-royal h-11 px-7 inline-flex items-center"
                  >
                    Explore Sarees
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-line">
                  {cart.map((item) => (
                    <li key={item.key} className="py-5 flex gap-4">
                      <Link
                        href={`/product/${item.product.slug}`}
                        onClick={closeCart}
                        className="relative w-20 h-[106px] shrink-0 bg-surface rounded-[12px] overflow-hidden border border-line"
                      >
                        <Image
                          src={item.product.images[0]}
                          alt={item.product.name}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      </Link>
                      <div className="flex-1 min-w-0 flex flex-col">
                        <div className="flex justify-between gap-2">
                          <div>
                            <Link
                              href={`/product/${item.product.slug}`}
                              onClick={closeCart}
                              className="font-serif text-lg font-semibold text-ink leading-snug line-clamp-2 hover:text-sindoor"
                            >
                              {item.product.name}
                            </Link>
                            <p className="text-[11px] text-muted mt-0.5">{item.product.weaveType}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.key)}
                            aria-label={`Remove ${item.product.name}`}
                            className="w-7 h-7 -mt-1 -mr-1.5 rounded-full flex items-center justify-center text-muted hover:text-sindoor cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {item.product.productType === "Saree" && (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            <button
                              type="button"
                              onClick={() => toggleItemAddon(item.key, "fallPico")}
                              aria-pressed={item.fallPico}
                              className={`glass-pill h-7 px-2.5 text-[11px] font-medium cursor-pointer ${
                                item.fallPico ? "is-active" : "text-muted hover:text-ink"
                              }`}
                            >
                              Fall &amp; Pico +{formatINR(settings.fallPicoFee)}
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleItemAddon(item.key, "kuchuTassels")}
                              aria-pressed={item.kuchuTassels}
                              className={`glass-pill h-7 px-2.5 text-[11px] font-medium cursor-pointer ${
                                item.kuchuTassels ? "is-active" : "text-muted hover:text-ink"
                              }`}
                            >
                              Tassels +{formatINR(settings.kuchuTasselsFee)}
                            </button>
                          </div>
                        )}

                        <div className="mt-auto pt-3 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-full bg-surface border border-line">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.key, item.quantity - 1)}
                              aria-label="Decrease quantity"
                              className="w-7 h-7 flex items-center justify-center text-ink hover:text-sindoor cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-7 text-center text-xs font-semibold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.key, item.quantity + 1)}
                              disabled={item.quantity >= item.product.stock}
                              aria-label="Increase quantity"
                              className="w-7 h-7 flex items-center justify-center text-ink hover:text-sindoor disabled:opacity-30 cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <p className="text-[15px] font-bold text-ink tabular-nums">
                            {formatINR(item.product.price * item.quantity)}
                          </p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-line px-6 py-4 bg-surface/75">
                <form onSubmit={handlePromo} className="flex gap-2 mb-3">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-zari absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="Code: WELCOME500 or KASHI10"
                      className="w-full h-9 pl-8 pr-3 rounded-full bg-canvas border border-line text-xs text-ink placeholder:text-muted"
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn-outline h-9 px-4 text-[11px] cursor-pointer shrink-0"
                  >
                    Apply
                  </button>
                </form>
                {promoMsg && <p className="text-[11px] text-zari mb-2.5">{promoMsg}</p>}

                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-muted">
                    <span>Subtotal</span>
                    <span className="tabular-nums text-ink font-medium">{formatINR(subtotal)}</span>
                  </div>
                  {addonsTotal > 0 && (
                    <div className="flex justify-between text-muted">
                      <span>Boutique Finishing</span>
                      <span className="tabular-nums text-ink font-medium">
                        {formatINR(addonsTotal)}
                      </span>
                    </div>
                  )}
                  {promoDiscount > 0 && (
                    <div className="flex justify-between text-leaf font-medium">
                      <span>Privilege ({promoCode})</span>
                      <span className="tabular-nums">-{formatINR(promoDiscount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-muted">
                    <span>Insured Shipping</span>
                    <span className="tabular-nums text-ink font-medium">
                      {shippingFeeApplied === 0 ? "Free" : formatINR(shippingFeeApplied)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-line text-base font-bold text-ink">
                    <span>Total</span>
                    <span className="tabular-nums">{formatINR(grandTotal)}</span>
                  </div>
                </div>

                <Link
                  href="/checkout"
                  onClick={closeCart}
                  className="btn-royal mt-4 h-11 w-full flex items-center justify-center"
                >
                  Proceed to Checkout
                </Link>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
