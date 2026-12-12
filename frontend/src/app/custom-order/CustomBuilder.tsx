"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Flower2, Palette, Sparkles, Wand2 } from "lucide-react";
import { formatAED } from "@/lib/data";
import { useCatalog } from "@/lib/catalog-context";
import { useCart } from "@/lib/cart";


type Mode = "florist" | "palette" | "flowers";
const modes: { id: Mode; icon: typeof Wand2; title: string; text: string }[] = [
  { id: "florist", icon: Wand2, title: "Florist's choice", text: "We pick the freshest stems of the day within your budget." },
  { id: "palette", icon: Palette, title: "By colour palette", text: "Choose the colours, we choose the flowers." },
  { id: "flowers", icon: Flower2, title: "By flower type", text: "Choose the flowers, we choose the colours." },
];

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
  const [mode, setMode] = useState<Mode>("florist");
  const [palette, setPalette] = useState<string | null>("blush");
  const [flowers, setFlowers] = useState<string[]>(["Peonies", "Roses"]);
  const [occasion, setOccasion] = useState("birthday");
  const [notes, setNotes] = useState("");
  const [added, setAdded] = useState(false);

  const b = budgets.find((x) => x.id === budget) ?? budgets[0];
  const florist = mode === "florist";
  const pal = mode === "palette" ? palettes.find((p) => p.id === palette) : undefined;
  const colors = pal ? pal.colors : ["#f2b8be", "#e6d3be", "#7a3b42"];
  const choice = florist ? "Florist's choice" : mode === "palette" ? `${pal?.label ?? "Any"} palette` : flowers.join(", ") || "Any flowers";
  const canAdd = mode !== "flowers" || flowers.length > 0;

  const submit = () => {
    add({
      slug: "custom-bouquet",
      name: "Custom bouquet",
      image: "/images/flatlay.jpg",
      sizeLabel: `${b.label} · ${choice}`,
      unitPrice: b.min,
      qty: 1,
      addOns: [],
      note: notes || undefined,
      custom: true,
      customSpec: { budget: b.id, mode, florist, palette: mode === "palette" ? palette : null, flowers: mode === "flowers" ? flowers : [], occasion, notes },
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2400);
  };

  return (
    <section className="container-x pb-28">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.5fr_1fr]">
        <div className="flex flex-col gap-5">
          <Step n={1} title="Your budget">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {budgets.map((x) => (
                <button key={x.id} onClick={() => setBudget(x.id)} aria-pressed={budget === x.id} className="chip h-12 justify-center whitespace-nowrap px-2 text-[13.5px] sm:h-14 sm:text-[15px]">{x.label}</button>
              ))}
            </div>
          </Step>

          <Step n={2} title="How should we choose?">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3" role="radiogroup" aria-label="How should we choose">
              {modes.map(({ id, icon: I, title, text }) => {
                const on = mode === id;
                return (
                  <button
                    key={id}
                    role="radio"
                    aria-checked={on}
                    onClick={() => setMode(id)}
                    className={`relative flex flex-col items-start gap-3 rounded-[24px] border p-5 text-left transition-all ${on ? "border-primary bg-primary text-white shadow-[0_18px_40px_-20px_rgba(56,0,2,0.7)]" : "border-outline-soft bg-white hover:border-brand-30"}`}
                  >
                    <span className={`flex h-11 w-11 items-center justify-center rounded-full ${on ? "bg-white/15" : "bg-primary-container text-primary"}`}><I size={20} strokeWidth={1.6} /></span>
                    <span>
                      <span className="block text-[16px] font-semibold">{title}</span>
                      <span className={`mt-1 block text-[13px] leading-snug ${on ? "text-white/75" : "text-ink-soft"}`}>{text}</span>
                    </span>
                    {on && <Check size={18} className="absolute right-4 top-4" />}
                  </button>
                );
              })}
            </div>
          </Step>

          <AnimatePresence mode="wait" initial={false}>
            {mode === "palette" && (
              <motion.div key="palette" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.35 }}>
                <Step n={3} title="Pick a colour palette">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {palettes.map((p) => (
                      <button key={p.id} onClick={() => setPalette(p.id)} aria-pressed={palette === p.id} className={`rounded-[22px] border p-3 text-left transition-all ${palette === p.id ? "border-primary bg-white shadow-[0_12px_30px_-16px_rgba(56,0,2,0.5)]" : "border-transparent bg-white/60 hover:bg-white"}`}>
                        <div className="flex h-14 overflow-hidden rounded-2xl">{p.colors.map((c) => <span key={c} className="flex-1" style={{ background: c }} />)}</div>
                        <span className="mt-2.5 flex items-center justify-between text-[14px] font-semibold">{p.label}{palette === p.id && <Check size={16} className="text-primary" />}</span>
                      </button>
                    ))}
                  </div>
                  <p className="mt-4 text-[13px] text-ink-soft">Our florist chooses the flowers to match this palette.</p>
                </Step>
              </motion.div>
            )}
            {mode === "flowers" && (
              <motion.div key="flowers" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.35 }}>
                <Step n={3} title="Pick the flowers">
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
                  <p className="mt-4 text-[13px] text-ink-soft">Our florist chooses the colours that suit these flowers best.</p>
                </Step>
              </motion.div>
            )}
          </AnimatePresence>

          <Step n={mode === "florist" ? 3 : 4} title="The details">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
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
                <motion.p key={choice} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="h-display mt-3 text-[34px] leading-tight">
                  {florist ? "Florist's choice" : mode === "palette" ? `${pal?.label ?? "Your"} bouquet` : "Your flowers"}
                </motion.p>
              </AnimatePresence>
              <dl className="mt-5 space-y-2.5 text-[14px]">
                <div className="flex justify-between gap-4"><dt className="text-white/65">Budget</dt><dd className="text-right font-medium">{b.label}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-white/65">{mode === "palette" ? "Palette" : "Flowers"}</dt><dd className="text-right font-medium">{florist ? "Freshest of the day" : mode === "palette" ? pal?.label : flowers.join(", ") || "Pick at least one"}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-white/65">Occasion</dt><dd className="text-right font-medium">{occasions.find((o) => o.id === occasion)?.label ?? "Just because"}</dd></div>
              </dl>
              <button onClick={submit} disabled={!canAdd} className="btn mt-7 h-14 w-full bg-white text-primary disabled:opacity-60">
                {added ? (<><Check size={18} /> Added to bag</>) : <>Add to bag · from {formatAED(b.min)}</>}
              </button>
              <p className="mt-3 text-center text-[12px] text-white/60">Our florist will WhatsApp you a photo before delivery.</p>
            </div>
          </div>
        </aside>
      </div>
      <div className="glass-strong fixed inset-x-3 bottom-[max(12px,env(safe-area-inset-bottom))] z-40 flex items-center gap-3 rounded-[26px] p-2 pl-5 md:hidden">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[12px] text-ink-soft">{florist ? "Florist's choice" : mode === "palette" ? `${pal?.label ?? "Your"} palette` : flowers.join(", ") || "Pick your flowers"}</p>
          <p className="text-[15px] font-semibold text-primary tabular-nums">from {formatAED(b.min)}</p>
        </div>
        <button onClick={submit} disabled={!canAdd} className="btn btn-primary h-12 px-6 disabled:opacity-60">
          {added ? (<><Check size={17} /> Added</>) : "Add to bag"}
        </button>
      </div>
    </section>
  );
}
