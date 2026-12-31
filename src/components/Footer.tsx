"use client";

import React from "react";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { AcSeal } from "@/components/Navbar";
import { buildWhatsAppUrl } from "@/lib/catalog";

const COLUMNS = [
  {
    title: "Collections",
    links: [
      { label: "All Banarasi Sarees", href: "/shop" },
      { label: "Katan Pure Silk", href: "/shop?category=katan-silk" },
      { label: "Zari Tissue Silk", href: "/shop?category=tissue" },
      { label: "Khaddi Georgette", href: "/shop?category=georgette" },
      { label: "Kora Organza", href: "/shop?category=organza" },
      { label: "Unstitched Suit Sets", href: "/shop?category=dress-material" },
    ],
  },
  {
    title: "House of Kashi",
    links: [
      { label: "Bridal Trousseau", href: "/shop?occasion=Bridal" },
      { label: "Varanasi Heritage", href: "/heritage" },
      { label: "Track Your Order", href: "/track-order" },
      { label: "Contact & Styling", href: "/contact" },
    ],
  },
];

export function Footer() {
  const { settings } = useStore();
  const waHref = buildWhatsAppUrl(
    `Namaste ${settings.storeName}! I'd like help choosing a Banarasi saree.`,
    settings
  );

  return (
    <footer className="bg-[#160F0C] text-[#E6D7C2] border-t border-[#D4A24C]/30 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="lg:col-span-2 space-y-4 max-w-md">
          <Link href="/" className="inline-flex items-center gap-3 text-[#FAF0E0]">
            <AcSeal size={34} />
            <span className="font-serif text-xl font-semibold uppercase tracking-[0.08em]">
              Anaisha Creations
            </span>
          </Link>
          <p className="text-sm text-[#C8B79F] leading-relaxed">
            Direct-from-loom Banarasi sarees and pure silk unstitched ensembles, handwoven in{" "}
            {settings.city}, {settings.state} and delivered insured across India.
          </p>
          <div className="text-xs text-[#C8B79F] space-y-1">
            <p>{settings.phoneDisplay} · {settings.email}</p>
            <p>Chowk &amp; Madanpura Handloom Studio, {settings.city}, {settings.state}</p>
          </div>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 h-10 px-5 rounded-full bg-[#1C7A4C] hover:bg-[#22925B] text-white text-xs font-semibold uppercase tracking-[0.1em] transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Book Live Drape Video Call</span>
          </a>
        </div>

        {COLUMNS.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h3 className="text-[11px] uppercase tracking-[0.22em] text-[#ECC373] font-semibold mb-4">
              {col.title}
            </h3>
            <ul className="space-y-2.5">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-sm text-[#E6D7C2]/80 hover:text-[#ECC373] transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="border-t border-[#D4A24C]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row gap-2 justify-between text-xs text-[#C8B79F]/80">
          <p>© 2027 {settings.storeName} · Handwoven in {settings.city}, India</p>
          <p>Prices in INR · Direct UPI QR · Cash on Delivery</p>
        </div>
      </div>
    </footer>
  );
}
