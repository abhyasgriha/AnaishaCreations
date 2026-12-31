"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Heart, Menu, Moon, Search, ShoppingBag, Sun, User, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { SPRING_SNAPPY, SPRING_UI } from "@/lib/apple-motion";

const NAV_LINKS = [
  { href: "/shop", label: "Sarees" },
  { href: "/shop?occasion=Bridal", label: "Bridal" },
  { href: "/shop?category=dress-material", label: "Unstitched" },
  { href: "/heritage", label: "Heritage" },
  { href: "/track-order", label: "Track Order" },
];

export function AcSeal({ size = 32 }: { size?: number }) {
  return (
    <span
      style={{ width: size, height: size }}
      className="relative inline-flex items-center justify-center rounded-full bg-[#18100C] text-[#F7ECDC] border border-[#D4A24C]/70 shrink-0 shadow-xs"
    >
      <span
        aria-hidden
        className="absolute inset-[2.5px] rounded-full border border-[#D4A24C]/35"
      />
      <span className="font-serif text-xs font-semibold tracking-[0.14em] leading-none">
        AC
      </span>
    </span>
  );
}

export function Navbar() {
  const { cartCount, bagPulse, openCart, openSearch, wishlist, user } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname() || "/";

  useEffect(() => {
    queueMicrotask(() => {
      const saved = document.documentElement.getAttribute("data-theme");
      if (saved === "light" || saved === "dark") setTheme(saved);
    });
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("anaisha_theme_v2", next);
    } catch {
      // ignore
    }
  };

  return (
    <>
      {/* Subtle Royal Provenance Strip */}
      <div className="bg-[#18100C] text-[#F2E3CA] text-[10px] sm:text-[11px] tracking-[0.12em] sm:tracking-[0.14em] uppercase py-2 px-3 text-center border-b border-[#D4A24C]/25 whitespace-nowrap overflow-hidden text-ellipsis">
        <span className="hidden sm:inline">
          Handwoven in Varanasi · Pure Mulberry Silk · Free Insured Pan-India Delivery Above ₹4,999 · Use{" "}
          <strong className="text-[#ECC373]">WELCOME500</strong>
        </span>
        <span className="sm:hidden">
          Varanasi Handloom · Free Shipping ₹4,999+
        </span>
      </div>

      {/* Translucent Boutique Global Header */}
      <header
        className={`sticky top-0 z-40 boutique-chrome border-b transition-shadow duration-300 ${
          scrolled ? "border-line shadow-[0_10px_30px_-18px_rgba(24,14,10,0.3)]" : "border-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-15 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Left: Mobile Trigger + Brand */}
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden btn-tactile w-8 h-8 -ml-1 rounded-full flex items-center justify-center text-ink hover:bg-ink/6 cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <Link href="/" className="inline-flex items-center gap-2 min-w-0">
              <span className="sm:hidden"><AcSeal size={28} /></span>
              <span className="hidden sm:inline-flex"><AcSeal size={34} /></span>
              <span className="flex flex-col min-w-0">
                <span className="font-serif text-[14px] sm:text-[20px] font-semibold tracking-[0.05em] sm:tracking-[0.06em] uppercase leading-none text-ink whitespace-nowrap">
                  Anaisha Creations
                </span>
                <span className="hidden sm:block text-[9px] uppercase tracking-[0.26em] text-zari mt-0.5">
                  Varanasi · House of Banarasi Silk
                </span>
              </span>
            </Link>
          </div>

          {/* Center: Navigation */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Primary">
            {NAV_LINKS.map((l) => {
              const active = pathname === l.href;
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`relative px-4 py-1.5 rounded-full text-[13px] tracking-[0.04em] transition-colors ${
                    active ? "text-sindoor font-semibold" : "text-ink/80 hover:text-sindoor font-medium"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="boutique-nav-pill"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-full bg-sindoor/10 border border-sindoor/20 -z-10"
                    />
                  )}
                  {l.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Search, Theme, Saved, Bag */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search sarees"
              className="hidden sm:inline-flex glass-pill h-9 px-3.5 items-center gap-2 text-xs text-muted hover:text-ink cursor-pointer whitespace-nowrap shrink-0"
            >
              <Search className="w-3.5 h-3.5 text-zari shrink-0" />
              <span className="hidden md:inline">Search sarees…</span>
            </button>

            <button
              type="button"
              onClick={openSearch}
              aria-label="Search sarees"
              className="sm:hidden btn-tactile w-8 h-8 rounded-full flex items-center justify-center text-ink hover:bg-ink/6 cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "light" ? "Switch to evening dark mode" : "Switch to ivory daylight mode"}
              className="btn-tactile w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-ink/85 hover:text-sindoor hover:bg-ink/6 cursor-pointer"
            >
              {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            <Link
              href="/shop?wishlist=1"
              aria-label={`Wishlist (${wishlist.length})`}
              className="hidden sm:flex btn-tactile relative w-9 h-9 rounded-full items-center justify-center text-ink/85 hover:text-sindoor hover:bg-ink/6"
            >
              <Heart className="w-4 h-4" />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-sindoor text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <Link
              href="/account"
              aria-label={user ? `Account (${user.name})` : "Sign in with Google"}
              title={user ? user.name : "Sign in with Google"}
              className="hidden sm:flex btn-tactile h-9 px-2.5 rounded-full items-center gap-1.5 text-xs font-medium text-ink/85 hover:text-sindoor hover:bg-ink/6"
            >
              {user?.picture ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={user.picture}
                  alt={user.name}
                  className="w-6 h-6 rounded-full object-cover border border-zari/50"
                />
              ) : (
                <User className="w-4 h-4" />
              )}
              <span className="hidden xl:inline">{user ? user.name.split(" ")[0] : "Sign in"}</span>
            </Link>

            <button
              type="button"
              onClick={openCart}
              aria-label={`Shopping bag (${cartCount})`}
              className="btn-tactile relative h-8 sm:h-9 px-2.5 sm:px-3.5 rounded-full bg-[#841A24] border border-[#ECC373]/45 hover:bg-[#9E1F2B] inline-flex items-center gap-1.5 text-[#FFFAF3] font-semibold text-xs cursor-pointer transition-colors shadow-xs"
            >
              <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">Bag</span>
              {cartCount > 0 && (
                <span
                  key={bagPulse}
                  className="min-w-4 h-4 px-1 rounded-full bg-[#ECC373] text-[#160F0C] text-[10px] font-bold flex items-center justify-center tabular-nums"
                >
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/45 backdrop-blur-xs"
              onClick={() => setMenuOpen(false)}
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={SPRING_UI}
              className="absolute inset-y-0 left-0 w-[82%] max-w-xs glass-panel-strong flex flex-col"
            >
              <div className="flex items-center justify-between h-15 px-5 border-b border-line">
                <span className="font-serif text-lg font-semibold uppercase tracking-[0.06em]">
                  Anaisha Creations
                </span>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                  className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-ink/8 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <nav className="flex-1 p-4 space-y-1">
                {[{ href: "/", label: "Boutique Home" }, ...NAV_LINKS, { href: "/account", label: "My Account / Google Sign-In" }, { href: "/contact", label: "Contact & Concierge" }].map(
                  (l) => (
                    <Link
                      key={l.href}
                      href={l.href}
                      onClick={() => setMenuOpen(false)}
                      className="block px-4 py-3 rounded-xl text-[15px] font-medium text-ink hover:bg-sindoor/10 hover:text-sindoor transition-colors"
                    >
                      {l.label}
                    </Link>
                  )
                )}
              </nav>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
