"use client";

import React from "react";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { buildWhatsAppUrl } from "@/lib/catalog";

export default function ContactPage() {
  const { settings } = useStore();
  const waHref = buildWhatsAppUrl(
    `Namaste ${settings.storeName}! I'd like personal styling advice for a Banarasi saree.`,
    settings
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-8">
      <div>
        <p className="eyebrow mb-1.5">Personal Styling Concierge</p>
        <h1 className="display text-4xl sm:text-5xl text-ink">Visit or Message Our Kashi Studio</h1>
      </div>

      <div className="grid sm:grid-cols-2 gap-6">
        <div className="glass-panel p-7 space-y-4">
          <h2 className="font-serif text-2xl font-semibold text-ink">Varanasi Atelier</h2>
          <div className="space-y-3 text-sm text-muted">
            <p className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-zari shrink-0 mt-0.5" />
              <span>Chowk &amp; Madanpura Handloom Studio, {settings.city}, {settings.state}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-zari shrink-0" />
              <span>{settings.phoneDisplay}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-zari shrink-0" />
              <span>{settings.email}</span>
            </p>
          </div>
        </div>

        <div className="glass-panel p-7 flex flex-col justify-between space-y-4">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-ink">Live Drape Video Call</h2>
            <p className="text-sm text-muted mt-2 leading-relaxed">
              Want to see the exact zari sheen and fall in natural daylight before ordering? Book a
              5-minute WhatsApp video call with our Varanasi stylist.
            </p>
          </div>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-royal h-11 px-6 inline-flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Chat on WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}
