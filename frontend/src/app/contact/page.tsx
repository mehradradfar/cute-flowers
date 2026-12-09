import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { ContactForm } from "./ContactForm";
import { ShopLocation } from "./ShopLocation";
import { shop } from "@/lib/data";
import { Clock, MapPin, MessageCircle, Phone } from "lucide-react";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  const items = [
    { icon: MessageCircle, label: "WhatsApp", value: shop.whatsapp, href: `https://wa.me/${shop.whatsappIntl}` },
    { icon: Phone, label: "Call the boutique", value: shop.phone, href: `tel:${shop.phoneIntl}` },
    { icon: MapPin, label: "Visit", value: shop.address, href: "#visit" },
    { icon: Clock, label: "Opening hours", value: shop.hours },
  ];
  return (
    <>
      <PageHeader eyebrow="Contact" title="We'd love to hear from you" intro="Questions about an order, a custom design or an event? Message us on WhatsApp for the fastest reply, or send a note below." />
      <section className="container-x grid gap-8 pb-24 lg:grid-cols-[1fr_1.3fr]">
        <ul className="grid gap-3">
          {items.map(({ icon: I, label, value, href }) => {
            const inner = (
              <>
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary-container text-primary"><I size={20} strokeWidth={1.6} /></span>
                <span><span className="block text-[13px] text-ink-soft">{label}</span><span className="block text-[17px] font-semibold">{value}</span></span>
              </>
            );
            return (
              <li key={label}>
                {href ? <a href={href} className="flex items-center gap-4 rounded-[24px] bg-surface-low p-5 transition-colors hover:bg-surface-container">{inner}</a> : <div className="flex items-center gap-4 rounded-[24px] bg-surface-low p-5">{inner}</div>}
              </li>
            );
          })}
        </ul>
        <ContactForm />
      </section>
      <ShopLocation />
    </>
  );
}
