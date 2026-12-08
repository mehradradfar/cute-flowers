"use client";

import Link from "next/link";
import Image from "next/image";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, CreditCard, Lock } from "lucide-react";
import { useCart } from "@/lib/cart";
import { deliverySlots, formatAED } from "@/lib/data";

const steps = ["Recipient", "Delivery", "Payment"];
const emirates = ["Dubai Marina", "Downtown Dubai", "Meydan", "Business Bay", "Jumeirah", "Palm Jumeirah", "Al Barsha", "Dubai Hills", "Other area in Dubai"];

function localISO(d: Date) {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
}

export function CheckoutFlow() {
  const { lines, subtotal, delivery, total, clear } = useCart();
  const [step, setStep] = useState(0);
  const [done, setDone] = useState<string | null>(null);
  const today = useMemo(() => localISO(new Date()), []);
  const [form, setForm] = useState({ senderName: "", senderPhone: "", email: "", name: "", phone: "", area: emirates[0], address: "", date: today, slot: deliverySlots[1], card: "", pay: "card" });
  const up = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const next = (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 2) setStep(step + 1);
    else {
      const id = "CF-" + Math.floor(100000 + Math.random() * 899999);
      setDone(id);
      clear();
    }
  };

  if (done)
    return (
      <section className="container-x flex min-h-[80vh] flex-col items-center justify-center pt-32 pb-20 text-center">
        <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 200, damping: 16 }} className="flex h-24 w-24 items-center justify-center rounded-full bg-primary text-white shadow-[0_20px_60px_-15px_rgba(56,0,2,0.6)]">
          <Check size={42} />
        </motion.div>
        <h1 className="h-display mt-8 text-[clamp(44px,6vw,80px)] text-primary">Thank you</h1>
        <p className="mt-3 max-w-md text-[17px] text-ink-soft">Your order <b className="text-primary">{done}</b> is confirmed. We&apos;ll send updates on WhatsApp as our florists prepare it.</p>
        <p className="mt-2 text-[13px] text-ink-soft">This is a design preview, so no payment was taken.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href={`/track-order?id=${done}`} className="btn btn-primary">Track this order</Link>
          <Link href="/shop" className="btn btn-ghost">Keep browsing</Link>
        </div>
      </section>
    );

  return (
    <section className="container-x pb-28 pt-32 sm:pt-40">
      <h1 className="h-display text-[clamp(44px,6vw,80px)] text-primary">Checkout</h1>
      <ol className="mt-8 flex gap-2" aria-label="Checkout steps">
        {steps.map((s, i) => (
          <li key={s} className="flex-1">
            <button type="button" disabled={i > step} onClick={() => setStep(i)} className="w-full text-left">
              <div className="h-1 overflow-hidden rounded-full bg-primary/10">
                <motion.div className="h-full bg-primary" initial={false} animate={{ width: i <= step ? "100%" : "0%" }} transition={{ duration: 0.6 }} />
              </div>
              <span className={`mt-2 block text-[13px] font-semibold ${i <= step ? "text-primary" : "text-outline"}`}>{i + 1}. {s}</span>
            </button>
          </li>
        ))}
      </ol>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.5fr_1fr]">
        <form onSubmit={next} className="rounded-[32px] bg-surface-low p-6 sm:p-9">
          <AnimatePresence mode="wait">
            <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} className="grid gap-5 sm:grid-cols-2">
              {step === 0 && (
                <>
                  <h2 className="h-display text-[28px] text-primary sm:col-span-2">Who are they from?</h2>
                  <div><label className="label" htmlFor="sn">Your name</label><input id="sn" required className="field" value={form.senderName} onChange={up("senderName")} autoComplete="name" /></div>
                  <div><label className="label" htmlFor="sp">Your mobile</label><input id="sp" required type="tel" className="field" placeholder="05X XXX XXXX" value={form.senderPhone} onChange={up("senderPhone")} autoComplete="tel" /></div>
                  <div className="sm:col-span-2"><label className="label" htmlFor="em">Email for your receipt</label><input id="em" required type="email" className="field" value={form.email} onChange={up("email")} autoComplete="email" /></div>
                  <h2 className="h-display mt-4 text-[28px] text-primary sm:col-span-2">Who are they for?</h2>
                  <div><label className="label" htmlFor="rn">Recipient&apos;s name</label><input id="rn" required className="field" value={form.name} onChange={up("name")} /></div>
                  <div><label className="label" htmlFor="rp">Recipient&apos;s mobile</label><input id="rp" required type="tel" className="field" placeholder="05X XXX XXXX" value={form.phone} onChange={up("phone")} /></div>
                </>
              )}
              {step === 1 && (
                <>
                  <h2 className="h-display text-[28px] text-primary sm:col-span-2">Where and when?</h2>
                  <div><label className="label" htmlFor="ar">Area</label><select id="ar" className="field" value={form.area} onChange={up("area")}>{emirates.map((a) => <option key={a}>{a}</option>)}</select></div>
                  <div><label className="label" htmlFor="dt">Delivery date</label><input id="dt" type="date" min={today} required className="field" value={form.date} onChange={up("date")} /></div>
                  <div className="sm:col-span-2"><label className="label" htmlFor="ad">Building, apartment or villa</label><input id="ad" required className="field" value={form.address} onChange={up("address")} placeholder="e.g. Azizi Riviera 8, apartment 1204" /></div>
                  <div className="sm:col-span-2">
                    <p className="label">Time slot</p>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {deliverySlots.map((s) => (
                        <button type="button" key={s} onClick={() => setForm((f) => ({ ...f, slot: s }))} aria-pressed={form.slot === s} className="chip justify-center">{s}</button>
                      ))}
                    </div>
                  </div>
                  <div className="sm:col-span-2"><label className="label" htmlFor="cm">Card message (optional)</label><textarea id="cm" className="field" maxLength={240} value={form.card} onChange={up("card")} /></div>
                </>
              )}
              {step === 2 && (
                <>
                  <h2 className="h-display text-[28px] text-primary sm:col-span-2">Payment</h2>
                  <div className="grid gap-2 sm:col-span-2 sm:grid-cols-3">
                    {[["card", "Card"], ["apple", "Apple Pay"], ["cod", "Cash on delivery"]].map(([id, l]) => (
                      <button type="button" key={id} onClick={() => setForm((f) => ({ ...f, pay: id }))} aria-pressed={form.pay === id} className="chip h-14 justify-center">{l}</button>
                    ))}
                  </div>
                  {form.pay === "card" && (
                    <>
                      <div className="sm:col-span-2"><label className="label" htmlFor="cn">Card number</label><div className="relative"><input id="cn" inputMode="numeric" className="field pl-12" placeholder="1234 1234 1234 1234" /><CreditCard size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-outline" /></div></div>
                      <div><label className="label" htmlFor="ex">Expiry</label><input id="ex" className="field" placeholder="MM / YY" /></div>
                      <div><label className="label" htmlFor="cv">CVC</label><input id="cv" className="field" placeholder="123" /></div>
                    </>
                  )}
                  <p className="flex items-center gap-2 text-[13px] text-ink-soft sm:col-span-2"><Lock size={14} /> Payments are encrypted. The payment provider is connected in the next step.</p>
                </>
              )}
            </motion.div>
          </AnimatePresence>
          <div className="mt-8 flex items-center justify-between gap-3">
            {step > 0 ? <button type="button" onClick={() => setStep(step - 1)} className="btn btn-ghost">Back</button> : <Link href="/cart" className="btn btn-ghost">Edit bag</Link>}
            <button className="btn btn-primary h-14 px-8" disabled={lines.length === 0}>{step < 2 ? "Continue" : `Place order · ${formatAED(total)}`}</button>
          </div>
        </form>

        <aside className="glass h-fit rounded-[32px] p-6 lg:sticky lg:top-28">
          <h2 className="h-display text-[26px] text-primary">Your order</h2>
          {lines.length === 0 ? (
            <p className="mt-4 text-[15px] text-ink-soft">Your bag is empty. <Link href="/shop" className="font-semibold text-primary underline">Shop flowers</Link></p>
          ) : (
            <ul className="mt-4 space-y-3">
              {lines.map((l) => (
                <li key={l.id} className="flex items-center gap-3">
                  <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-xl"><Image src={l.image} alt="" fill sizes="56px" className="object-cover" /></div>
                  <div className="min-w-0 flex-1"><p className="truncate text-[14px] font-semibold">{l.qty} × {l.name}</p><p className="truncate text-[12px] text-ink-soft">{l.sizeLabel}</p></div>
                  <span className="text-[14px] font-semibold whitespace-nowrap">{formatAED(l.unitPrice * l.qty)}</span>
                </li>
              ))}
            </ul>
          )}
          <dl className="mt-5 space-y-1.5 border-t border-primary/10 pt-4 text-[14px]">
            <div className="flex justify-between text-ink-soft"><dt>Subtotal</dt><dd>{formatAED(subtotal)}</dd></div>
            <div className="flex justify-between text-ink-soft"><dt>Delivery</dt><dd>{delivery === 0 ? "Free" : formatAED(delivery)}</dd></div>
            <div className="flex justify-between pt-1 text-[18px] font-semibold"><dt>Total</dt><dd>{formatAED(total)}</dd></div>
          </dl>
        </aside>
      </div>
    </section>
  );
}
