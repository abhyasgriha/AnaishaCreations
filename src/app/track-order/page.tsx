"use client";

import React, { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, PackageCheck, Search } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/lib/catalog";
import type { OrderRecord } from "@/lib/types";

const STEPS: Array<{ key: OrderRecord["status"]; label: string }> = [
  { key: "CONFIRMED", label: "Order Confirmed" },
  { key: "WEAVER_CHECK", label: "Daylight Check" },
  { key: "SHIPPED", label: "Insured Dispatch" },
  { key: "DELIVERED", label: "Delivered" },
];

function TrackOrderContent() {
  const params = useSearchParams();
  const initialId = params.get("id") || "";
  const { orders } = useStore();
  const [query, setQuery] = useState(initialId);
  const [remoteOrder, setRemoteOrder] = useState<OrderRecord | null>(null);
  const [notFoundMsg, setNotFoundMsg] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);

  const localMatch = query.trim()
    ? orders.find((o) => o.id.toLowerCase() === query.trim().toLowerCase())
    : orders[0];

  const match = remoteOrder || localMatch;

  useEffect(() => {
    if (!initialId) return;
    fetch(`/api/orders?id=${encodeURIComponent(initialId)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.order) setRemoteOrder(d.order);
      })
      .catch(() => {});
  }, [initialId]);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = query.trim();
    if (!clean) return;
    setSearching(true);
    setNotFoundMsg(null);
    setRemoteOrder(null);
    try {
      const res = await fetch(`/api/orders?id=${encodeURIComponent(clean)}`);
      if (res.ok) {
        const data = await res.json();
        if (data.order) setRemoteOrder(data.order);
      } else if (!localMatch) {
        setNotFoundMsg(`No order found with ID "${clean}".`);
      }
    } catch {
      if (!localMatch) setNotFoundMsg("Could not look up order right now.");
    } finally {
      setSearching(false);
    }
  };

  const activeIdx = match ? Math.max(0, STEPS.findIndex((s) => s.key === match.status)) : 0;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-8">
      <div>
        <p className="eyebrow mb-1.5">Live Dispatch Status</p>
        <h1 className="display text-4xl sm:text-5xl text-ink">Track Your Saree</h1>
      </div>

      <div className="glass-panel p-6 space-y-6">
        <form onSubmit={handleLookup} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zari absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter Order ID (e.g., AC-2027-4821)"
              className="w-full h-11 pl-11 pr-4 rounded-xl bg-canvas border border-line text-sm text-ink"
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            className="btn-royal h-11 px-5 cursor-pointer shrink-0"
          >
            {searching ? "…" : "Track"}
          </button>
        </form>

        {notFoundMsg && <p className="text-xs text-sindoor">{notFoundMsg}</p>}

        {match ? (
          <div className="space-y-6">
            {/* Header Summary */}
            <div className="p-5 rounded-2xl bg-surface/80 border border-line space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-bold text-ink">
                  <PackageCheck className="w-4 h-4 text-leaf" />
                  {match.id}
                </span>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-zari/15 text-zari text-[11px] font-semibold">
                    {match.paymentMethod} · {(match.paymentStatus || "CONFIRMED").replace(/_/g, " ")}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-leaf/15 text-leaf text-[11px] font-semibold">
                    {match.status.replace(/_/g, " ")}
                  </span>
                </div>
              </div>
              <p className="text-xs text-muted">
                {match.customerName} · {match.city} ({match.pincode})
                {match.upiUtr ? ` · UTR: ${match.upiUtr}` : ""}
              </p>
              <p className="text-sm font-bold text-ink tabular-nums">
                Total: {formatINR(match.total)}
              </p>
            </div>

            {/* 4-Step Visual Timeline */}
            <div className="grid grid-cols-4 gap-2 pt-1">
              {STEPS.map((s, idx) => {
                const done = idx <= activeIdx;
                return (
                  <div key={s.key} className="text-center space-y-2">
                    <div
                      className={`w-8 h-8 rounded-full mx-auto flex items-center justify-center text-xs font-bold border ${
                        done
                          ? "bg-sindoor text-white border-sindoor"
                          : "bg-surface text-muted border-line"
                      }`}
                    >
                      {done ? <Check className="w-4 h-4" /> : idx + 1}
                    </div>
                    <p className={`text-[11px] font-medium ${done ? "text-ink" : "text-muted"}`}>
                      {s.label}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Ordered Sarees */}
            <ul className="divide-y divide-line border-t border-line">
              {match.items.map((it, i) => (
                <li key={it.sku + i} className="py-3.5 flex items-center gap-3.5">
                  <div className="relative w-12 h-16 rounded-lg overflow-hidden bg-surface shrink-0 border border-line">
                    <Image src={it.image} alt={it.name} fill sizes="48px" className="object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-serif text-base font-semibold text-ink truncate">{it.name}</p>
                    <p className="text-[11px] text-muted">
                      {it.sku} · Qty {it.quantity}
                      {it.fallPico ? " · Fall & Pico" : ""}
                      {it.kuchuTassels ? " · Tassels" : ""}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-ink tabular-nums">
                    {formatINR(it.price * it.quantity)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="py-8 text-center space-y-3">
            <p className="text-sm text-muted">
              Enter your Order ID above, or place an order at checkout to see live Varanasi dispatch
              tracking here.
            </p>
            <Link href="/shop" className="btn-royal h-10 px-6 inline-flex items-center">
              Shop Sarees
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div className="max-w-3xl mx-auto px-6 py-20 text-sm text-muted">Loading tracker…</div>}>
      <TrackOrderContent />
    </Suspense>
  );
}
