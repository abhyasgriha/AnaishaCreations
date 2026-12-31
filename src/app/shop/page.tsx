"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { WEAVE_CATEGORIES } from "@/lib/catalog";
import { ProductCard } from "@/components/ProductCard";

const SHADES = [
  { id: "", label: "All Shades", hex: "" },
  { id: "red", label: "Sindoor Red", hex: "#8B1E24" },
  { id: "gold", label: "Gold", hex: "#C9A55C" },
  { id: "green", label: "Emerald", hex: "#145A43" },
  { id: "magenta", label: "Rani", hex: "#8A1C59" },
  { id: "pink", label: "Peach & Rose", hex: "#E3A694" },
  { id: "blue", label: "Midnight", hex: "#1B2A4A" },
];

function ShopContent() {
  const params = useSearchParams();
  const { products, wishlist } = useStore();

  const [category, setCategory] = useState(params.get("category") || "");
  const [occasion, setOccasion] = useState(params.get("occasion") || "");
  const [shade, setShade] = useState(params.get("shade") || "");
  const [wishlistOnly, setWishlistOnly] = useState(params.get("wishlist") === "1");
  const [query, setQuery] = useState(params.get("q") || "");
  const [sort, setSort] = useState<"featured" | "price-asc" | "price-desc">("featured");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (wishlistOnly && !wishlist.includes(p.id)) return false;
      if (category && p.category !== category) return false;
      if (occasion && !p.occasion.includes(occasion as never)) return false;
      if (shade && p.shade !== shade) return false;
      if (q && !`${p.name} ${p.weaveType} ${p.color} ${p.fabric}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
    if (sort === "price-asc") return [...list].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [products, wishlist, wishlistOnly, category, occasion, shade, query, sort]);

  const hasFilters = Boolean(category || occasion || shade || query || wishlistOnly);

  const clearAll = () => {
    setCategory("");
    setOccasion("");
    setShade("");
    setQuery("");
    setWishlistOnly(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <p className="eyebrow mb-1.5">Anaisha Creations · Varanasi</p>
          <h1 className="display text-[38px] sm:text-[54px] text-ink">
            {wishlistOnly ? "Your Saved Sarees" : "The Banarasi Collection"}
          </h1>
          <p className="text-sm text-muted mt-1.5">
            {filtered.length} handwoven piece{filtered.length === 1 ? "" : "s"} available
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-zari absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Katan, Organza, Red, Suit…"
            className="w-full h-11 pl-10 pr-9 rounded-full glass-panel text-sm text-ink placeholder:text-muted focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="w-7 h-7 rounded-full flex items-center justify-center absolute right-2 top-1/2 -translate-y-1/2 text-muted hover:text-ink cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Filter Dock */}
      <div className="glass-panel p-4 sm:p-5 mb-8 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCategory("")}
            aria-pressed={category === ""}
            className="glass-pill h-9 px-4 text-xs font-medium cursor-pointer"
          >
            All Weaves
          </button>
          {WEAVE_CATEGORIES.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => setCategory(category === w.id ? "" : w.id)}
              aria-pressed={category === w.id}
              className="glass-pill h-9 px-4 text-xs font-medium cursor-pointer"
            >
              {w.name}
            </button>
          ))}
        </div>

        <div className="pt-3 border-t border-line flex flex-wrap items-center justify-between gap-3">
          {/* Shades */}
          <div className="flex flex-wrap items-center gap-1.5">
            {SHADES.map((s) => (
              <button
                key={s.id || "all"}
                type="button"
                onClick={() => setShade(s.id)}
                aria-pressed={shade === s.id}
                className="glass-pill h-8 px-3 text-[11px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                {s.hex && (
                  <span
                    className="w-2.5 h-2.5 rounded-full ring-1 ring-white/45"
                    style={{ backgroundColor: s.hex }}
                  />
                )}
                <span>{s.label}</span>
              </button>
            ))}
          </div>

          {/* Occasion + Sort */}
          <div className="flex flex-wrap items-center gap-2">
            <SlidersHorizontal className="w-3.5 h-3.5 text-zari hidden sm:block" />
            <div className="relative inline-flex items-center">
              <select
                value={occasion}
                onChange={(e) => setOccasion(e.target.value)}
                aria-label="Filter by occasion"
                className="appearance-none h-9 pl-3.5 pr-8 rounded-full bg-surface border border-line text-xs text-ink cursor-pointer"
              >
                <option value="">All Occasions</option>
                <option value="Bridal">Bridal</option>
                <option value="Festive">Festive</option>
                <option value="Reception">Reception</option>
                <option value="Daytime">Daytime</option>
                <option value="Heritage">Heritage</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-muted pointer-events-none absolute right-2.5" />
            </div>

            <div className="relative inline-flex items-center">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as never)}
                aria-label="Sort sarees"
                className="appearance-none h-9 pl-3.5 pr-8 rounded-full bg-surface border border-line text-xs text-ink cursor-pointer"
              >
                <option value="featured">Sort: Curated</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-muted pointer-events-none absolute right-2.5" />
            </div>

            {hasFilters && (
              <button
                type="button"
                onClick={clearAll}
                className="h-9 px-3 text-xs font-semibold text-sindoor hover:underline cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="glass-panel p-14 text-center space-y-4">
          <p className="font-serif text-3xl text-ink">No weaves matched those filters</p>
          <button
            type="button"
            onClick={clearAll}
            className="btn-royal h-11 px-7 cursor-pointer"
          >
            Show All Sarees
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {filtered.map((p, idx) => (
            <ProductCard key={p.id} product={p} priority={idx < 4} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-6 py-20 text-sm text-muted">Loading Banarasi collection…</div>}>
      <ShopContent />
    </Suspense>
  );
}
