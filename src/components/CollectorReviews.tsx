import React from "react";
import { Award, Star } from "lucide-react";

const REVIEWS = [
  {
    quote:
      "The Sindoor Red Kadwa Katan felt like liquid silk at my pheras. My grandmother immediately recognized the pure handloom zari reverse — zero loose threads.",
    author: "Meera Deshmukh",
    city: "Hyderabad",
    piece: "Sindoor Red Kadwa Katan Bridal Saree",
  },
  {
    quote:
      "They showed me the Champagne Tissue in natural daylight on a 5-minute WhatsApp video before shipping. Arrived in a gorgeous ivory mulmul box in 3 days.",
    author: "Ritika Malhotra",
    city: "Mumbai",
    piece: "Subah Champagne Lotus Zari Tissue",
  },
  {
    quote:
      "Ordered the Panna Emerald Khaddi Georgette with hand-stitched fall & pico. Featherlight drape for a six-hour reception and breathtaking under warm lighting.",
    author: "Ananya Krishnan",
    city: "Bengaluru",
    piece: "Panna Emerald Khaddi Georgette",
  },
];

export function CollectorReviews() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 space-y-12">
      {/* Heirloom Packaging & Provenance Banner */}
      <div className="glass-panel p-7 sm:p-10 grid lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-3">
          <p className="eyebrow">Varanasi Packaging</p>
          <h2 className="display text-[30px] sm:text-[42px] text-ink">
            Wrapped in Unbleached Mulmul &amp; Heirloom Linen
          </h2>
          <p className="text-sm sm:text-[15px] text-muted leading-relaxed max-w-xl">
            Every Anaisha Creations saree is inspected in daylight at our Varanasi studio, folded
            into a breathable cotton mulmul wrap to preserve the zari for decades, and sealed in our
            signature keepsake linen box with a signed karigar provenance card.
          </p>
        </div>

        <div className="lg:col-span-5 grid grid-cols-2 gap-3">
          {[
            { num: "1,200+", label: "Brides & Collectors" },
            { num: "4th Gen", label: "Kashi Weaver Families" },
            { num: "100%", label: "Pure Mulberry Silk" },
            { num: "4.9 ★", label: "Verified Client Rating" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="p-4 rounded-xl bg-surface/85 border border-line text-center"
            >
              <p className="font-serif text-2xl sm:text-3xl font-semibold text-sindoor">
                {stat.num}
              </p>
              <p className="text-[11px] uppercase tracking-[0.14em] text-muted mt-1">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Verified Bridal & Collector Testimonials */}
      <div>
        <div className="text-center max-w-xl mx-auto mb-9">
          <p className="eyebrow mb-2">Patron Chronicles</p>
          <h2 className="display text-[32px] sm:text-[44px] text-ink">
            Worn Across Celebrations
          </h2>
          <div className="w-12 h-px bg-zari/65 mx-auto mt-4" />
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {REVIEWS.map((r) => (
            <article
              key={r.author}
              className="glass-panel p-6 sm:p-7 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3.5">
                <div className="flex items-center gap-1 text-zari" aria-label="5 out of 5 stars">
                  {[0, 1, 2, 3, 4].map((s) => (
                    <Star key={s} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
                <p className="font-serif text-[19px] italic leading-relaxed text-ink">
                  &ldquo;{r.quote}&rdquo;
                </p>
              </div>

              <div className="pt-4 border-t border-line flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-ink">{r.author}</p>
                  <p className="text-[11px] text-muted">{r.city}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.12em] text-zari font-semibold">
                  <Award className="w-3.5 h-3.5" />
                  Verified
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
