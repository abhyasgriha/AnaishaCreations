"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Search, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/lib/catalog";

const QUICK_TERMS = ["Katan Silk", "Bridal Red", "Organza", "Emerald", "Tissue Gold", "Suit Set"];

export function SearchOverlay() {
  const { isSearchOpen, closeSearch, products } = useStore();
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.slice(0, 5);
    return products
      .filter((p) =>
        `${p.name} ${p.weaveType} ${p.color} ${p.fabric} ${p.occasion.join(" ")}`
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 6);
  }, [products, query]);

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeSearch}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            className="relative w-full max-w-xl glass-panel-strong rounded-[22px] overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 h-14 border-b border-line">
              <Search className="w-4 h-4 text-zari shrink-0" />
              <input
                type="search"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Katan silk, bridal red, organza, suit sets…"
                className="flex-1 bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
              />
              <button
                type="button"
                onClick={closeSearch}
                aria-label="Close search"
                className="w-8 h-8 rounded-full flex items-center justify-center text-muted hover:text-ink cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-4 py-2.5 border-b border-line flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {QUICK_TERMS.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => setQuery(term)}
                  className="glass-pill h-7 px-3 text-[11px] text-muted hover:text-ink whitespace-nowrap cursor-pointer"
                >
                  {term}
                </button>
              ))}
            </div>

            <div className="max-h-[56vh] overflow-y-auto p-2.5">
              {results.length === 0 ? (
                <p className="py-10 text-center text-sm text-muted">
                  No weaves matched &ldquo;{query}&rdquo;. Try Katan, Organza, or Bridal.
                </p>
              ) : (
                <ul className="space-y-1">
                  {results.map((p) => (
                    <li key={p.id}>
                      <Link
                        href={`/product/${p.slug}`}
                        onClick={closeSearch}
                        className="flex items-center gap-3.5 p-2 rounded-xl hover:bg-sindoor/8 transition-colors group"
                      >
                        <div className="relative w-12 h-16 rounded-lg overflow-hidden bg-surface shrink-0 border border-line">
                          <Image src={p.images[0]} alt={p.name} fill sizes="48px" className="object-cover" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[10px] uppercase tracking-[0.15em] text-zari font-semibold">
                            {p.weaveType}
                          </p>
                          <p className="font-serif text-lg font-semibold text-ink truncate group-hover:text-sindoor">
                            {p.name}
                          </p>
                        </div>
                        <span className="text-sm font-bold text-ink tabular-nums shrink-0">
                          {formatINR(p.price)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
