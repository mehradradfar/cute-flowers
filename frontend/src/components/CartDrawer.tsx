"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "@/lib/cart";
import { formatAED } from "@/lib/data";
import { useCatalog } from "@/lib/catalog-context";
import { lockScroll } from "./SmoothScroll";

export function CartDrawer() {
  const { shop } = useCatalog();
  const { open, setOpen, lines, setQty, remove, subtotal, delivery, total } = useCart();

  useEffect(() => {
    lockScroll(open);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  const toFree = shop.freeDeliveryFrom - subtotal;

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[70]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-primary/25 backdrop-blur-[3px]" onClick={() => setOpen(false)} />
          <motion.aside
            role="dialog"
            aria-label="Your bag"
            initial={{ x: "105%" }}
            animate={{ x: 0 }}
            exit={{ x: "105%" }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="glass-strong absolute bottom-3 right-3 top-3 flex w-[min(440px,calc(100vw-24px))] flex-col rounded-[32px]"
            data-lenis-prevent
          >
            <div className="flex items-center justify-between px-6 pt-6">
              <h2 className="h-display text-[30px] text-primary">Your bag</h2>
              <button onClick={() => setOpen(false)} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-primary/5" aria-label="Close bag">
                <X size={22} strokeWidth={1.6} />
              </button>
            </div>

            {lines.length > 0 && (
              <div className="mx-6 mt-4 rounded-2xl bg-white/70 p-3 text-[13px] text-ink-soft">
                {toFree > 0 ? (
                  <>
                    Add <b className="text-primary">{formatAED(toFree)}</b> more for free delivery in Dubai.
                  </>
                ) : (
                  <>You get free same-day delivery in Dubai.</>
                )}
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-primary/10">
                  <motion.div
                    className="h-full rounded-full bg-primary"
                    initial={false}
                    animate={{ width: `${Math.min(100, (subtotal / shop.freeDeliveryFrom) * 100)}%` }}
                  />
                </div>
              </div>
            )}

            <div className="mt-4 flex-1 overflow-y-auto px-6">
              {lines.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="glass flex h-20 w-20 items-center justify-center rounded-full text-primary">
                    <ShoppingBag size={30} strokeWidth={1.4} />
                  </div>
                  <p className="mt-5 text-[17px] font-medium">Your bag is empty</p>
                  <p className="mt-1 text-[14px] text-ink-soft">Fresh bouquets are waiting for you.</p>
                  <Link href="/shop" onClick={() => setOpen(false)} className="btn btn-primary mt-6">
                    Browse the collection
                  </Link>
                </div>
              ) : (
                <ul className="flex flex-col gap-3 pb-4">
                  <AnimatePresence initial={false}>
                    {lines.map((l) => (
                      <motion.li
                        key={l.id}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 40 }}
                        className="flex gap-3 rounded-[22px] bg-white/80 p-2.5"
                      >
                        <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-2xl bg-surface-container">
                          <Image src={l.image} alt="" fill sizes="80px" className="object-cover" />
                        </div>
                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="truncate text-[15px] font-semibold">{l.name}</p>
                              <p className="text-[12.5px] text-ink-soft">{l.sizeLabel}</p>
                              {l.addOns.length > 0 && <p className="truncate text-[12px] text-ink-soft">+ {l.addOns.join(", ")}</p>}
                            </div>
                            <button onClick={() => remove(l.id)} className="p-1 text-outline hover:text-primary" aria-label={`Remove ${l.name}`}>
                              <Trash2 size={16} strokeWidth={1.6} />
                            </button>
                          </div>
                          <div className="mt-auto flex items-center justify-between">
                            <div className="flex items-center rounded-full border border-outline-soft bg-white">
                              <button className="flex h-8 w-8 items-center justify-center" onClick={() => setQty(l.id, l.qty - 1)} aria-label="Decrease quantity">
                                <Minus size={14} />
                              </button>
                              <span className="w-6 text-center text-[14px] tabular-nums">{l.qty}</span>
                              <button className="flex h-8 w-8 items-center justify-center" onClick={() => setQty(l.id, l.qty + 1)} aria-label="Increase quantity">
                                <Plus size={14} />
                              </button>
                            </div>
                            <span className="text-[15px] font-semibold whitespace-nowrap">{formatAED(l.unitPrice * l.qty)}</span>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {lines.length > 0 && (
              <div className="border-t border-primary/10 px-6 pb-6 pt-4">
                <dl className="space-y-1.5 text-[14px]">
                  <div className="flex justify-between text-ink-soft"><dt>Subtotal</dt><dd className="whitespace-nowrap">{formatAED(subtotal)}</dd></div>
                  <div className="flex justify-between text-ink-soft"><dt>Delivery</dt><dd className="whitespace-nowrap">{delivery === 0 ? "Free" : formatAED(delivery)}</dd></div>
                  <div className="flex justify-between pt-1 text-[17px] font-semibold"><dt>Total</dt><dd className="whitespace-nowrap">{formatAED(total)}</dd></div>
                </dl>
                <Link href="/checkout" onClick={() => setOpen(false)} className="btn btn-primary mt-4 w-full">Checkout</Link>
                <Link href="/cart" onClick={() => setOpen(false)} className="btn btn-ghost mt-2 w-full">View bag</Link>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
