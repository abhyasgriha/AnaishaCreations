"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { MessageCircle, ShoppingBag, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { buildWhatsAppUrl, formatINR } from "@/lib/catalog";

export function QuickViewModal() {
  const { quickViewProduct, closeQuickView, addToCart, settings } = useStore();
  const [fallPico, setFallPico] = useState(false);

  return (
    <AnimatePresence>
      {quickViewProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeQuickView}
            className="absolute inset-0 bg-black/55 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="relative w-full max-w-2xl glass-panel-strong rounded-[24px] overflow-hidden grid sm:grid-cols-2"
          >
            <button
              type="button"
              onClick={closeQuickView}
              aria-label="Close quick view"
              className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-black/55 text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="relative aspect-[3/4] sm:aspect-auto sm:min-h-[420px] bg-surface">
              <Image
                src={quickViewProduct.images[0]}
                alt={quickViewProduct.name}
                fill
                sizes="(max-width: 640px) 100vw, 340px"
                className="object-cover"
              />
            </div>

            <div className="p-6 flex flex-col justify-between">
              <div>
                <p className="eyebrow">{quickViewProduct.weaveType}</p>
                <h3 className="mt-1.5 font-serif text-2xl font-semibold text-ink leading-tight">
                  {quickViewProduct.name}
                </h3>
                <p className="mt-2 text-xl font-bold text-ink tabular-nums">
                  {formatINR(quickViewProduct.price)}
                </p>
                <p className="mt-3 text-xs text-muted leading-relaxed">
                  {quickViewProduct.shortDescription}
                </p>

                <dl className="mt-4 grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-surface/80 border border-line">
                    <dt className="text-muted text-[10px] uppercase">Fabric</dt>
                    <dd className="font-medium text-ink truncate mt-0.5">{quickViewProduct.fabric}</dd>
                  </div>
                  <div className="p-2.5 rounded-xl bg-surface/80 border border-line">
                    <dt className="text-muted text-[10px] uppercase">Weave Time</dt>
                    <dd className="font-medium text-ink mt-0.5">{quickViewProduct.loomHours} hrs</dd>
                  </div>
                </dl>

                {quickViewProduct.productType === "Saree" && (
                  <label className="mt-4 flex items-center gap-2 text-xs text-ink cursor-pointer">
                    <input
                      type="checkbox"
                      checked={fallPico}
                      onChange={(e) => setFallPico(e.target.checked)}
                      className="accent-sindoor"
                    />
                    <span>Add Boutique Fall &amp; Pico (+{formatINR(settings.fallPicoFee)})</span>
                  </label>
                )}
              </div>

              <div className="mt-6 space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    addToCart(quickViewProduct, 1, { fallPico });
                    closeQuickView();
                  }}
                  className="btn-royal h-11 w-full inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Bag</span>
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href={`/product/${quickViewProduct.slug}`}
                    onClick={closeQuickView}
                    className="btn-outline h-10 inline-flex items-center justify-center text-[11px]"
                  >
                    Full Dossier
                  </Link>
                  <a
                    href={buildWhatsAppUrl(
                      `Namaste Anaisha Creations! I'd love a daylight drape video for ${quickViewProduct.name} (${quickViewProduct.sku}).`,
                      settings
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-10 rounded-full bg-leaf/12 border border-leaf/30 text-leaf text-[11px] font-semibold uppercase tracking-[0.08em] inline-flex items-center justify-center gap-1.5 hover:bg-leaf hover:text-white transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
