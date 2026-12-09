"use client";

import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "@/lib/cart";
import { formatAED } from "@/lib/data";
import { useCatalog } from "@/lib/catalog-context";
import { PageHeader } from "@/components/PageHeader";
import { useState } from "react";

export default function CartPage() {
  const { shop } = useCatalog();
  const { lines, setQty, remove, subtotal, delivery, total } = useCart();
  const [code, setCode] = useState("");
  const [codeMsg, setCodeMsg] = useState("");

  return (
    <>
      <PageHeader eyebrow="Your bag" title={lines.length ? "Almost on its way" : "Your bag is empty"} />
      <section className="container-x pb-28">
        {lines.length === 0 ? (
          <div className="rounded-[32px] bg-surface-low p-12 text-center">
            <p className="text-[17px] text-ink-soft">Find something lovely in the collection, or design your own.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/shop" className="btn btn-primary">Shop flowers</Link>
              <Link href="/custom-order" className="btn btn-ghost">Custom bouquet</Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.6fr_1fr]">
            <ul className="flex flex-col gap-4">
              <AnimatePresence initial={false}>
                {lines.map((l) => (
                  <motion.li key={l.id} layout exit={{ opacity: 0, x: -40 }} className="flex gap-5 rounded-[28px] bg-surface-low p-3 sm:p-4">
                    <div className="relative h-36 w-28 shrink-0 overflow-hidden rounded-[20px] bg-surface-container sm:h-44 sm:w-36">
                      <Image src={l.image} alt="" fill sizes="144px" className="object-cover" />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col py-1">
                      <div className="flex justify-between gap-3">
                        <div className="min-w-0">
                          <h2 className="h-display text-[24px] text-primary">{l.name}</h2>
                          <p className="text-[14px] text-ink-soft">{l.sizeLabel}</p>
                          {l.addOns.length > 0 && <p className="text-[13px] text-ink-soft">With {l.addOns.join(", ")}</p>}
                          {l.note && <p className="mt-1 line-clamp-2 text-[13px] italic text-ink-soft">“{l.note}”</p>}
                        </div>
                        <button onClick={() => remove(l.id)} className="h-9 w-9 shrink-0 rounded-full text-outline hover:bg-white hover:text-primary" aria-label={`Remove ${l.name}`}>
                          <Trash2 size={17} className="mx-auto" />
                        </button>
                      </div>
                      <div className="mt-auto flex items-center justify-between pt-3">
                        <div className="flex items-center rounded-full border border-outline-soft bg-white">
                          <button className="flex h-10 w-10 items-center justify-center" onClick={() => setQty(l.id, l.qty - 1)} aria-label="Decrease"><Minus size={15} /></button>
                          <span className="w-6 text-center tabular-nums">{l.qty}</span>
                          <button className="flex h-10 w-10 items-center justify-center" onClick={() => setQty(l.id, l.qty + 1)} aria-label="Increase"><Plus size={15} /></button>
                        </div>
                        <span className="text-[17px] font-semibold whitespace-nowrap">{formatAED(l.unitPrice * l.qty)}</span>
                      </div>
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            <aside className="glass h-fit rounded-[32px] p-7 lg:sticky lg:top-28">
              <h2 className="h-display text-[28px] text-primary">Summary</h2>
              <form className="mt-5 flex gap-2" onSubmit={(e) => { e.preventDefault(); setCodeMsg(code ? "This code isn't valid yet. Codes will work once the shop goes live." : ""); }}>
                <label htmlFor="code" className="sr-only">Promo code</label>
                <input id="code" className="field min-h-12" placeholder="Promo code" value={code} onChange={(e) => setCode(e.target.value)} />
                <button className="btn btn-ghost min-h-12">Apply</button>
              </form>
              {codeMsg && <p className="mt-2 text-[13px] text-secondary">{codeMsg}</p>}
              <dl className="mt-6 space-y-2 text-[15px]">
                <div className="flex justify-between text-ink-soft"><dt>Subtotal</dt><dd>{formatAED(subtotal)}</dd></div>
                <div className="flex justify-between text-ink-soft"><dt>Delivery in Dubai</dt><dd>{delivery === 0 ? "Free" : formatAED(delivery)}</dd></div>
                <div className="flex justify-between border-t border-primary/10 pt-3 text-[19px] font-semibold"><dt>Total</dt><dd>{formatAED(total)}</dd></div>
              </dl>
              <p className="mt-2 text-[12px] text-ink-soft">Includes VAT. Free delivery from {formatAED(shop.freeDeliveryFrom)}.</p>
              <Link href="/checkout" className="btn btn-primary mt-6 h-14 w-full">Checkout</Link>
            </aside>
          </div>
        )}
      </section>
    </>
  );
}
