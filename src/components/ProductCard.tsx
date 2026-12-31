"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Eye, Heart, ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/types";
import { formatINR } from "@/lib/catalog";
import { useStore } from "@/context/StoreContext";
import { Card3D } from "@/components/Card3D";

export function ProductCard({
  product,
  priority = false,
}: {
  product: Product;
  priority?: boolean;
}) {
  const { toggleWishlist, isWishlisted, openQuickView, addToCart } = useStore();
  const [justAdded, setJustAdded] = useState(false);

  const saved = isWishlisted(product.id);
  const soldOut = product.stock <= 0;

  const handleQuickAdd = () => {
    if (soldOut) return;
    addToCart(product, 1, { silent: true });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  };

  return (
    <Card3D className="group glass-card p-2.5 sm:p-3 flex flex-col" maxTilt={6}>
      {/* Tall 3:4 Couture Portrait Stage with Hover Gold Inner Frame */}
      <div className="relative aspect-[3/4] bg-surface overflow-hidden rounded-[12px] couture-frame">
        <Link href={`/product/${product.slug}`} className="block w-full h-full">
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            priority={priority}
            sizes="(max-width: 640px) 50vw, (max-width: 1280px) 33vw, 25vw"
            className="object-cover transition duration-700 ease-out group-hover:scale-[1.06]"
          />
        </Link>

        {/* Quiet-Luxury Provenance & Scarcity Tag */}
        {product.stock <= 2 && (
          <span className="absolute left-2.5 top-2.5 z-10 px-2.5 py-1 rounded-[4px] bg-[#160F0C]/82 backdrop-blur-md text-[#ECC373] border border-[#D4A24C]/45 text-[9px] uppercase tracking-[0.18em] font-semibold pointer-events-none">
            {soldOut ? "Reserved" : `Only ${product.stock} Left`}
          </span>
        )}

        {/* Top-Right Wishlist & Quick View */}
        <div className="absolute top-2.5 right-2.5 z-20 flex flex-col gap-1.5 card-3d-pop">
          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name}`}
            aria-pressed={saved}
            className={`btn-tactile w-8 h-8 rounded-[6px] flex items-center justify-center backdrop-blur-md border transition-colors cursor-pointer ${
              saved
                ? "bg-sindoor text-white border-[#ECC373]/60"
                : "bg-[#160F0C]/55 text-[#F7ECDC] border-white/20 hover:bg-sindoor hover:border-[#ECC373]/60"
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${saved ? "fill-current" : ""}`} />
          </button>

          <button
            type="button"
            onClick={() => openQuickView(product)}
            aria-label={`Quick view ${product.name}`}
            className="hidden sm:flex btn-tactile w-8 h-8 rounded-[6px] bg-[#160F0C]/55 text-[#F7ECDC] border border-white/20 hover:bg-[#160F0C] items-center justify-center backdrop-blur-md opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Couture Editorial Caption + Sharp-Beveled Royal CTA */}
      <div className="pt-3.5 px-1 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.16em] text-muted">
          <span className="inline-flex items-center gap-1.5 truncate">
            <span
              className="w-2.5 h-2.5 rounded-full ring-1 ring-line-strong shrink-0"
              style={{ backgroundColor: product.colorHex }}
            />
            <span className="truncate">{product.weaveType}</span>
          </span>
          <span className="hidden sm:inline shrink-0 text-zari font-medium">
            {product.loomHours}h
          </span>
        </div>

        <Link
          href={`/product/${product.slug}`}
          className="mt-1.5 font-serif text-[16px] sm:text-[20px] font-semibold leading-[1.2] text-ink line-clamp-2 hover:text-sindoor transition-colors"
        >
          {product.name}
        </Link>

        <div className="mt-2 flex items-baseline gap-2 tabular-nums">
          <span className="text-[15px] font-semibold text-ink">{formatINR(product.price)}</span>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span className="text-xs text-muted line-through">
              {formatINR(product.compareAtPrice)}
            </span>
          )}
        </div>

        {!soldOut && (
          <button
            type="button"
            onClick={handleQuickAdd}
            className="mt-auto pt-3 w-full cursor-pointer"
          >
            <span
              className={`h-9 w-full inline-flex items-center justify-center gap-1.5 ${
                justAdded
                  ? "rounded-[6px] bg-leaf text-white text-[10px] font-semibold uppercase tracking-[0.16em]"
                  : "btn-royal text-[10px]"
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Added to Bag</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Add to Bag</span>
                </>
              )}
            </span>
          </button>
        )}
      </div>
    </Card3D>
  );
}
