import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import { MotionProvider } from "@/components/MotionProvider";
import { SpatialWorldMount } from "@/components/SpatialWorldMount";
import { Navbar } from "@/components/Navbar";
import { CartDrawer } from "@/components/CartDrawer";
import { SearchOverlay } from "@/components/SearchOverlay";
import { QuickViewModal } from "@/components/QuickViewModal";
import { Footer } from "@/components/Footer";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#FBF7F0",
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: {
    default: "Anaisha Creations · Luxury Handwoven Banarasi Sarees from Varanasi",
    template: "%s · Anaisha Creations",
  },
  description:
    "Shop heirloom Banarasi sarees in pure Katan silk, Kora organza, Khaddi georgette, zari tissue, and unstitched suit sets. Handwoven in Varanasi, delivered across India.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en-IN"
      data-theme="light"
      suppressHydrationWarning
      className={`${cormorant.variable} ${jakarta.variable} antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('anaisha_theme_v2');if(t==='light'||t==='dark')document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-screen flex flex-col">
        <SpatialWorldMount />
        <MotionProvider>
          <StoreProvider>
            <Navbar />
            <CartDrawer />
            <SearchOverlay />
            <QuickViewModal />
            <main id="main" className="flex-1">
              {children}
            </main>
            <Footer />
          </StoreProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
