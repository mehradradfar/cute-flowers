"use client";

import Link from "next/link";
import { Logo } from "./Logo";
import { useCatalog } from "@/lib/catalog-context";
import { Newsletter } from "./Newsletter";

const cols = [
  { title: "Shop", links: [["All flowers", "/shop"], ["Bouquets", "/shop?type=Bouquet"], ["Boxes", "/shop?type=Box"], ["Baskets", "/shop?type=Basket"], ["Vases", "/shop?type=Vase"], ["Custom bouquet", "/custom-order"]] },
  { title: "Help", links: [["Delivery & FAQ", "/faq"], ["Track an order", "/track-order"], ["Contact us", "/contact"], ["My account", "/profile"]] },
  { title: "Cute Flowers", links: [["Our story", "/about"], ["Terms of service", "/terms"], ["Privacy policy", "/privacy"]] },
];

export function Footer() {
  const { shop, content } = useCatalog();
  return (
    <footer className="relative overflow-hidden bg-primary text-white">
      <div className="pointer-events-none absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-[#7a3b42] opacity-40 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 right-0 h-[420px] w-[420px] rounded-full bg-[#f2b8be] opacity-20 blur-[120px]" />
      <div className="container-x relative grid grid-cols-1 gap-10 pb-8 pt-14 sm:gap-12 sm:pb-10 sm:pt-20 lg:grid-cols-[1.2fr_2fr]">
        <div>
          <Logo className="h-16 w-auto text-white sm:h-20" />
          <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-white/70">
            A luxury floral boutique in Al Merkadh, Dubai. Statement roses, hand-tied bouquets and floral gifts, delivered the same day across the UAE.
          </p>
          <Newsletter />
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-9 sm:grid-cols-4 sm:gap-10">
          {cols.map((c) => (
            <div key={c.title}>
              <p className="text-[13px] font-semibold text-white/50">{c.title}</p>
              <ul className="mt-4 space-y-3">
                {c.links.map(([label, href]) => (
                  <li key={href}><Link href={href} className="text-[15px] text-white/85 transition-colors hover:text-white">{label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <p className="text-[13px] font-semibold text-white/50">Visit</p>
            <address className="mt-4 space-y-3 text-[15px] not-italic text-white/85">
              <p>{shop.address}</p>
              <p>{shop.hours}</p>
              <p>
                <a href={`https://wa.me/${shop.whatsappIntl}`} className="hover:text-white">WhatsApp {shop.whatsapp}</a>
              </p>
              <p>
                <a href={`tel:${shop.phoneIntl}`} className="hover:text-white">Call {shop.phone}</a>
              </p>
              {content.contact.instagram && (
                <p>
                  <a href={`https://instagram.com/${content.contact.instagram}`} target="_blank" rel="noreferrer" className="hover:text-white">Instagram @{content.contact.instagram}</a>
                </p>
              )}
            </address>
          </div>
        </div>
      </div>
      <div className="container-x relative">
        <div className="hidden justify-center py-6 sm:flex" aria-hidden>
          <Logo className="h-[clamp(120px,22vw,300px)] w-auto text-white/[0.07]" title="" />
        </div>
        <div className="flex flex-col items-center justify-between gap-2 border-t border-white/10 py-6 pb-28 text-[12px] sm:pb-6 sm:text-[13px] text-white/50 sm:flex-row">
          <p>© {new Date().getFullYear()} Cute Flowers. All rights reserved.</p>
          <p>Prices in AED, including VAT.</p>
        </div>
      </div>
    </footer>
  );
}
