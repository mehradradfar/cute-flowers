import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { CartProvider } from "@/lib/cart";
import { CatalogProvider } from "@/lib/catalog-context";
import { getCatalog } from "@/lib/catalog";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { SmoothScroll } from "@/components/SmoothScroll";
import { FormErrors } from "@/components/FormErrors";
import { MobileDock } from "@/components/MobileDock";

const montserrat = localFont({
  variable: "--font-montserrat",
  display: "swap",
  src: [
    { path: "./fonts/Montserrat-Light.woff2", weight: "300" },
    { path: "./fonts/Montserrat-Regular.woff2", weight: "400" },
    { path: "./fonts/Montserrat-Medium.woff2", weight: "500" },
    { path: "./fonts/Montserrat-SemiBold.woff2", weight: "600" },
  ],
});
const calming = localFont({ variable: "--font-calming", display: "swap", src: "./fonts/Calming.woff2" });
const billa = localFont({ variable: "--font-billa", display: "swap", src: "./fonts/BillaMount-Regular.woff2" });

export const metadata: Metadata = {
  title: { default: "Cute Flowers — Boutique florist in Dubai", template: "%s · Cute Flowers" },
  description:
    "Luxury flowers and floral gifts from a boutique in Al Merkadh, Dubai. Statement roses, bouquets and gift boxes with same-day delivery across the UAE.",
};

export const viewport: Viewport = { themeColor: "#380002" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const catalog = await getCatalog();
  return (
    <html lang="en" className={`${montserrat.variable} ${calming.variable} ${billa.variable} antialiased`}>
      <body className="flex min-h-screen flex-col">
        <CatalogProvider value={catalog}>
        <CartProvider>
          <SmoothScroll />
          <FormErrors />
          <Nav />
          <main className="flex min-h-[100svh] flex-1 flex-col [&>*:last-child]:flex-1">{children}</main>
          <Footer />
          <MobileDock />
          <CartDrawer />
        </CartProvider>
        </CatalogProvider>
      </body>
    </html>
  );
}
