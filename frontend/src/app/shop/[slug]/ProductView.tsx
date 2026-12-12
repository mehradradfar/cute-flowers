"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Check, ChevronLeft, Gift, PenLine, Truck } from "lucide-react";
import { formatAED, type Product } from "@/lib/data";
import { useCatalog } from "@/lib/catalog-context";
import { useCart } from "@/lib/cart";
import { ProductCard } from "@/components/ProductCard";
import { Reveal } from "@/components/Reveal";

const crops = [
  { label: "Full bouquet", pos: "50% 50%", zoom: 1 },
  { label: "Bloom detail", pos: "50% 38%", zoom: 1.9 },
  { label: "Wrap & ribbon", pos: "50% 78%", zoom: 1.7 },
];

export function ProductView({ p }: { p: Product }) {
  // Real extra photos from the CMS when there are any; otherwise detail crops of the main photo.
  const views = p.gallery?.length
    ? [{ src: p.image, label: "Full bouquet", pos: "50% 50%", zoom: 1 }, ...p.gallery.slice(0, 5).map((g) => ({ src: g.src, label: g.alt || "Detail", pos: "50% 50%", zoom: 1 }))]
    : crops.map((c) => ({ ...c, src: p.image }));
  const { add } = useCart();
  const { addOns, products } = useCatalog();
  const [size, setSize] = useState(p.sizes[Math.min(1, p.sizes.length - 1)].id);
  const [extras, setExtras] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [view, setView] = useState(0);
  const [added, setAdded] = useState(false);

  const s = p.sizes.find((x) => x.id === size)!;
  const total = useMemo(() => s.price + extras.reduce((t, id) => t + (addOns.find((a) => a.id === id)?.price ?? 0), 0), [s, extras, addOns]);
  const related = products.filter((x) => x.slug !== p.slug && x.occasions.some((o) => p.occasions.includes(o))).slice(0, 4);

  const onAdd = () => {
    add({
      slug: p.slug,
      name: p.name,
      image: p.image,
      sizeLabel: `${s.label} · ${s.stems}`,
      unitPrice: total,
      qty: 1,
      addOns: extras.map((id) => addOns.find((a) => a.id === id)!.label),
      note: note || undefined,
      sizeId: s.id,
      addOnIds: extras,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2200);
  };

  return (
    <>
      <section className="container-x pb-14 pt-24 sm:pb-20 sm:pt-32">
        <Link href="/shop" className="inline-flex items-center gap-1 text-[14px] font-medium text-ink-soft hover:text-primary">
          <ChevronLeft size={16} /> Back to the collection
        </Link>
        <div className="mt-4 grid grid-cols-1 gap-7 sm:mt-6 sm:gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, filter: "blur(10px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
              className="relative aspect-[4/5] overflow-hidden rounded-[28px] bg-surface-container sm:rounded-[36px]"
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={view}
                  className="absolute inset-0"
                  initial={{ opacity: 0, scale: 1.05 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Image
                    src={views[view].src}
                    alt={`${p.name}, ${views[view].label.toLowerCase()}`}
                    fill
                    priority
                    sizes="(max-width: 1024px) 92vw, 50vw"
                    className="object-cover"
                    style={{ objectPosition: views[view].pos, transform: `scale(${views[view].zoom})`, transformOrigin: views[view].pos }}
                  />
                </motion.div>
              </AnimatePresence>
              {p.badge && <span className="glass absolute left-4 top-4 rounded-full px-3.5 py-1.5 text-[12px] font-semibold text-primary">{p.badge}</span>}
            </motion.div>
            <div className={`mt-2.5 grid gap-2 sm:mt-3 sm:gap-3 ${views.length > 3 ? "grid-cols-4" : "grid-cols-3"}`}>
              {views.map((v, i) => (
                <button
                  key={v.label}
                  onClick={() => setView(i)}
                  className={`relative aspect-square overflow-hidden rounded-2xl bg-surface-container ring-2 transition-all ${i === view ? "ring-primary" : "ring-transparent opacity-70 hover:opacity-100"}`}
                  aria-label={v.label}
                  aria-pressed={i === view}
                >
                  <Image src={v.src} alt="" fill sizes="160px" className="object-cover" style={{ objectPosition: v.pos, transform: `scale(${v.zoom})`, transformOrigin: v.pos }} />
                </button>
              ))}
            </div>
          </div>

          <div>
            <Reveal><p className="eyebrow">{p.type === "Box" ? "Gift box" : p.type}</p></Reveal>
            <Reveal delay={0.05}><h1 className="h-display mt-2 text-[clamp(42px,5.5vw,76px)] leading-[1] text-primary">{p.name}</h1></Reveal>
            <Reveal delay={0.1}><p className="mt-2 text-[16px] text-ink-soft sm:text-[18px]">{p.tagline}</p></Reveal>
            <Reveal delay={0.15}><p className="mt-4 text-[26px] font-semibold sm:mt-6 sm:text-[28px] text-ink tabular-nums">{formatAED(total)}</p></Reveal>
            <Reveal delay={0.2}><p className="mt-4 max-w-xl text-[15px] leading-relaxed sm:mt-5 sm:text-[16px] text-ink-soft">{p.description}</p></Reveal>

            <div className="mt-7 sm:mt-9">
              <p className="label">Size</p>
              <div className="relative grid rounded-[20px] bg-surface-container p-1.5" style={{ gridTemplateColumns: `repeat(${p.sizes.length}, minmax(0,1fr))` }} role="radiogroup" aria-label="Size">
                {p.sizes.map((x) => (
                  <button key={x.id} role="radio" aria-checked={x.id === size} onClick={() => setSize(x.id)} className="relative z-10 rounded-[15px] px-2 py-3 text-center">
                    {x.id === size && <motion.span layoutId="size-pill" className="absolute inset-0 -z-10 rounded-[15px] bg-white shadow-[0_6px_20px_-8px_rgba(56,0,2,0.35)]" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
                    <span className="block text-[15px] font-semibold">{x.label}</span>
                    <span className="block text-[12px] text-ink-soft">{x.stems}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8">
              <p className="label">Make it extra special</p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {addOns.map((a) => {
                  const on = extras.includes(a.id);
                  return (
                    <button
                      key={a.id}
                      onClick={() => setExtras((e) => (on ? e.filter((x) => x !== a.id) : [...e, a.id]))}
                      aria-pressed={on}
                      className={`flex items-center justify-between rounded-2xl border px-4 py-3.5 text-left transition-all ${on ? "border-primary bg-primary-container" : "border-outline-soft bg-white hover:border-brand-30"}`}
                    >
                      <span className="text-[15px] font-medium">{a.label}</span>
                      <span className="flex items-center gap-2 text-[14px] text-ink-soft">
                        +{a.price}
                        <span className={`flex h-5 w-5 items-center justify-center rounded-md border ${on ? "border-primary bg-primary text-white" : "border-outline"}`}>{on && <Check size={13} />}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-8">
              <label className="label" htmlFor="note">Card message (free)</label>
              <textarea id="note" className="field" maxLength={240} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Write a few words, we'll hand-write it on our card." />
              <p className="mt-1 text-right text-[12px] text-ink-soft tabular-nums">{note.length}/240</p>
            </div>

            <div className="glass sticky bottom-3 z-20 mt-6 flex items-center gap-3 rounded-[26px] p-2 lg:static lg:bg-transparent lg:p-0 lg:shadow-none lg:backdrop-blur-none lg:[border:none]">
              <button onClick={onAdd} className="btn btn-primary h-14 flex-1 text-[16px]">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span key={added ? "a" : "b"} initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }} className="flex items-center gap-2">
                    {added ? (<><Check size={18} /> Added to bag</>) : (<>Add to bag · {formatAED(total)}</>)}
                  </motion.span>
                </AnimatePresence>
              </button>
            </div>

            <ul className="mt-6 grid grid-cols-3 gap-2 sm:mt-8 sm:gap-3">
              {[
                { icon: Truck, t: "Same-day delivery", d: "Order by 6pm, Dubai" },
                { icon: PenLine, t: "Hand-written card", d: "Included, free" },
                { icon: Gift, t: "Signature wrap", d: "Burgundy paper & ribbon" },
              ].map(({ icon: I, t, d }) => (
                <li key={t} className="rounded-2xl bg-surface-low p-3 sm:p-4">
                  <I size={20} strokeWidth={1.5} className="text-primary" />
                  <p className="mt-2 text-[12.5px] font-semibold leading-snug sm:text-[14px]">{t}</p>
                  <p className="mt-0.5 text-[11.5px] leading-snug text-ink-soft sm:text-[13px]">{d}</p>
                </li>
              ))}
            </ul>

            <div className="mt-8 divide-y divide-primary/10 border-y border-primary/10">
              {[
                ["Flowers in this design", p.flowers.join(", ") + ". Exact stems may vary with the season; we always keep the look and palette."],
                ["Caring for your flowers", "Keep them away from direct sun and AC vents. For vases, trim the stems and change the water every two days. For boxes, add a little water to the foam every two days."],
                ["Delivery", "Same-day delivery across the UAE: order by 6pm for Dubai and Sharjah, or 2pm for the other emirates. Choose a 2-hour slot at checkout. Free delivery in Dubai on orders over AED 300."],
              ].map(([q, a]) => (
                <details key={q} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between text-[15px] font-semibold">
                    {q}
                    <span className="text-[20px] font-light text-primary transition-transform duration-300 group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="container-x pb-16 sm:pb-28">
          <h2 className="h-display text-[clamp(34px,4vw,56px)] text-primary">You may also love</h2>
          <div className="mt-7 grid grid-cols-2 gap-x-3 gap-y-8 sm:mt-10 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-4">
            {related.map((r, i) => (
              <Reveal key={r.slug} delay={i * 0.06}><ProductCard p={r} /></Reveal>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
