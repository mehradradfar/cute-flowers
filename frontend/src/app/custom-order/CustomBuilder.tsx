"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Sparkles, Wand2 } from "lucide-react";
import { formatAED } from "@/lib/data";
import { useCatalog } from "@/lib/catalog-context";
import { useCart } from "@/lib/cart";


function Step({ n, title, children, muted = false }: { n: number; title: string; children: React.ReactNode; muted?: boolean }) {
  return (
    <motion.div animate={{ opacity: muted ? 0.4 : 1 }} className={`rounded-[32px] bg-surface-low p-6 sm:p-8 ${muted ? "pointer-events-none" : ""}`}>
      <div className="flex items-center gap-3">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-[13px] font-semibold text-white">{n}</span>
        <h2 className="h-display text-[26px] text-primary">{title}</h2>
      </div>
      <div className="mt-6">{children}</div>
    </motion.div>
  );
}

export function CustomBuilder() {
  const { add } = useCart();
  const { budgets, flowerTypes, occasions, palettes } = useCatalog();
  const [budget, setBudget] = useState(budgets[Math.min(1, budgets.length - 1)]?.id ?? "");
  const [florist, setFlorist] = useState(false);
  const [palette, setPalette] = useState<string | null>("blush");
  const [flowers, setFlowers] = useState<string[]>(["Peonies", "Roses"]);
  const [occasion, setOccasion] = useState("birthday");
  const [notes, setNotes] = useState("");
  const [added, setAdded] = useState(false);

  const b = budgets.find((x) => x.id === budget) ?? budgets[0];
  const pal = palettes.find((p) => p.id === palette);
  const colors = florist || !pal ? ["#f2b8be", "#e6d3be", "#7a3b42"] : pal.colors;

  const submit = () => {
    add({
      slug: "custom-bouquet",
      name: "Custom bouquet",
      image: "/images/flatlay.jpg",
      sizeLabel: `${b.label} · ${florist ? "Florist's choice" : `${pal?.label ?? "Any palette"} · ${flowers.join(", ") || "Any flowers"}`}`,
      unitPrice: b.min,
      qty: 1,
      addOns: [],
      note: notes || undefined,
      custom: true,
      customSpec: { budget: b.id, florist, palette, flowers, occasion, notes },
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2400);
  };

  return (
    <section className="container-x pb-28">
      <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        <div className="flex flex-col gap-5">
          <Step n={1} title="Your budget">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {budgets.map((x) => (
                <button key={x.id} onClick={() => setBudget(x.id)} aria-pressed={budget === x.id} className="chip h-14 justify-center text-[15px]">{x.label}</button>
              ))}
            </div>
          </Step>

          <button
            onClick={() => setFlorist((v) => !v)}
            aria-pressed={florist}
            className={`flex items-center gap-4 rounded-[28px] border p-5 text-left transition-all sm:p-6 ${florist ? "border-primary bg-primary text-white" : "border-outline-soft bg-white hover:border-brand-30"}`}
          >
            <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${florist ? "bg-white/15" : "bg-primary-container text-primary"}`}><Wand2 size={22} strokeWidth={1.6} /></span>
            <span className="flex-1">
              <span className="block text-[17px] font-semibold">Leave it to the florist</span>
              <span className={`block text-[14px] ${florist ? "text-white/75" : "text-ink-soft"}`}>Skip the choices. We&apos;ll pick the freshest stems of the day within your budget.</span>
            </span>
            <span className={`flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors ${florist ? "bg-white" : "bg-surface-highest"}`}>
              <motion.span layout className={`h-5 w-5 rounded-full ${florist ? "ml-auto bg-primary" : "bg-white shadow"}`} />
            </span>
          </button>

          <Step n={2} title="Colour palette" muted={florist}>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {palettes.map((p) => (
                <button key={p.id} onClick={() => setPalette(p.id)} aria-pressed={palette === p.id} className={`rounded-[22px] border p-3 text-left transition-all ${palette === p.id ? "border-primary bg-white shadow-[0_12px_30px_-16px_rgba(56,0,2,0.5)]" : "border-transparent bg-white/60 hover:bg-white"}`}>
                  <div className="flex h-14 overflow-hidden rounded-2xl">{p.colors.map((c) => <span key={c} className="flex-1" style={{ background: c }} />)}</div>
                  <span className="mt-2.5 flex items-center justify-between text-[14px] font-semibold">{p.label}{palette === p.id && <Check size={16} className="text-primary" />}</span>
                </button>
              ))}
            </div>
          </Step>

          <Step n={3} title="Flowers you love" muted={florist}>
            <div className="flex flex-wrap gap-2">
              {flowerTypes.map((f) => {
                const on = flowers.includes(f);
                return (
                  <button key={f} className="chip" aria-pressed={on} onClick={() => setFlowers((l) => (on ? l.filter((x) => x !== f) : [...l, f]))}>
                    {on && <Check size={14} />} {f}
                  </button>
                );
              })}
            </div>
          </Step>

          <Step n={florist ? 2 : 4} title="The details">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="oc">Occasion</label>
                <select id="oc" className="field" value={occasion} onChange={(e) => setOccasion(e.target.value)}>
                  {occasions.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
                  <option value="just-because">Just because</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="nt">Anything we should know?</label>
                <textarea id="nt" className="field" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Their favourite flower, a scent to avoid, a mood you have in mind…" />
              </div>
            </div>
          </Step>
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="relative overflow-hidden rounded-[36px] bg-primary p-7 text-white">
            <div className="absolute inset-0">
              {colors.map((c, i) => (
                <motion.span
                  key={c + i}
                  className="absolute h-56 w-56 rounded-full blur-3xl"
                  initial={false}
                  animate={{ background: c, x: [0, 30, -20, 0][i % 4], y: [0, -20, 25, 0][i % 4] }}
                  transition={{ background: { duration: 0.8 }, default: { duration: 8, repeat: Infinity, repeatType: "mirror" } }}
                  style={{ left: `${[-10, 45, 15][i]}%`, top: `${[-10, 20, 55][i]}%`, opacity: 0.75 }}
                />
              ))}
            </div>
            <div className="glass-dark relative rounded-[28px] p-6">
              <p className="flex items-center gap-2 text-[13px] font-semibold text-white/80"><Sparkles size={14} /> Your bouquet</p>
              <AnimatePresence mode="wait">
                <motion.p key={florist ? "f" : pal?.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="h-display mt-3 text-[34px] leading-tight">
                  {florist ? "Florist's choice" : `${pal?.label ?? "Your"} bouquet`}
                </motion.p>
              </AnimatePresence>
              <dl className="mt-5 space-y-2.5 text-[14px]">
                <div className="flex justify-between gap-4"><dt className="text-white/65">Budget</dt><dd className="text-right font-medium">{b.label}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-white/65">Flowers</dt><dd className="text-right font-medium">{florist ? "Freshest of the day" : flowers.join(", ") || "Any"}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-white/65">Occasion</dt><dd className="text-right font-medium">{occasions.find((o) => o.id === occasion)?.label ?? "Just because"}</dd></div>
              </dl>
              <button onClick={submit} className="btn mt-7 h-14 w-full bg-white text-primary">
                {added ? (<><Check size={18} /> Added to bag</>) : <>Add to bag · from {formatAED(b.min)}</>}
              </button>
              <p className="mt-3 text-center text-[12px] text-white/60">Our florist will WhatsApp you a photo before delivery.</p>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
