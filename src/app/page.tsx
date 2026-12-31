import Image from "next/image";
import Link from "next/link";
import { ChevronRight, Scissors, ShieldCheck, Truck, Video } from "lucide-react";
import { DEFAULT_SETTINGS, formatINR, PRODUCTS, WEAVE_CATEGORIES } from "@/lib/catalog";
import { HeroAtelier } from "@/components/HeroAtelier";
import { ProductCard } from "@/components/ProductCard";
import { Card3D } from "@/components/Card3D";
import { CollectorReviews } from "@/components/CollectorReviews";

const SHADE_PILLS = [
  { label: "Sindoor Red", hex: "#8B1E24", shade: "red" },
  { label: "Champagne Gold", hex: "#C9A55C", shade: "gold" },
  { label: "Panna Emerald", hex: "#145A43", shade: "green" },
  { label: "Rani Magenta", hex: "#8A1C59", shade: "magenta" },
  { label: "Blush Peach", hex: "#E3A694", shade: "pink" },
  { label: "Midnight Blue", hex: "#1B2A4A", shade: "blue" },
];

const OCCASIONS = [
  { label: "Bridal Pheras", sub: "Kadwa Katan & antique gold", query: "Bridal", image: "/images/products/katan-red.jpg" },
  { label: "Festive & Puja", sub: "Rani pink & auspicious weaves", query: "Festive", image: "/images/products/katan-magenta.jpg" },
  { label: "Reception & Sangeet", sub: "Fluid georgette & zari tissue", query: "Reception", image: "/images/products/georgette-emerald.jpg" },
  { label: "Daytime Grace", sub: "Featherlight Kora organza", query: "Daytime", image: "/images/products/organza-peach.jpg" },
];

