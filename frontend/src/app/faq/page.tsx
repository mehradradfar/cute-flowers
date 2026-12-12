import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { Faq } from "./Faq";
import { formatAED } from "@/lib/data";
import { getCatalog } from "@/lib/catalog";
import { Clock, MapPin, Truck, Wallet } from "lucide-react";

export const metadata: Metadata = { title: "Delivery & FAQ" };

export default async function FaqPage() {
  const { content, shop } = await getCatalog();
  const facts = [
    { icon: Truck, t: "Same-day delivery", d: "Order by 6pm for Dubai and Sharjah, or by 2pm for the other emirates." },
    { icon: Clock, t: "2-hour slots", d: "Choose any 2-hour slot between 9am and 10pm at checkout." },
    { icon: Wallet, t: `${formatAED(shop.deliveryFee)} delivery`, d: `In Dubai, free over ${formatAED(shop.freeDeliveryFrom)}. Other emirates AED 45.` },
    { icon: MapPin, t: "Collect in store", d: "Pick up from our Al Merkadh boutique at no charge." },
  ];
  return (
    <>
      <PageHeader eyebrow="Delivery & FAQ" title="Everything you need to know" intro="How delivery works, how to care for your flowers and answers to the questions we hear most." />
      <section className="container-x pb-16">
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
          {facts.map(({ icon: I, t, d }) => (
            <div key={t} className="rounded-[24px] bg-surface-low p-4 sm:rounded-[28px] sm:p-6">
              <I size={24} strokeWidth={1.5} className="text-primary" />
              <p className="mt-3 text-[14.5px] font-semibold sm:mt-4 sm:text-[17px]">{t}</p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-ink-soft sm:text-[14px]">{d}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="container-x grid grid-cols-1 gap-10 pb-28 lg:grid-cols-[1fr_2fr]">
        <div>
          <h2 className="h-display text-[clamp(34px,4vw,54px)] text-primary">Questions</h2>
          <p className="mt-3 text-[15px] text-ink-soft">Can&apos;t find your answer? <Link href="/contact" className="font-semibold text-primary underline underline-offset-4">Contact us</Link>.</p>
        </div>
        <Faq items={content.faqs} />
      </section>
    </>
  );
}
