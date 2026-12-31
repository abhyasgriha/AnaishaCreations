import Image from "next/image";
import Link from "next/link";

export default function HeritagePage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-18 space-y-12">
      <div className="text-center max-w-2xl mx-auto space-y-4">
        <p className="eyebrow">Varanasi Handloom Lineage</p>
        <h1 className="display text-4xl sm:text-6xl text-ink">
          Woven on Wooden Pit Looms in the Lanes of Kashi
        </h1>
        <p className="text-base text-muted leading-relaxed">
          Anaisha Creations works directly with fourth-generation karigar families across Madanpura,
          Chowk, Peeli Kothi, and Lallapura — bringing authentic Kadwa Katan, Kora Organza, and
          Khaddi Georgette directly to your wardrobe.
        </p>
      </div>

      <div className="relative aspect-[16/9] rounded-[24px] overflow-hidden border border-line shadow-xl">
        <Image
          src="/images/hero/varanasi-loom.jpg"
          alt="Varanasi master weaver loom"
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 960px"
          className="object-cover"
        />
      </div>

      <div className="grid sm:grid-cols-3 gap-6">
        {[
          {
            title: "Kadwa Interlocking",
            body: "Each floral motif is woven separately by hand with zero cut floats on the reverse — taking 12 to 20 days per saree.",
          },
          {
            title: "Pure Mulberry Silk",
            body: "Twisted Katan and Khaddi crepe yarns that breathe comfortably through long wedding ceremonies and age like heirlooms.",
          },
          {
            title: "Daylight Verification",
            body: "Before we wrap your saree in cotton mulmul, we happily share a live WhatsApp drape video in natural daylight.",
          },
        ].map((item) => (
          <div key={item.title} className="glass-panel p-6 space-y-2">
            <h2 className="font-serif text-2xl font-semibold text-ink">{item.title}</h2>
            <p className="text-sm text-muted leading-relaxed">{item.body}</p>
          </div>
        ))}
      </div>

      <div className="text-center pt-4">
        <Link href="/shop" className="btn-royal h-12 px-8 inline-flex items-center">
          Explore the Collection
        </Link>
      </div>
    </div>
  );
}
