"use client";

import Link from "next/link";
import Image from "next/image";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Lock } from "lucide-react";
import { useCart } from "@/lib/cart";
import { CardFace, CardPair, cardFaces, type CardFaceId } from "@/components/CardFace";
import { OrderReceipt, type Receipt } from "./OrderReceipt";
import { formatAED } from "@/lib/data";
import { useCatalog } from "@/lib/catalog-context";
import { api, apiEnabled, ApiError } from "@/lib/api";

const steps = ["Recipient", "Delivery", "Payment"];

function localISO(d: Date) {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
}

export function CheckoutFlow() {
  const { lines, subtotal, delivery, total, clear } = useCart();
  const { deliveryAreas: emirates, deliverySlots } = useCatalog();
  const [step, setStep] = useState(0);
  const [done, setDone] = useState<Receipt | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const today = useMemo(() => localISO(new Date()), []);
  const [form, setForm] = useState({ senderName: "", senderPhone: "", email: "", name: "", phone: "", area: emirates[0] ?? "", address: "", date: today, slot: deliverySlots[1] ?? deliverySlots[0] ?? "", card: "", cardFace: "signature" as CardFaceId, pay: "card" });
  const up = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const receipt = (number: string, payment: string, server?: { subtotal: number; delivery_fee: number; total: number; items: { line_total: number; size_label: string; add_ons: string[] }[] }): Receipt => ({
    number, payment, placedAt: new Date().toISOString(), method: form.pay,
    sender: form.senderName, email: form.email, recipient: form.name, recipientPhone: form.phone,
    area: form.area, address: form.address, date: form.date, slot: form.slot,
    cardFace: form.cardFace, cardMessage: form.cardFace === "none" ? "" : form.card,
    items: lines.map((l, i) => ({
      name: l.name, qty: l.qty, image: l.image,
      detail: server?.items[i]?.size_label ?? l.sizeLabel,
      extras: server?.items[i]?.add_ons ?? l.addOns,
      lineTotal: server?.items[i]?.line_total ?? l.unitPrice * l.qty,
    })),
    subtotal: server?.subtotal ?? subtotal, delivery: server?.delivery_fee ?? delivery, total: server?.total ?? total,
  });

  const place = async () => {
    if (!apiEnabled) {
      setDone(receipt("CF-" + Math.floor(100000 + Math.random() * 899999), "preview"));
      clear();
      window.scrollTo(0, 0);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const order = await api<{ number: string; payment_status: string; payment_url?: string | null; subtotal: number; delivery_fee: number; total: number; items: { line_total: number; size_label: string; add_ons: string[] }[] }>("orders", {
        body: {
          sender_name: form.senderName, sender_phone: form.senderPhone, email: form.email,
          recipient_name: form.name, recipient_phone: form.phone, area: form.area, address: form.address,
          delivery_date: form.date, delivery_slot: form.slot, card_face: form.cardFace, card_message: form.cardFace === "none" ? "" : form.card, payment_method: form.pay,
          items: lines.map((l) =>
            l.customSpec
              ? { custom: l.customSpec, qty: l.qty }
              : { product: l.slug, size: l.sizeId, add_ons: l.addOnIds ?? [], note: l.note ?? "", qty: l.qty },
          ),
        },
      });
      const r = receipt(order.number, order.payment_status, order);
      clear();
      if (order.payment_url) {
        // Card / Apple Pay: keep the receipt for when the customer comes back, then go to the secure payment page.
        sessionStorage.setItem(`cf-receipt-${order.number}`, JSON.stringify(r));
        window.location.href = order.payment_url;
        return;
      }
      setDone(r);
      window.scrollTo(0, 0);
    } catch (err) {
      const f = err instanceof ApiError ? err.fields : {};
      if (f.area || f.delivery_date || f.delivery_slot || f.address) setStep(1);
      else if (f.sender_name || f.sender_phone || f.email || f.recipient_name || f.recipient_phone) setStep(0);
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const next = (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 2) setStep(step + 1);
    else void place();
  };

  if (done) return <OrderReceipt r={done} />;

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

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[1.5fr_1fr]">
        <form onSubmit={next} className="rounded-[32px] bg-surface-low p-6 sm:p-9">
          <AnimatePresence mode="wait">
            <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} className="grid grid-cols-1 gap-5 sm:grid-cols-2">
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
                  <div className="sm:col-span-2">
                    <h3 className="h-display mt-4 text-[24px] text-primary">Choose the card cover</h3>
                    <p className="mt-1 text-[14px] text-ink-soft">Every bouquet comes with a printed card. Pick a cover, and we print your message inside.</p>
                    <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6" role="radiogroup" aria-label="Card cover">
                      {cardFaces.map((f) => (
                        <button type="button" key={f.id} role="radio" aria-checked={form.cardFace === f.id} onClick={() => setForm((x) => ({ ...x, cardFace: f.id }))} className="group flex flex-col self-start text-center">
                          <span className={`block rounded-[14px] p-1 transition-all ${form.cardFace === f.id ? "bg-primary/10 ring-2 ring-primary" : "ring-1 ring-transparent group-hover:ring-primary/20"}`}><CardFace face={f.id} /></span>
                          <span className={`mt-1.5 block text-[12px] font-medium ${form.cardFace === f.id ? "text-primary" : "text-ink-soft"}`}>{f.label}</span>
                        </button>
                      ))}
                      <button type="button" role="radio" aria-checked={form.cardFace === "none"} onClick={() => setForm((x) => ({ ...x, cardFace: "none" }))} className="group flex flex-col self-start p-1 text-center">
                        <span className={`flex aspect-[5/7] items-center justify-center rounded-[14px] border border-dashed text-[12px] font-medium transition-all ${form.cardFace === "none" ? "border-primary bg-primary/10 text-primary" : "border-primary/25 text-ink-soft group-hover:border-primary/50"}`}>No card</span>
                        <span className="mt-1.5 block text-[12px] font-medium text-transparent">.</span>
                      </button>
                    </div>
                  </div>
                  {form.cardFace !== "none" && (
                    <div className="grid grid-cols-1 gap-5 sm:col-span-2 sm:grid-cols-[1fr_190px]">
                      <div className="flex flex-col">
                        <label className="label" htmlFor="cm">Your message (optional)</label>
                        <div className="relative flex flex-1 flex-col">
                          <textarea id="cm" className="field min-h-36 flex-1 resize-none pb-8" maxLength={240} value={form.card} onChange={up("card")} placeholder="Happy birthday, with love…" />
                          <span className="pointer-events-none absolute bottom-3 right-4 text-[12px] text-ink-soft">{form.card.length}/240</span>
                        </div>
                      </div>
                      <div aria-hidden className="max-w-[200px] sm:pl-6"><p className="label">Inside the card</p><CardPair face={form.cardFace} message={form.card} /></div>
                    </div>
                  )}
                </>
              )}
              {step === 2 && (
                <>
                  <h2 className="h-display text-[28px] text-primary sm:col-span-2">Payment</h2>
                  <div className="grid grid-cols-1 gap-2 sm:col-span-2 sm:grid-cols-3">
                    {[["card", "Card"], ["apple", "Apple Pay"], ["cod", "Cash on delivery"]].map(([id, l]) => (
                      <button type="button" key={id} onClick={() => setForm((f) => ({ ...f, pay: id }))} aria-pressed={form.pay === id} className="chip h-14 justify-center">{l}</button>
                    ))}
                  </div>
                  <p className="flex items-center gap-2 text-[14px] text-ink-soft sm:col-span-2"><Lock size={14} /> {form.pay === "cod" ? "Pay the driver in cash or by card when your flowers arrive." : "After you place the order, you'll pay on a secure payment page. We never see your card details."}</p>
                </>
              )}
            </motion.div>
          </AnimatePresence>
          {error && <p role="alert" className="mt-6 rounded-2xl bg-primary/8 px-4 py-3 text-[14px] font-medium text-primary">{error}</p>}
          <div className="mt-8 flex items-center justify-between gap-3">
            {step > 0 ? <button type="button" onClick={() => setStep(step - 1)} className="btn btn-ghost">Back</button> : <Link href="/cart" className="btn btn-ghost">Edit bag</Link>}
            <button className="btn btn-primary h-14 px-8" disabled={lines.length === 0 || busy}>{step < 2 ? "Continue" : busy ? "Placing order…" : `Place order · ${formatAED(total)}`}</button>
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
