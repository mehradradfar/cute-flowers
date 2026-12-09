"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { Banknote, CalendarDays, Check, Clock3, CreditCard, MapPin, Printer, User } from "lucide-react";
import { formatAED } from "@/lib/data";
import { Logo } from "@/components/Logo";
import { CardFace, cardFaces, type CardFaceId } from "@/components/CardFace";

export type Receipt = {
  number: string;
  placedAt: string;
  payment: "preview" | "pending" | "on_delivery" | "paid" | string;
  method: string;
  sender: string;
  email: string;
  recipient: string;
  recipientPhone: string;
  area: string;
  address: string;
  date: string;
  slot: string;
  cardFace: CardFaceId;
  cardMessage: string;
  items: { name: string; detail: string; qty: number; lineTotal: number; image: string; extras: string[] }[];
  subtotal: number;
  delivery: number;
  total: number;
};

const ease = [0.22, 1, 0.36, 1] as const;
const day = (iso: string) => new Date(iso + "T12:00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
const methodLabel: Record<string, string> = { card: "Card", apple: "Apple Pay", cod: "Cash on delivery" };

function paymentLine(r: Receipt) {
  if (r.payment === "paid") return { tone: "ok", title: `Paid · ${formatAED(r.total)}`, text: `${methodLabel[r.method] ?? "Card"} payment received.` };
  if (r.payment === "on_delivery") return { tone: "info", title: `Pay on delivery · ${formatAED(r.total)}`, text: "Pay the driver in cash or by card when your flowers arrive." };
  if (r.payment === "pending") return { tone: "info", title: `Awaiting payment · ${formatAED(r.total)}`, text: "We'll send you a secure payment link shortly." };
  return { tone: "ok", title: `Total · ${formatAED(r.total)}`, text: "Design preview: no order was sent and no payment was taken." };
}

export function OrderReceipt({ r }: { r: Receipt }) {
  const pay = paymentLine(r);
  const face = cardFaces.find((f) => f.id === r.cardFace);
  const first = r.sender.split(" ")[0];

  return (
    <section className="relative overflow-hidden pb-24 pt-32 sm:pt-40 print:pt-6">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(60%_70%_at_50%_0%,rgba(242,184,190,0.45),transparent)] print:hidden" />
      <div className="container-x relative grid grid-cols-1 gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        {/* left: the thank-you */}
        <div className="min-w-0 lg:sticky lg:top-32 lg:self-start">
          <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 220, damping: 16 }} className="relative flex h-20 w-20 items-center justify-center rounded-full bg-primary text-white shadow-[0_20px_50px_-15px_rgba(56,0,2,0.6)]">
            <motion.span initial={{ scale: 1, opacity: 0.5 }} animate={{ scale: 1.9, opacity: 0 }} transition={{ duration: 1.6, repeat: 2, ease: "easeOut" }} className="absolute inset-0 rounded-full bg-primary" />
            <Check size={36} strokeWidth={2.2} className="relative" />
          </motion.div>
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.7, ease }} className="eyebrow mt-8">Order confirmed</motion.p>
          <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.22, duration: 0.8, ease }} className="h-display mt-2 text-[clamp(46px,6vw,84px)] leading-[0.95] text-primary">
            Thank you{first ? <>,<br />{first}</> : null}
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.32, duration: 0.7, ease }} className="mt-5 max-w-md text-[17px] leading-relaxed text-ink-soft">
            Our florists will hand-tie {r.recipient ? <><b className="font-semibold text-ink">{r.recipient}</b>&apos;s</> : "your"} flowers on the morning of delivery. We&apos;ve emailed the receipt to <b className="font-semibold text-ink">{r.email}</b> and will send updates on WhatsApp.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.42, duration: 0.7, ease }} className="mt-8 flex flex-wrap gap-3 print:hidden">
            <Link href={`/track-order?id=${r.number}`} className="btn btn-primary h-13 px-7">Track this order</Link>
            <Link href="/shop" className="btn btn-ghost h-13">Keep browsing</Link>
            <button onClick={() => window.print()} className="btn btn-ghost h-13" aria-label="Print receipt"><Printer size={17} /></button>
          </motion.div>
        </div>

        {/* right: the receipt */}
        <motion.article initial={{ opacity: 0, y: 40, rotate: 1.5 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ delay: 0.25, duration: 1, ease }} className="relative min-w-0" aria-label="Receipt">
          <div className="overflow-hidden rounded-[32px] bg-white shadow-[0_40px_90px_-40px_rgba(56,0,2,0.45)] ring-1 ring-primary/8">
            <header className="relative overflow-hidden bg-primary px-7 py-7 text-white sm:px-9">
              <div className="absolute -right-10 -top-16 h-48 w-48 rounded-full bg-[#f2b8be]/20 blur-2xl" />
              <div className="relative flex items-start justify-between gap-6">
                <Logo className="h-12 w-auto" />
                <div className="text-right">
                  <p className="text-[12px] uppercase tracking-[0.18em] text-white/60">Order</p>
                  <p className="mt-0.5 text-[22px] font-semibold tracking-wide">{r.number}</p>
                  <p className="text-[12px] text-white/60">{new Date(r.placedAt).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" })}</p>
                </div>
              </div>
            </header>

            <div className="px-7 py-7 sm:px-9">
              <ul className="space-y-4">
                {r.items.map((it, i) => (
                  <motion.li key={i} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 + i * 0.08, duration: 0.6, ease }} className="flex items-center gap-4">
                    <div className="relative h-[72px] w-[58px] shrink-0 overflow-hidden rounded-2xl bg-surface-low"><Image src={it.image} alt="" fill sizes="58px" className="object-cover" /></div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{it.qty > 1 && <span className="text-ink-soft">{it.qty} × </span>}{it.name}</p>
                      <p className="truncate text-[13px] text-ink-soft">{it.detail}</p>
                      {it.extras.length > 0 && <p className="truncate text-[12px] text-secondary">+ {it.extras.join(", ")}</p>}
                    </div>
                    <span className="text-[15px] font-semibold whitespace-nowrap">{formatAED(it.lineTotal)}</span>
                  </motion.li>
                ))}
              </ul>

              <dl className="mt-6 space-y-2 border-t border-dashed border-primary/20 pt-5 text-[14px]">
                <div className="flex justify-between text-ink-soft"><dt>Subtotal</dt><dd>{formatAED(r.subtotal)}</dd></div>
                <div className="flex justify-between text-ink-soft"><dt>Delivery</dt><dd>{r.delivery === 0 ? "Free" : formatAED(r.delivery)}</dd></div>
                <div className="flex items-baseline justify-between pt-2"><dt className="text-[16px] font-semibold">Total</dt><dd className="text-[26px] font-semibold text-primary">{formatAED(r.total)}</dd></div>
              </dl>

              <div className={`mt-5 flex items-start gap-3 rounded-2xl px-4 py-3.5 ${pay.tone === "ok" ? "bg-[#eef8ee] text-[#1d5c22]" : "bg-primary-container text-primary"}`}>
                {r.method === "cod" ? <Banknote size={18} className="mt-0.5 shrink-0" /> : <CreditCard size={18} className="mt-0.5 shrink-0" />}
                <div><p className="text-[14px] font-semibold">{pay.title}</p><p className="text-[13px] opacity-80">{pay.text}</p></div>
              </div>
            </div>

            {/* perforation */}
            <div className="relative h-6" aria-hidden>
              <span className="absolute -left-3 top-0 h-6 w-6 rounded-full bg-surface" />
              <span className="absolute -right-3 top-0 h-6 w-6 rounded-full bg-surface" />
              <span className="absolute inset-x-6 top-1/2 border-t-2 border-dashed border-primary/15" />
            </div>

            <div className="grid gap-6 px-7 pb-8 pt-3 sm:grid-cols-[1fr_120px] sm:px-9">
              <ul className="space-y-3 text-[14px]">
                <li className="flex gap-3"><User size={17} className="mt-0.5 shrink-0 text-primary" /><span><b className="font-semibold">{r.recipient}</b>{r.recipientPhone && <span className="text-ink-soft"> · {r.recipientPhone}</span>}</span></li>
                <li className="flex gap-3"><MapPin size={17} className="mt-0.5 shrink-0 text-primary" /><span>{r.address}, {r.area}</span></li>
                <li className="flex gap-3"><CalendarDays size={17} className="mt-0.5 shrink-0 text-primary" /><span>{day(r.date)}</span></li>
                <li className="flex gap-3"><Clock3 size={17} className="mt-0.5 shrink-0 text-primary" /><span>{r.slot}</span></li>
              </ul>
              {r.cardFace !== "none" && (
                <div className="w-[120px]">
                  <CardFace face={r.cardFace} message={r.cardMessage || undefined} className="w-[120px]" />
                  <p className="mt-2 text-center text-[12px] text-ink-soft">{face?.label} card</p>
                </div>
              )}
            </div>
          </div>
        </motion.article>
      </div>
    </section>
  );
}
