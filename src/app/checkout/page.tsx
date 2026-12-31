"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  MessageCircle,
  QrCode,
  ShieldCheck,
  Tag,
  Truck,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { buildWhatsAppUrl, formatINR } from "@/lib/catalog";
import { GoogleSignInButton } from "@/components/GoogleSignInButton";
import type { OrderRecord } from "@/lib/types";

export default function CheckoutPage() {
  const {
    cart,
    subtotal,
    addonsTotal,
    shippingFeeApplied,
    promoCode,
    promoDiscount,
    applyPromo,
    grandTotal,
    settings,
    user,
    clearCart,
    saveOrder,
  } = useStore();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    if (user) {
      queueMicrotask(() => {
        setName((prev) => prev || user.name);
        setEmail((prev) => prev || user.email);
      });
    }
  }, [user]);
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"UPI" | "COD" | "WHATSAPP">("UPI");
  const [upiUtr, setUpiUtr] = useState("");
  const [promoInput, setPromoInput] = useState("");
  const [promoMsg, setPromoMsg] = useState<string | null>(null);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [placedOrder, setPlacedOrder] = useState<OrderRecord | null>(null);

  const upiDeepLink = `upi://pay?pa=${encodeURIComponent(settings.upiId)}&pn=${encodeURIComponent(
    settings.upiPayeeName
  )}&am=${grandTotal.toFixed(2)}&cu=INR&tn=${encodeURIComponent("Anaisha Creations Saree Order")}`;

  const copyUpi = async () => {
    try {
      await navigator.clipboard.writeText(settings.upiId);
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 1800);
    } catch {
      // ignore
    }
  };

  const handlePromo = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyPromo(promoInput);
    setPromoMsg(res.message);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    setFormError(null);

    const digitsPhone = phone.replace(/\D/g, "");
    if (digitsPhone.length < 10) {
      setFormError("Please enter a valid 10-digit WhatsApp / mobile number.");
      return;
    }
    if (!/^\d{6}$/.test(pincode.trim())) {
      setFormError("Please enter a valid 6-digit Indian PIN code.");
      return;
    }

    setSubmitting(true);
    const orderId = `AC-2027-${Math.floor(1000 + Math.random() * 9000)}`;
    const cleanUtr = upiUtr.trim();
    const payload: OrderRecord = {
      id: orderId,
      createdAt: new Date().toISOString(),
      customerName: name.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      city: city.trim(),
      pincode: pincode.trim(),
      address: address.trim(),
      paymentMethod,
      paymentStatus:
        paymentMethod === "COD"
          ? "COD_DUE"
          : paymentMethod === "UPI" && cleanUtr
            ? "PENDING_VERIFICATION"
            : "AWAITING_PAYMENT",
      upiUtr: paymentMethod === "UPI" && cleanUtr ? cleanUtr : undefined,
      promoCode: promoCode || undefined,
      promoDiscount: promoDiscount || 0,
      status: "CONFIRMED",
      total: grandTotal,
      items: cart.map((i) => ({
        name: i.product.name,
        sku: i.product.sku,
        price: i.product.price,
        quantity: i.quantity,
        fallPico: i.fallPico,
        kuchuTassels: i.kuchuTassels,
        image: i.product.images[0],
      })),
    };

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = res.ok ? await res.json() : null;
      const saved: OrderRecord = data?.order || payload;
      saveOrder(saved);
      setPlacedOrder(saved);
      clearCart();

      if (paymentMethod === "WHATSAPP") {
        const summary = saved.items
          .map(
            (it) =>
              `• ${it.name} (${it.sku}) × ${it.quantity}${it.fallPico ? " + Fall & Pico" : ""}${it.kuchuTassels ? " + Tassels" : ""} — ${formatINR(it.price * it.quantity)}`
          )
          .join("\n");
        const msg = `Namaste Anaisha Creations!\nOrder ID: ${saved.id}\nName: ${saved.customerName}\nPhone: ${saved.phone}\nAddress: ${saved.address}, ${saved.city} - ${saved.pincode}\n\nItems:\n${summary}\n\nTotal: ${formatINR(saved.total)}`;
        window.open(buildWhatsAppUrl(msg, settings), "_blank", "noopener,noreferrer");
      }
    } catch {
      setFormError("Could not submit order right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrder) {
    const waReceipt = buildWhatsAppUrl(
      `Namaste Anaisha Creations! I just placed Order ${placedOrder.id} for ${formatINR(placedOrder.total)} (${placedOrder.paymentMethod}${placedOrder.upiUtr ? `, UTR: ${placedOrder.upiUtr}` : ""}). Please share a daylight drape video before dispatch.`,
      settings
    );

    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="glass-panel p-6 sm:p-10 space-y-6">
          <div className="text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-leaf mx-auto" />
            <p className="eyebrow">Order Confirmed · Varanasi Atelier</p>
            <h1 className="display text-4xl sm:text-5xl text-ink">
              Thank you, {placedOrder.customerName}
            </h1>
            <p className="text-sm text-muted">
              Order <strong className="text-ink">{placedOrder.id}</strong> has been saved to our
              Varanasi dispatch register.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-surface/85 border border-line grid sm:grid-cols-3 gap-3 text-xs">
            <div>
              <p className="text-muted uppercase text-[10px] tracking-[0.14em]">Order ID</p>
              <p className="font-bold text-ink mt-0.5">{placedOrder.id}</p>
            </div>
            <div>
              <p className="text-muted uppercase text-[10px] tracking-[0.14em]">Payment</p>
              <p className="font-semibold text-ink mt-0.5">
                {placedOrder.paymentMethod}
                {placedOrder.upiUtr ? ` · UTR ${placedOrder.upiUtr}` : ""}
              </p>
            </div>
            <div>
              <p className="text-muted uppercase text-[10px] tracking-[0.14em]">Total Paid / Due</p>
              <p className="font-bold text-sindoor mt-0.5 tabular-nums">
                {formatINR(placedOrder.total)}
              </p>
            </div>
          </div>

          <ul className="divide-y divide-line text-sm">
            {placedOrder.items.map((it, i) => (
              <li key={it.sku + i} className="py-3 flex items-center justify-between gap-3">
                <span className="text-ink font-medium">
                  {it.name} <span className="text-muted text-xs">× {it.quantity}</span>
                </span>
                <span className="font-semibold tabular-nums">
                  {formatINR(it.price * it.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <Link
              href={`/track-order?id=${encodeURIComponent(placedOrder.id)}`}
              className="btn-royal h-11 px-6 inline-flex items-center"
            >
              Track Live Status
            </Link>
            <a
              href={waReceipt}
              target="_blank"
              rel="noopener noreferrer"
              className="h-11 px-5 rounded-[6px] bg-leaf text-white text-[11px] font-semibold uppercase tracking-[0.14em] inline-flex items-center gap-2 hover:brightness-105"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Confirm on WhatsApp</span>
            </a>
            <Link href="/shop" className="btn-outline h-11 px-5 inline-flex items-center">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-5">
        <h1 className="display text-4xl text-ink">Your shopping bag is empty</h1>
        <p className="text-sm text-muted">
          Add a Banarasi saree or unstitched silk set before proceeding to checkout.
        </p>
        <Link href="/shop" className="btn-royal h-11 px-7 inline-flex items-center">
          Explore Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-14 overflow-x-clip">
      <p className="eyebrow mb-1.5">Insured Pan-India Dispatch</p>
      <h1 className="display text-[36px] sm:text-[50px] text-ink mb-6 sm:mb-8">Checkout</h1>

      <div className="grid lg:grid-cols-12 gap-6 sm:gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 min-w-0 glass-panel p-5 sm:p-8 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-2xl font-semibold text-ink">1. Delivery Details</h2>
            {!user && (
              <GoogleSignInButton
                next="/checkout"
                label="Auto-fill with Google"
                className="h-9 px-3.5 text-xs"
              />
            )}
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-muted mb-1.5">Full Name *</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ananya Sharma"
                className="w-full h-11 px-4 rounded-xl bg-canvas border border-line text-sm text-ink"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted mb-1.5">
                WhatsApp / Mobile *
              </label>
              <input
                required
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full h-11 px-4 rounded-xl bg-canvas border border-line text-sm text-ink"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted mb-1.5">
                Email (for order receipt)
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full h-11 px-4 rounded-xl bg-canvas border border-line text-sm text-ink"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted mb-1.5">PIN Code *</label>
              <input
                required
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="500032"
                className="w-full h-11 px-4 rounded-xl bg-canvas border border-line text-sm text-ink"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-muted mb-1.5">City &amp; State *</label>
              <input
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Hyderabad, Telangana"
                className="w-full h-11 px-4 rounded-xl bg-canvas border border-line text-sm text-ink"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted mb-1.5">
              Complete Address *
            </label>
            <textarea
              required
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House/Flat no., Street, Landmark"
              className="w-full p-3.5 rounded-xl bg-canvas border border-line text-sm text-ink"
            />
          </div>

          <div className="pt-2 space-y-3">
            <h2 className="font-serif text-2xl font-semibold text-ink">2. Payment Method</h2>
            <div className="grid sm:grid-cols-3 gap-3">
              {[
                { id: "UPI", label: "Direct UPI QR", sub: "₹0 fee · Instant", icon: QrCode },
                { id: "COD", label: "Cash on Delivery", sub: "Pay at doorstep", icon: Truck },
                {
                  id: "WHATSAPP",
                  label: "WhatsApp Order",
                  sub: "Confirm on chat",
                  icon: MessageCircle,
                },
              ].map((m) => {
                const Icon = m.icon;
                const active = paymentMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id as never)}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      active
                        ? "border-sindoor bg-sindoor/10"
                        : "border-line bg-canvas/60 hover:border-line-strong"
                    }`}
                  >
                    <Icon className={`w-4 h-4 mb-1.5 ${active ? "text-sindoor" : "text-zari"}`} />
                    <p className="text-xs font-semibold text-ink">{m.label}</p>
                    <p className="text-[11px] text-muted mt-0.5">{m.sub}</p>
                  </button>
                );
              })}
            </div>

            {paymentMethod === "UPI" && (
              <div className="mt-4 p-5 rounded-2xl bg-surface/85 border border-line space-y-4">
                <div className="flex flex-col sm:flex-row items-center gap-5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/api/upi-qr?amount=${grandTotal}&ref=AnaishaCheckout`}
                    alt="UPI Payment QR Code"
                    className="w-40 h-40 rounded-xl border border-line bg-[#FBF7F0] p-1 shrink-0"
                  />
                  <div className="text-xs space-y-2 text-center sm:text-left">
                    <p className="font-semibold text-ink text-sm">
                      Scan with GPay, PhonePe, or Paytm
                    </p>
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                      <code className="px-2.5 py-1 rounded-lg bg-canvas border border-line text-ink font-semibold">
                        {settings.upiId}
                      </code>
                      <button
                        type="button"
                        onClick={copyUpi}
                        className="h-7 px-2.5 rounded-lg border border-line text-[11px] font-medium text-ink inline-flex items-center gap-1 hover:border-zari cursor-pointer"
                      >
                        {copiedUpi ? <Check className="w-3 h-3 text-leaf" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedUpi ? "Copied" : "Copy"}</span>
                      </button>
                    </div>
                    <p className="text-muted">
                      Amount: <strong className="text-sindoor text-sm">{formatINR(grandTotal)}</strong>
                    </p>
                    <a
                      href={upiDeepLink}
                      className="sm:hidden inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-sindoor text-white text-xs font-semibold"
                    >
                      <span>Open UPI App</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>

                <div className="pt-3 border-t border-line">
                  <label className="block text-xs font-semibold text-ink mb-1.5">
                    UPI Transaction ID / 12-Digit UTR (Optional — speeds up dispatch)
                  </label>
                  <input
                    type="text"
                    value={upiUtr}
                    onChange={(e) => setUpiUtr(e.target.value)}
                    placeholder="e.g. 432198765432 (paste after paying via UPI)"
                    className="w-full h-10 px-3.5 rounded-xl bg-canvas border border-line text-xs text-ink"
                  />
                </div>
              </div>
            )}
          </div>

          {formError && (
            <p className="p-3 rounded-xl bg-sindoor/10 border border-sindoor/30 text-xs text-sindoor font-medium">
              {formError}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-royal h-12 w-full cursor-pointer disabled:opacity-50"
          >
            {submitting ? "Confirming Order…" : `Place Order · ${formatINR(grandTotal)}`}
          </button>
        </form>

        {/* Order Summary + Promo Code */}
        <aside className="lg:col-span-5 min-w-0 glass-panel p-5 sm:p-7 space-y-5">
          <h2 className="font-serif text-2xl font-semibold text-ink">Order Summary</h2>
          <ul className="divide-y divide-line">
            {cart.map((item) => (
              <li key={item.key} className="py-3.5 flex gap-3.5">
                <div className="relative w-16 h-20 rounded-xl overflow-hidden bg-surface shrink-0 border border-line">
                  <Image
                    src={item.product.images[0]}
                    alt={item.product.name}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-serif text-base font-semibold text-ink line-clamp-2">
                    {item.product.name}
                  </p>
                  <p className="text-[11px] text-muted mt-0.5">
                    Qty {item.quantity}
                    {item.fallPico ? " · Fall & Pico" : ""}
                    {item.kuchuTassels ? " · Tassels" : ""}
                  </p>
                </div>
                <p className="text-sm font-bold text-ink tabular-nums">
                  {formatINR(item.product.price * item.quantity)}
                </p>
              </li>
            ))}
          </ul>

          {/* Promo Code on Checkout */}
          <form onSubmit={handlePromo} className="pt-2 border-t border-line space-y-2">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 text-zari absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Promo: WELCOME500 or KASHI10"
                  className="w-full h-9 pl-8 pr-3 rounded-lg bg-canvas border border-line text-xs text-ink"
                />
              </div>
              <button type="submit" className="btn-outline h-9 px-4 text-[10px] cursor-pointer">
                Apply
              </button>
            </div>
            {promoMsg && <p className="text-[11px] text-zari font-medium">{promoMsg}</p>}
          </form>

          <div className="space-y-2 pt-3 border-t border-line text-sm">
            <div className="flex justify-between text-muted">
              <span>Subtotal</span>
              <span className="tabular-nums text-ink">{formatINR(subtotal)}</span>
            </div>
            {addonsTotal > 0 && (
              <div className="flex justify-between text-muted">
                <span>Boutique Finishing</span>
                <span className="tabular-nums text-ink">{formatINR(addonsTotal)}</span>
              </div>
            )}
            {promoDiscount > 0 && (
              <div className="flex justify-between text-leaf font-medium">
                <span>Promo ({promoCode})</span>
                <span className="tabular-nums">-{formatINR(promoDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between text-muted">
              <span>Insured Shipping</span>
              <span className="tabular-nums text-ink">
                {shippingFeeApplied === 0 ? "Free" : formatINR(shippingFeeApplied)}
              </span>
            </div>
            <div className="flex justify-between pt-3 border-t border-line text-lg font-bold text-ink">
              <span>Total</span>
              <span className="tabular-nums">{formatINR(grandTotal)}</span>
            </div>
          </div>

          <p className="text-xs text-muted flex items-center gap-2 pt-1">
            <ShieldCheck className="w-4 h-4 text-leaf shrink-0" />
            <span>Insured dispatch from Varanasi with unbleached cotton mulmul packaging.</span>
          </p>
        </aside>
      </div>
    </div>
  );
}
