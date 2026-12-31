"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import {
  Box,
  Check,
  Heart,
  Image as ImageIcon,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Video,
} from "lucide-react";
import type { Product } from "@/lib/types";
import { buildWhatsAppUrl, formatINR, getDiscountPercent } from "@/lib/catalog";
import { useStore } from "@/context/StoreContext";

const SilkStage3D = dynamic(
  () => import("@/components/SilkStage3D").then((m) => m.SilkStage3D),
  {
    ssr: false,
    loading: () => (
      <div className="aspect-[3/4] w-full rounded-[20px] bg-[#160F0C] border border-[#D4A24C]/30 flex items-center justify-center text-xs text-[#F7ECDC]/70">
        Loading Live 3D Silk Drape…
      </div>
    ),
  }
);

export function ProductDetailClient({ product }: { product: Product }) {
  const router = useRouter();
  const { addToCart, toggleWishlist, isWishlisted, settings } = useStore();
  const [activeImg, setActiveImg] = useState(0);
  const [mode, setMode] = useState<"photos" | "3d">("photos");
  const [fallPico, setFallPico] = useState(false);
  const [kuchuTassels, setKuchuTassels] = useState(false);
  const [pincode, setPincode] = useState("");
  const [pinMsg, setPinMsg] = useState<string | null>(null);
  const [added, setAdded] = useState(false);

  const saved = isWishlisted(product.id);
  const isSaree = product.productType === "Saree";
  const discount = getDiscountPercent(product.price, product.compareAtPrice);
  const totalUnit =
    product.price +
    (isSaree && fallPico ? settings.fallPicoFee : 0) +
    (isSaree && kuchuTassels ? settings.kuchuTasselsFee : 0);

  const handleAdd = () => {
    addToCart(product, 1, { fallPico, kuchuTassels });
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  const handleBuyNow = () => {
    addToCart(product, 1, { fallPico, kuchuTassels, silent: true });
    router.push("/checkout");
  };

  const checkPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (/^\d{6}$/.test(pincode.trim())) {
      setPinMsg(`Insured delivery to ${pincode.trim()} in 3–5 business days from Varanasi.`);
    } else {
      setPinMsg("Please enter a valid 6-digit Indian PIN code.");
    }
  };

  return (
    <>
    <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start pb-20 lg:pb-0">
      {/* Left Gallery: Photos / Live 3D Drape */}
      <div className="lg:col-span-7 space-y-4 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="inline-flex items-center gap-1 p-1 rounded-full glass-panel">
            <button
              type="button"
              onClick={() => setMode("photos")}
              aria-pressed={mode === "photos"}
              className={`btn-tactile h-8 px-3.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                mode === "photos" ? "bg-sindoor text-white" : "text-muted hover:text-ink"
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5 shrink-0" />
              <span>Studio Photos</span>
            </button>
            <button
              type="button"
              onClick={() => setMode("3d")}
              aria-pressed={mode === "3d"}
              className={`btn-tactile h-8 px-3.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                mode === "3d" ? "bg-sindoor text-white" : "text-muted hover:text-ink"
              }`}
            >
              <Box className="w-3.5 h-3.5 shrink-0" />
              <span>Interactive Drape</span>
            </button>
          </div>
          <span className="text-xs text-muted whitespace-nowrap">{product.sku}</span>
        </div>

        {mode === "3d" ? (
          <SilkStage3D
            imageSrc={product.images[activeImg] || product.images[0]}
            alt={product.name}
            colorHex={product.colorHex}
            className="aspect-[3/4] sm:aspect-[4/4] w-full"
          />
        ) : (
          <>
            <div className="relative aspect-[3/4] rounded-[22px] overflow-hidden bg-surface border border-line group">
              <Image
                src={product.images[activeImg] || product.images[0]}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover transition-transform duration-700 group-hover:scale-[1.06]"
              />
            </div>

            {product.images.length > 1 && (
              <div className="flex gap-3">
                {product.images.map((src, idx) => (
                  <button
                    key={src + idx}
                    type="button"
                    onClick={() => setActiveImg(idx)}
                    className={`relative w-20 h-24 rounded-xl overflow-hidden border-2 cursor-pointer transition-all ${
                      activeImg === idx ? "border-sindoor" : "border-line opacity-70 hover:opacity-100"
                    }`}
                  >
                    <Image src={src} alt="" fill sizes="80px" className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Right Purchase Dossier */}
      <div className="lg:col-span-5 glass-panel p-6 sm:p-8 space-y-6">
        <div>
          <div className="flex items-center justify-between gap-2">
            <p className="eyebrow">{product.weaveType}</p>
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label="Toggle wishlist"
              className={`w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer transition-colors ${
                saved
                  ? "bg-sindoor text-white border-sindoor"
                  : "border-line text-muted hover:text-sindoor"
              }`}
            >
              <Heart className={`w-4 h-4 ${saved ? "fill-current" : ""}`} />
            </button>
          </div>
          <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold leading-tight text-ink">
            {product.name}
          </h1>

          <div className="mt-4 flex flex-wrap items-baseline gap-3 tabular-nums">
            <span className="text-3xl font-bold text-ink">{formatINR(totalUnit)}</span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <>
                <span className="text-base text-muted line-through">
                  {formatINR(product.compareAtPrice)}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-sindoor/12 text-sindoor text-xs font-semibold">
                  Save {discount}%
                </span>
              </>
            )}
          </div>
          <p className="mt-1 text-xs text-leaf font-medium">
            Inclusive of all taxes · Free insured dispatch across India
          </p>
        </div>

        <p className="text-sm text-muted leading-relaxed">{product.shortDescription}</p>

        {/* Boutique Finishing Add-ons */}
        {isSaree && (
          <div className="p-4 rounded-2xl bg-surface/75 border border-line space-y-2.5">
            <p className="text-[11px] uppercase tracking-[0.16em] text-zari font-semibold">
              Optional Boutique Finishing
            </p>
            <label className="flex items-center justify-between text-xs text-ink cursor-pointer">
              <span className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={fallPico}
                  onChange={(e) => setFallPico(e.target.checked)}
                  className="accent-sindoor"
                />
                <span>Hand-Stitched Fall &amp; Pico</span>
              </span>
              <span className="font-semibold tabular-nums">+{formatINR(settings.fallPicoFee)}</span>
            </label>
            <label className="flex items-center justify-between text-xs text-ink cursor-pointer">
              <span className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={kuchuTassels}
                  onChange={(e) => setKuchuTassels(e.target.checked)}
                  className="accent-sindoor"
                />
                <span>Artisan Silk Kuchu Tassels</span>
              </span>
              <span className="font-semibold tabular-nums">
                +{formatINR(settings.kuchuTasselsFee)}
              </span>
            </label>
          </div>
        )}

        {/* Primary Purchase CTAs */}
        <div className="space-y-2.5">
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleAdd}
              className="btn-royal h-12 inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {added ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
              <span>{added ? "Added" : "Add to Bag"}</span>
            </button>
            <button
              type="button"
              onClick={handleBuyNow}
              className="btn-gold h-12 inline-flex items-center justify-center cursor-pointer"
            >
              Buy Now
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={buildWhatsAppUrl(
                `Namaste Anaisha Creations! I want to order ${product.name} (${product.sku}) — ${formatINR(totalUnit)}.`,
                settings
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="h-10 px-3 rounded-[6px] bg-leaf/12 border border-leaf/35 text-leaf text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.12em] inline-flex items-center justify-center gap-1.5 whitespace-nowrap hover:bg-leaf hover:text-white transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5 shrink-0" />
              <span>WhatsApp Order</span>
            </a>
            <a
              href={buildWhatsAppUrl(
                `Namaste Anaisha Creations! Could you share a live daylight drape video of ${product.name} (${product.sku})?`,
                settings
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline h-10 px-3 text-[10px] sm:text-[11px] inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <Video className="w-3.5 h-3.5 text-zari shrink-0" />
              <span>Daylight Video</span>
            </a>
          </div>
        </div>

        {/* Pincode Delivery Check */}
        <form onSubmit={checkPin} className="pt-2 border-t border-line space-y-2">
          <div className="flex gap-2">
            <input
              type="text"
              maxLength={6}
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
              placeholder="Enter 6-digit PIN for delivery date"
              className="flex-1 h-10 px-3.5 rounded-full bg-canvas border border-line text-xs text-ink"
            />
            <button type="submit" className="btn-outline h-10 px-4 text-[11px] cursor-pointer">
              Check
            </button>
          </div>
          {pinMsg && <p className="text-xs text-leaf">{pinMsg}</p>}
        </form>

        {/* Handloom Specifications */}
        <dl className="grid grid-cols-2 gap-2.5 text-xs pt-2 border-t border-line">
          <div className="p-3 rounded-xl bg-surface/75 border border-line">
            <dt className="text-[10px] uppercase tracking-[0.14em] text-muted">Fabric</dt>
            <dd className="font-semibold text-ink mt-0.5">{product.fabric}</dd>
          </div>
          <div className="p-3 rounded-xl bg-surface/75 border border-line">
            <dt className="text-[10px] uppercase tracking-[0.14em] text-muted">Zari</dt>
            <dd className="font-semibold text-ink mt-0.5">{product.zariType}</dd>
          </div>
          <div className="p-3 rounded-xl bg-surface/75 border border-line">
            <dt className="text-[10px] uppercase tracking-[0.14em] text-muted">Length</dt>
            <dd className="font-semibold text-ink mt-0.5">
              {product.lengthMeters}m {product.blouseIncluded ? "(with blouse)" : "(3-pc set)"}
            </dd>
          </div>
          <div className="p-3 rounded-xl bg-surface/75 border border-line">
            <dt className="text-[10px] uppercase tracking-[0.14em] text-muted">Crafted In</dt>
            <dd className="font-semibold text-ink mt-0.5">{product.weaverCluster}</dd>
          </div>
        </dl>

        {/* Story & Care */}
        <div className="pt-2 border-t border-line space-y-2 text-xs text-muted leading-relaxed">
          <p className="font-semibold text-ink">Weaver&apos;s Note ({product.loomHours} Loom Hours)</p>
          <p>{product.story}</p>
          <div className="flex items-center gap-4 pt-2 text-[11px]">
            <span className="inline-flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-zari" /> Insured Dispatch
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-zari" /> Authentic Handloom
            </span>
          </div>
        </div>

        <Link href="/shop" className="block text-center text-xs text-zari hover:underline pt-1">
          ← Back to all Banarasi sarees
        </Link>
      </div>
    </div>

    {/* Sticky Mobile Bottom Buy Bar for Instant Thumb-Zone Conversion */}
    <div
      className="lg:hidden fixed bottom-0 inset-x-0 z-30 boutique-chrome border-t border-line px-4 py-3 flex items-center gap-3 shadow-[0_-8px_24px_-12px_rgba(0,0,0,0.2)]"
      style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom, 0px))" }}
    >
      <div className="min-w-0">
        <p className="text-[10px] uppercase tracking-[0.14em] text-muted">Total</p>
        <p className="text-base font-bold text-ink tabular-nums leading-tight">
          {formatINR(totalUnit)}
        </p>
      </div>
      <button
        type="button"
        onClick={handleAdd}
        className="btn-royal flex-1 h-10 px-4 inline-flex items-center justify-center gap-1.5 cursor-pointer"
      >
        <ShoppingBag className="w-3.5 h-3.5" />
        <span>{added ? "Added" : "Add to Bag"}</span>
      </button>
      <button
        type="button"
        onClick={handleBuyNow}
        className="btn-gold h-10 px-4 inline-flex items-center justify-center cursor-pointer"
      >
        Buy Now
      </button>
    </div>
    </>
  );
}