export default function HomePage() {
  const showcase = PRODUCTS.filter((p) => p.featured).slice(0, 5);
  const bestsellers = PRODUCTS.slice(0, 4);
  const bridal = PRODUCTS.filter((p) => p.occasion.includes("Bridal")).slice(0, 3);
  const highlights = [PRODUCTS[0], PRODUCTS[2], PRODUCTS[8]];

  return (
    <>
      {/* 0. Iconic Full-Bleed Vogue-India Kashi Bridal Editorial Campaign Banner */}
      <section className="px-3 sm:px-6 pt-3 sm:pt-4">
        <div className="max-w-7xl mx-auto relative sm:min-h-[600px] rounded-[20px] sm:rounded-[24px] overflow-hidden border border-[#D4A24C]/40 bg-[#140C09] shadow-[0_28px_64px_-22px_rgba(24,12,8,0.45)] flex flex-col sm:flex-row sm:items-end">
          {/* Mobile: unobstructed portrait frame above copy; Desktop: full-bleed background */}
          <div className="relative w-full aspect-[4/3] sm:aspect-auto sm:absolute sm:inset-0">
            <Image
              src="/images/hero/editorial-bride.jpg"
              alt="Indian bride draped in deep Sindoor Red handwoven Banarasi Kadwa Katan silk saree in a sunlit Varanasi haveli courtyard"
              fill
              priority
              sizes="(max-width: 1280px) 100vw, 1280px"
              className="object-cover object-[center_18%] sm:object-[center_22%]"
            />
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-[#140C09] via-transparent to-transparent sm:from-[#120B08]/92 sm:via-[#120B08]/35"
            />
          </div>

          <div
            aria-hidden
            className="hidden sm:block absolute inset-4 rounded-[18px] border border-[#ECC373]/30 pointer-events-none z-10"
          />

          <div className="relative z-10 w-full p-5 sm:p-12 lg:p-14 grid lg:grid-cols-12 gap-5 sm:gap-6 items-end">
            <div className="lg:col-span-8 space-y-3 sm:space-y-4">
              <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.24em] sm:tracking-[0.28em] text-[#ECC373] font-semibold">
                Varanasi Couture · Bridal &amp; Heirloom Edit 2027
              </p>
              <h1 className="display text-[34px] sm:text-[62px] lg:text-[72px] text-[#FAF0E0]">
                Timeless Banarasi Silks,
                <br />
                <span className="italic font-medium text-[#ECC373]">Woven in Kashi.</span>
              </h1>
              <p className="text-xs sm:text-base text-[#E6D7C2]/90 max-w-xl leading-relaxed">
                Pure mulberry Katan, gossamer Kora organza, fluid Khaddi georgette, and bridal zari
                tissue — commissioned directly from fourth-generation master handlooms in Varanasi.
              </p>
            </div>

            <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-2.5 sm:gap-3 pt-1">
              <Link href="/shop" className="btn-gold h-11 sm:h-12 px-6 sm:px-7 inline-flex items-center">
                Explore Collection
              </Link>
              <Link
                href="/shop?occasion=Bridal"
                className="h-11 sm:h-12 px-5 sm:px-6 rounded-[6px] bg-[#160F0C]/75 backdrop-blur-md border border-[#ECC373]/55 text-[#FAF0E0] text-[11px] font-semibold uppercase tracking-[0.18em] inline-flex items-center hover:bg-[#160F0C] transition-colors"
              >
                Bridal Edit
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 1. Interactive 3D Silk Showroom Stage */}
      <HeroAtelier showcase={showcase} city={DEFAULT_SETTINGS.city} />

      {/* 2. Shop by Banarasi Weave Tradition */}
      <section className="py-14 sm:py-18 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto glass-panel p-6 sm:p-10">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <p className="eyebrow mb-1.5">Banarasi Weave Traditions</p>
              <h2 className="display text-[32px] sm:text-[46px] text-ink">
                Shop by Pure Silk Weave
              </h2>
            </div>
            <Link
              href="/shop"
              className="btn-tactile inline-flex items-center gap-1 text-xs uppercase tracking-[0.14em] font-semibold text-sindoor hover:underline underline-offset-4 shrink-0"
            >
              <span>View All</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {WEAVE_CATEGORIES.map((w) => (
              <Card3D key={w.id} maxTilt={8} className="group glass-card p-2.5">
                <Link href={`/shop?category=${w.id}`} className="block">
                  <div className="relative aspect-square rounded-[13px] overflow-hidden bg-surface">
                    <Image
                      src={w.image}
                      alt={w.name}
                      fill
                      sizes="(max-width: 640px) 48vw, 16vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.06]"
                    />
                  </div>
                  <div className="pt-3 px-1 pb-0.5 card-3d-pop">
                    <h3 className="font-serif text-[18px] font-semibold text-ink leading-tight group-hover:text-sindoor transition-colors">
                      {w.name}
                    </h3>
                    <p className="text-[11px] text-muted mt-0.5 line-clamp-1">{w.tagline}</p>
                  </div>
                </Link>
              </Card3D>
            ))}
          </div>

          {/* Shop by Shade Swatches */}
          <div className="mt-8 pt-7 border-t border-line flex flex-wrap items-center justify-between gap-4">
            <span className="text-xs uppercase tracking-[0.18em] text-muted font-semibold">
              Shop by Shade
            </span>
            <div className="flex flex-wrap gap-2">
              {SHADE_PILLS.map((s) => (
                <Link
                  key={s.shade}
                  href={`/shop?shade=${s.shade}`}
                  className="glass-pill h-9 px-3.5 text-xs font-medium text-ink inline-flex items-center gap-2"
                >
                  <span
                    className="w-3 h-3 rounded-full ring-1 ring-white/45 shadow-xs shrink-0"
                    style={{ backgroundColor: s.hex }}
                  />
                  {s.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Most Loved Sarees — High-Conversion 4-Col Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-18">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <p className="eyebrow mb-1.5">Fresh Off the Kashi Looms</p>
            <h2 className="display text-[32px] sm:text-[46px] text-ink">
              Most Loved Sarees
            </h2>
          </div>
          <Link
            href="/shop"
            className="btn-outline h-10 px-5 inline-flex items-center gap-1 shrink-0"
          >
            <span>Browse All {PRODUCTS.length}</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {bestsellers.map((p, idx) => (
            <ProductCard key={p.id} product={p} priority={idx < 2} />
          ))}
        </div>
      </section>

      {/* 4. Royal Bridal Trousseau Dark Velvet Atelier Band */}
      <section className="bg-[#160F0C]/95 backdrop-blur-sm text-[#F7ECDC] py-20 sm:py-24 px-4 sm:px-6 border-y border-[#D4A24C]/25">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mx-auto text-center">
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#ECC373] font-semibold mb-3">
              The Bridal Trousseau
            </p>
            <h2 className="display text-[38px] sm:text-[56px] text-[#FAF0E0]">
              Heirloom Silks for Every Wedding Rite
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#C8B79F] leading-relaxed">
              Hand-interlocked Kadwa Katan brocades, rani meenakari weaves, and luminous champagne
              zari tissue crafted in Varanasi for pheras, sangeet, and receptions.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
              <Link href="/shop?occasion=Bridal" className="btn-gold h-11 px-7 inline-flex items-center">
                Explore Bridal Trousseau
              </Link>
              <Link
                href="/shop"
                className="h-11 px-6 rounded-full border border-[#F7ECDC]/35 text-[#F7ECDC] text-xs font-semibold uppercase tracking-[0.12em] inline-flex items-center hover:border-[#ECC373] hover:text-[#ECC373] transition-colors"
              >
                Full Collection
              </Link>
            </div>
          </div>

          <div className="mt-12 grid sm:grid-cols-3 gap-6">
            {bridal.map((p) => (
              <Card3D
                key={p.id}
                maxTilt={8}
                className="group rounded-[20px] bg-[#211712] border border-[#D4A24C]/25 overflow-hidden p-3 shadow-2xl"
              >
                <Link href={`/product/${p.slug}`} className="block">
                  <div className="relative aspect-[3/4] rounded-[14px] overflow-hidden bg-black">
                    <Image
                      src={p.images[0]}
                      alt={p.name}
                      fill
                      sizes="(max-width: 640px) 100vw, 33vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.05]"
                    />
                  </div>
                  <div className="pt-4 px-1 pb-1 card-3d-pop">
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[#ECC373]">
                      {p.weaveType}
                    </p>
                    <h3 className="mt-1 font-serif text-xl font-semibold text-[#FAF0E0] line-clamp-1">
                      {p.name}
                    </h3>
                    <p className="mt-1.5 text-sm font-bold text-[#FAF0E0] tabular-nums">
                      {formatINR(p.price)}
                    </p>
                  </div>
                </Link>
              </Card3D>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Shop by Occasion */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="mb-8">
          <p className="eyebrow mb-1.5">Curated by Celebration</p>
          <h2 className="display text-[32px] sm:text-[46px] text-ink">
            Dressed for the Moment
          </h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {OCCASIONS.map((o) => (
            <Card3D
              key={o.label}
              maxTilt={8}
              className="group relative aspect-[3/4] rounded-[20px] overflow-hidden border border-line shadow-lg"
            >
              <Link href={`/shop?occasion=${encodeURIComponent(o.query)}`} className="block w-full h-full">
                <Image
                  src={o.image}
                  alt={o.label}
                  fill
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.05]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute inset-x-4 bottom-4 p-3.5 rounded-xl bg-black/50 backdrop-blur-md border border-white/15 text-[#FAF0E0] card-3d-pop">
                  <h3 className="font-serif text-xl sm:text-2xl font-semibold leading-tight">
                    {o.label}
                  </h3>
                  <p className="text-[11px] text-[#E6D7C2]/85 mt-0.5">{o.sub}</p>
                </div>
              </Link>
            </Card3D>
          ))}
        </div>
      </section>

      {/* 6. Signature Heirloom Bento */}
      <section className="py-12 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto glass-panel p-6 sm:p-10">
          <p className="eyebrow mb-1.5">Collector&apos;s Editions</p>
          <h2 className="display text-[32px] sm:text-[46px] text-ink mb-8">
            Signature Highlights
          </h2>

          <div className="grid lg:grid-cols-12 gap-5">
            <Card3D
              maxTilt={5}
              className="group lg:col-span-6 relative min-h-[420px] lg:min-h-[520px] rounded-[20px] overflow-hidden border border-line shadow-lg"
            >
              <Link href={`/product/${highlights[0].slug}`} className="block w-full h-full min-h-[420px] lg:min-h-[520px]">
                <Image
                  src={highlights[0].images[0]}
                  alt={highlights[0].name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                />
                <div className="absolute left-4 right-4 bottom-4 p-5 rounded-2xl bg-black/68 backdrop-blur-md border border-[#D4A24C]/30 text-[#FAF0E0] card-3d-pop">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[#ECC373] font-semibold">
                    {highlights[0].weaveType}
                  </span>
                  <h3 className="font-serif text-2xl sm:text-3xl font-semibold mt-1 leading-tight">
                    {highlights[0].name}
                  </h3>
                  <p className="text-sm font-bold text-[#ECC373] tabular-nums mt-1.5">
                    {formatINR(highlights[0].price)}
                  </p>
                </div>
              </Link>
            </Card3D>

            <div className="lg:col-span-6 grid grid-rows-2 gap-5">
              {highlights.slice(1).map((p) => (
                <Card3D
                  key={p.id}
                  maxTilt={5}
                  className="group relative min-h-[245px] rounded-[20px] overflow-hidden border border-line shadow-lg"
                >
                  <Link href={`/product/${p.slug}`} className="block w-full h-full min-h-[245px]">
                    <Image
                      src={p.images[0]}
                      alt={p.name}
                      fill
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                    />
                    <div className="absolute left-4 right-4 bottom-4 p-4 rounded-xl bg-black/68 backdrop-blur-md border border-[#D4A24C]/30 text-[#FAF0E0] card-3d-pop">
                      <span className="text-[10px] uppercase tracking-[0.2em] text-[#ECC373] font-semibold">
                        {p.productType}
                      </span>
                      <h3 className="font-serif text-xl sm:text-2xl font-semibold mt-0.5 leading-tight">
                        {p.name}
                      </h3>
                      <p className="text-sm font-bold text-[#ECC373] tabular-nums mt-1">
                        {formatINR(p.price)}
                      </p>
                    </div>
                  </Link>
                </Card3D>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. Our Varanasi Loom Promise */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-12">
        <div className="rounded-[26px] bg-[#160F0C] text-[#FAF0E0] border border-[#D4A24C]/30 overflow-hidden grid lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 p-6 sm:p-10 grid grid-cols-2 gap-4">
            <Card3D maxTilt={8} className="relative aspect-[3/4] rounded-2xl overflow-hidden border border-[#D4A24C]/40">
              <Image
                src="/images/hero/varanasi-loom.jpg"
                alt="Master weaver wooden handloom in Varanasi"
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover"
              />
            </Card3D>
            <Card3D maxTilt={8} className="relative aspect-[3/4] rounded-2xl overflow-hidden border border-[#D4A24C]/40 mt-6">
              <Image
                src="/images/products/tissue-gold.jpg"
                alt="Pure gold zari Banarasi tissue silk"
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover"
              />
            </Card3D>
          </div>

          <div className="lg:col-span-6 p-6 sm:p-12 space-y-5">
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#ECC373] font-semibold">
              Our Kashi Promise
            </p>
            <h2 className="display text-[34px] sm:text-[48px] text-[#FAF0E0]">
              Inspected in Daylight, Wrapped in Cotton Mulmul
            </h2>
            <p className="text-sm sm:text-base text-[#C8B79F] leading-relaxed max-w-lg">
              Every saree is chosen directly from master handloom families in Madanpura, Chowk, and
              Lallapura — never powerloom imitations, never inflated retail markups.
            </p>
            <div className="pt-2">
              <Link href="/heritage" className="btn-gold h-11 px-7 inline-flex items-center">
                Read Our Story
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Collector Reviews & Heirloom Mulmul Unboxing */}
      <CollectorReviews />

      {/* 9. Boutique Trust Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-12">
        <div className="glass-panel p-6 sm:p-8 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-start gap-3">
            <Scissors className="w-5 h-5 text-zari shrink-0 mt-0.5" />
            <div>
              <p className="font-serif text-lg font-semibold text-ink">Fall &amp; Pico</p>
              <p className="text-xs text-muted mt-0.5">
                Boutique hand-finishing (+₹250), ready to drape.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Truck className="w-5 h-5 text-zari shrink-0 mt-0.5" />
            <div>
              <p className="font-serif text-lg font-semibold text-ink">Insured Pan-India</p>
              <p className="text-xs text-muted mt-0.5">
                Free insured shipping above ₹4,999 in 2–4 days.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-zari shrink-0 mt-0.5" />
            <div>
              <p className="font-serif text-lg font-semibold text-ink">Zero-Fee UPI &amp; COD</p>
              <p className="text-xs text-muted mt-0.5">
                Instant UPI QR or pay cash at your doorstep.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Video className="w-5 h-5 text-zari shrink-0 mt-0.5" />
            <div>
              <p className="font-serif text-lg font-semibold text-ink">Live Drape Video</p>
              <p className="text-xs text-muted mt-0.5">
                See true silk sheen on WhatsApp before dispatch.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
