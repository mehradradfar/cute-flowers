"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { Check, Flower2, PackageCheck, Truck, Home } from "lucide-react";

const stages = [
  { icon: Check, t: "Order confirmed", d: "We've received your order." },
  { icon: Flower2, t: "Being arranged", d: "Our florist is hand-tying your bouquet." },
  { icon: PackageCheck, t: "Ready", d: "Wrapped, carded and quality-checked." },
  { icon: Truck, t: "Out for delivery", d: "On the way in your chosen slot." },
  { icon: Home, t: "Delivered", d: "Enjoy your flowers." },
];

export function Tracker() {
  const params = useSearchParams();
  const [id, setId] = useState(params.get("id") ?? "");
  const [shown, setShown] = useState<string | null>(params.get("id"));
  const current = 1;

  return (
    <section className="container-x pb-28">
      <form onSubmit={(e) => { e.preventDefault(); setShown(id.trim() || null); }} className="glass flex max-w-xl gap-2 rounded-full p-2">
        <label htmlFor="oid" className="sr-only">Order number</label>
        <input id="oid" value={id} onChange={(e) => setId(e.target.value)} placeholder="e.g. CF-482913" className="min-w-0 flex-1 bg-transparent px-4 text-[16px] focus:outline-none" />
        <button className="btn btn-primary">Track</button>
      </form>
      {shown && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-10 rounded-[32px] bg-surface-low p-6 sm:p-10">
          <p className="text-[14px] text-ink-soft">Order <b className="text-primary">{shown}</b> · sample progress for this preview</p>
          <ol className="relative mt-8 grid gap-6 md:grid-cols-5">
            {stages.map(({ icon: I, t, d }, i) => (
              <motion.li key={t} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.12 }} className="flex gap-4 md:flex-col">
                <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${i <= current ? "bg-primary text-white" : "bg-white text-outline"} ${i === current ? "ring-4 ring-primary/15" : ""}`}><I size={20} strokeWidth={1.6} /></span>
                <span><span className={`block text-[16px] font-semibold ${i <= current ? "text-primary" : "text-outline"}`}>{t}</span><span className="block text-[14px] text-ink-soft">{d}</span></span>
              </motion.li>
            ))}
          </ol>
        </motion.div>
      )}
    </section>
  );
}
