"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { motion } from "motion/react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
} from "lucide-react";
import type { Product } from "@/lib/types";
import { formatINR } from "@/lib/catalog";
import { useStore } from "@/context/StoreContext";
import { SPRING_SNAPPY } from "@/lib/apple-motion";

const SilkStage3D = dynamic(
  () => import("@/components/SilkStage3D").then((m) => m.SilkStage3D),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full rounded-[18px] bg-[#160F0C] border border-[#D4A24C]/30 flex items-center justify-center text-xs text-[#F7ECDC]/70">
        Loading silk showcase…
      </div>
    ),
  }
);

export function HeroAtelier({ showcase, city }: { showcase: Product[]; city: string }) {
  const { addToCart } = useStore();
  const slides = showcase.slice(0, 5);
  const [active, setActive] = useState(0);
  const [viewMode, setViewMode] = useState<"3d" | "photo">("3d");
  const [addedId, setAddedId] = useState<string | null>(null);

  const current = slides[active] ?? slides[0];
  if (!current) return null;

  const snapTo = (idx: number) => setActive(Math.max(0, Math.min(slides.length - 1, idx)));

  const handleQuickAdd = () => {
    addToCart(current, 1);
    setAddedId(current.id);
    setTimeout(() => setAddedId(null), 1500);
  };

  return (
    <section className="pt-12 sm:pt-16 pb-10 sm:pb-14 px-4 sm:px-6 overflow-hidden">
      {/* Section Header */}
      <div className="max-w-3xl mx-auto text-center">
        <p className="eyebrow mb-2">Featured Looms · {city}</p>
        <h2 className="display text-[34px] sm:text-[48px] text-ink">
          Examine Every Zari Thread &amp; Silk Fold
        </h2>
        <div className="w-12 h-px bg-zari/65 mx-auto mt-4" />
      </div>

      {/* Luxury Silk Showroom Stage */}
      <div className="max-w-7xl mx-auto mt-8 sm:mt-10">
        <div className="glass-panel p-4 sm:p-7 overflow-hidden">
          <div className="grid lg:grid-cols-12 gap-6 sm:gap-9 items-center">
            {/* Interactive 3D WebGL Silk Cloth / Studio Photo */}
            <div className="lg:col-span-7 relative">
              {viewMode === "3d" ? (
                <SilkStage3D
                  imageSrc={current.images[0]}
                  alt={current.name}
                  colorHex={current.colorHex}
                  className="aspect-[4/3] sm:aspect-[16/11] w-full"
                />
              ) : (
                <div className="relative aspect-[4/3] sm:aspect-[16/11] rounded-[18px] overflow-hidden bg-surface border border-line">
                  <Image
                    key={current.id}
                    src={current.images[0]}
                    alt={current.name}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 60vw"
                    className="object-cover"
                  />
                </div>
              )}

              {/* Drape / Photo Mode Toggle */}
              <div className="absolute top-3.5 right-3.5 z-20 inline-flex items-center gap-0.5 p-1 rounded-full bg-black/60 backdrop-blur-md border border-[#D4A24C]/35">
                <button
                  type="button"
                  onClick={() => setViewMode("3d")}
                  aria-pressed={viewMode === "3d"}
                  className={`btn-tactile h-7 px-3 rounded-full text-[11px] font-medium cursor-pointer transition-colors ${
                    viewMode === "3d"
                      ? "bg-[#ECC373] text-[#140D0A]"
                      : "text-[#F7ECDC]/80 hover:text-white"
                  }`}
                >
                  Drape View
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("photo")}
                  aria-pressed={viewMode === "photo"}
                  className={`btn-tactile h-7 px-3 rounded-full text-[11px] font-medium cursor-pointer transition-colors ${
                    viewMode === "photo"
                      ? "bg-[#ECC373] text-[#140D0A]"
                      : "text-[#F7ECDC]/80 hover:text-white"
                  }`}
                >
                  Studio Photo
                </button>
              </div>
            </div>

            {/* Right: Instant-Shop Saree Dossier */}
            <div className="lg:col-span-5 flex flex-col justify-center text-left px-1 sm:px-2">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-muted">
                <span
                  className="w-2.5 h-2.5 rounded-full ring-1 ring-line-strong"
                  style={{ backgroundColor: current.colorHex }}
                />
                <span className="text-zari font-semibold">{current.weaveType}</span>
                <span>·</span>
                <span>{current.loomHours} Loom Hrs</span>
              </div>

              <h2 className="mt-2.5 font-serif text-[30px] sm:text-[38px] font-semibold leading-[1.08] text-ink">
                {current.name}
              </h2>

              <p className="mt-3 text-sm text-muted leading-relaxed line-clamp-3">
                {current.shortDescription}
              </p>

              {/* Clean Couture Pricing */}
              <div className="mt-5 flex flex-wrap items-baseline gap-2.5 tabular-nums">
                <span className="text-2xl font-bold text-ink">{formatINR(current.price)}</span>
                {current.compareAtPrice && current.compareAtPrice > current.price && (
                  <span className="text-sm text-muted line-through">
                    {formatINR(current.compareAtPrice)}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-leaf font-medium">
                {current.stock <= 2
                  ? `Only ${current.stock} heirloom piece${current.stock > 1 ? "s" : ""} left · Ships in 2–4 days`
                  : "In stock · Free insured shipping across India"}
              </p>

              {/* Instant Shop Actions */}
              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleQuickAdd}
                  className="btn-royal h-11 px-6 inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  {addedId === current.id ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Added to Bag</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      <span>Add to Bag</span>
                    </>
                  )}
                </button>

                <Link
                  href={`/product/${current.slug}`}
                  className="btn-outline h-11 px-5 inline-flex items-center justify-center"
                >
                  Details
                </Link>

                <div className="inline-flex items-center gap-1.5 ml-auto">
                  <button
                    type="button"
                    onClick={() => snapTo(active - 1)}
                    disabled={active === 0}
                    aria-label="Previous saree"
                    className="btn-tactile w-9 h-9 rounded-full bg-canvas border border-line flex items-center justify-center text-ink disabled:opacity-30 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => snapTo(active + 1)}
                    disabled={active === slides.length - 1}
                    aria-label="Next saree"
                    className="btn-tactile w-9 h-9 rounded-full bg-canvas border border-line flex items-center justify-center text-ink disabled:opacity-30 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Spring-Gliding Saree Shade Selector */}
        <div className="mt-5 flex items-center justify-center">
          <div
            role="tablist"
            aria-label="Switch 3D saree shade"
            className="inline-flex items-center gap-1 p-1.5 rounded-full glass-panel overflow-x-auto max-w-full no-scrollbar"
          >
            {slides.map((item, idx) => {
              const selected = idx === active;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => snapTo(idx)}
                  className={`relative h-8 px-3.5 rounded-full text-xs font-medium inline-flex items-center gap-2 whitespace-nowrap cursor-pointer transition-colors ${
                    selected ? "text-[#FFFAF3]" : "text-muted hover:text-ink"
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="hero-saree-pill"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-full bg-sindoor -z-0"
                    />
                  )}
                  <span
                    className="relative z-10 w-2.5 h-2.5 rounded-full ring-1 ring-white/50 shrink-0"
                    style={{ backgroundColor: item.colorHex }}
                  />
                  <span className="relative z-10">{item.color.split(" ")[0]}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
