"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { LogOut, PackageCheck, ShieldCheck, ShoppingBag, User } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { GoogleSignInButton } from "@/components/GoogleSignInButton";
import { formatINR } from "@/lib/catalog";
import type { OrderRecord } from "@/lib/types";

function AccountContent() {
  const params = useSearchParams();
  const oauthStatus = params.get("oauth");
  const { user, isAdmin, signOut } = useStore();
  const [accountOrders, setAccountOrders] = useState<OrderRecord[]>([]);
  const [googleConfigured, setGoogleConfigured] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) {
          setGoogleConfigured(Boolean(d.googleConfigured));
          if (Array.isArray(d.orders)) setAccountOrders(d.orders);
        }
      })
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center text-sm text-muted">
        Loading your account…
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-8">
      <div>
        <p className="eyebrow mb-1.5">Anaisha Patron Account</p>
        <h1 className="display text-4xl sm:text-5xl text-ink">
          {user ? `Namaste, ${user.name.split(" ")[0]}` : "Sign In to Your Atelier Account"}
        </h1>
      </div>

      {oauthStatus === "admin_denied" && (
        <div className="p-4 rounded-2xl bg-sindoor/10 border border-sindoor/30 text-xs text-sindoor font-medium">
          Your Google account is signed in as a patron, but is not on the authorized Owner Admin
          email list.
        </div>
      )}

      {(oauthStatus === "setup" || !googleConfigured) && (
        <div className="p-5 rounded-2xl bg-zari/12 border border-zari/40 space-y-2 text-xs text-ink">
          <p className="font-semibold text-sm">Google OAuth Credentials Not Set Yet</p>
          <p className="text-muted">
            Add <code className="font-mono text-ink">GOOGLE_CLIENT_ID</code> and{" "}
            <code className="font-mono text-ink">GOOGLE_CLIENT_SECRET</code> to Cloudflare Worker
            secrets (or <code className="font-mono text-ink">.env.local</code> for dev) with these
            Authorized Redirect URIs in Google Cloud Console:
          </p>
          <ul className="font-mono text-[11px] bg-canvas p-3 rounded-xl border border-line space-y-1 break-all">
            <li>https://anaishacreations.hazariventures.com/api/auth/google/callback</li>
            <li>http://localhost:3456/api/auth/google/callback</li>
          </ul>
        </div>
      )}

      {!user ? (
        <div className="glass-panel p-7 sm:p-10 max-w-lg space-y-6">
          <div className="space-y-2">
            <h2 className="font-serif text-2xl font-semibold text-ink">
              One-Tap Google Sign-In
            </h2>
            <p className="text-sm text-muted leading-relaxed">
              Sign in securely with Google to auto-fill checkout, view your Varanasi saree order
              history across devices, and track insured deliveries.
            </p>
          </div>

          <GoogleSignInButton next="/account" className="w-full" />

          <p className="text-xs text-muted">
            Prefer not to sign in?{" "}
            <Link href="/shop" className="text-sindoor font-semibold hover:underline">
              Guest checkout is always available →
            </Link>
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Profile Card */}
          <div className="glass-panel p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {user.picture ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={user.picture}
                  alt={user.name}
                  className="w-14 h-14 rounded-full border border-zari/50 object-cover"
                />
              ) : (
                <div className="w-14 h-14 rounded-full bg-sindoor/12 text-sindoor flex items-center justify-center">
                  <User className="w-6 h-6" />
                </div>
              )}
              <div>
                <p className="font-serif text-2xl font-semibold text-ink">{user.name}</p>
                <p className="text-xs text-muted">{user.email}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {isAdmin && (
                <Link
                  href="/admin"
                  className="btn-gold h-9 px-4 inline-flex items-center gap-1.5"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Admin Panel</span>
                </Link>
              )}
              <button
                type="button"
                onClick={signOut}
                className="btn-outline h-9 px-4 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>

          {/* Saved Orders */}
          <div className="glass-panel p-6 space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-ink">Your Saree Orders</h2>
            {accountOrders.length === 0 ? (
              <div className="py-8 text-center space-y-3">
                <ShoppingBag className="w-8 h-8 text-zari mx-auto opacity-70" />
                <p className="text-sm text-muted">
                  No orders linked to {user.email} yet. Any order placed with this email at checkout
                  will appear here automatically.
                </p>
                <Link href="/shop" className="btn-royal h-10 px-6 inline-flex items-center">
                  Explore Sarees
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {accountOrders.map((o) => (
                  <Link
                    key={o.id}
                    href={`/track-order?id=${encodeURIComponent(o.id)}`}
                    className="block p-4 rounded-2xl bg-surface/80 border border-line hover:border-zari transition-colors"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 font-bold text-sm text-ink">
                        <PackageCheck className="w-4 h-4 text-leaf" />
                        {o.id}
                      </span>
                      <span className="text-xs font-semibold text-sindoor tabular-nums">
                        {formatINR(o.total)} · {o.status.replace(/_/g, " ")}
                      </span>
                    </div>
                    <p className="text-xs text-muted mt-1">
                      {o.items.map((i) => `${i.name} × ${i.quantity}`).join(", ")}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense fallback={<div className="max-w-3xl mx-auto px-6 py-20 text-sm text-muted">Loading…</div>}>
      <AccountContent />
    </Suspense>
  );
}
