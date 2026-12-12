import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { ContactForm } from "./ContactForm";
import { ShopLocation } from "./ShopLocation";
import { getCatalog } from "@/lib/catalog";
import { Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import { InstagramIcon as Instagram } from "@/components/InstagramIcon";

export const metadata: Metadata = { title: "Contact" };

export default async function ContactPage() {
  const { shop, content } = await getCatalog();
  const items = [
    { icon: MessageCircle, label: "WhatsApp", value: shop.whatsapp, href: `https://wa.me/${shop.whatsappIntl}` },
    { icon: Phone, label: "Call the boutique", value: shop.phone, href: `tel:${shop.phoneIntl}` },
    { icon: MapPin, label: "Visit", value: shop.address, href: "#visit" },
    { icon: Clock, label: "Opening hours", value: shop.hours },
    ...(content.contact.instagram ? [{ icon: Instagram, label: "Instagram", value: `@${content.contact.instagram}`, href: `https://instagram.com/${content.contact.instagram}` }] : []),
  ];
  return (
    <>
      <PageHeader eyebrow="Contact" title={content.contact.title} intro={content.contact.intro} />
      <ShopLocation />
      <section className="container-x grid grid-cols-1 items-start gap-8 pb-28 lg:grid-cols-[1fr_1.3fr] lg:gap-12">
        <div className="lg:sticky lg:top-32">
          <p className="eyebrow">Get in touch</p>
          <h2 className="h-display mt-2 text-[clamp(34px,4vw,52px)] text-primary">Talk to a florist</h2>
          <p className="mt-3 max-w-md text-[15px] leading-relaxed text-ink-soft">For orders, custom designs, events and corporate gifting. We usually reply within a few hours.</p>
          <ul className="mt-7 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
            {items.map(({ icon: I, label, value, href }) => {
              const inner = (
                <>
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-container text-primary"><I size={19} strokeWidth={1.6} /></span>
                  <span className="min-w-0"><span className="block text-[12px] text-ink-soft">{label}</span><span className="block text-[15px] font-semibold leading-snug">{value}</span></span>
                </>
              );
              const cls = "flex items-center gap-3.5 rounded-[20px] bg-surface-low px-4 py-3.5";
              return <li key={label}>{href ? <a href={href} className={`${cls} transition-colors hover:bg-surface-container`}>{inner}</a> : <div className={cls}>{inner}</div>}</li>;
            })}
          </ul>
        </div>
        <ContactForm />
      </section>
    </>
  );
}
