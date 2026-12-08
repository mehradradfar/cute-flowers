"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { SlidersHorizontal } from "lucide-react";
import { useCatalog } from "@/lib/catalog-context";
import { ProductCard } from "@/components/ProductCard";

const types = ["Bouquet", "Box", "Vase", "Plant"] as const;
const sorts = [
  { id: "featured", label: "Featured" },
  { id: "low", label: "Price: low to high" },
  { id: "high", label: "Price: high to low" },
];

export function ShopGrid() {
  const { products, occasions, palettes } = useCatalog();
  const params = useSearchParams();
  const [occasion, setOccasion] = useState<string | null>(params.get("occasion"));
  const [type, setType] = useState<string | null>(params.get("type"));
  const [palette, setPalette] = useState<string | null>(null);
  const [maxPrice, setMaxPrice] = useState(600);
  const [sort, setSort] = useState("featured");
  const [panel, setPanel] = useState(false);

  const list = useMemo(() => {
    let l = products.filter(
      (p) =>
        (!occasion || p.occasions.includes(occasion)) &&
        (!type || p.type === type) &&
        (!palette || p.palette === palette) &&
        p.price <= maxPrice,
    );
    if (sort === "low") l = [...l].sort((a, b) => a.price - b.price);
    if (sort === "high") l = [...l].sort((a, b) => b.price - a.price);
    return l;
  }, [products, occasion, type, palette, maxPrice, sort]);

  const reset = () => {
    setOccasion(null);
    setType(null);
    setPalette(null);
    setMaxPrice(600);
  };

  return (
    <section className="container-x pb-28">
      <div className="glass sticky top-[84px] z-30 -mx-2 flex flex-wrap items-center gap-2 rounded-[28px] p-2 sm:top-[92px]">
        <div className="flex min-w-0 basis-full gap-2 overflow-x-auto [scrollbar-width:none] sm:basis-auto sm:flex-1">
          <button className="chip shrink-0" aria-pressed={!occasion} onClick={() => setOccasion(null)}>All</button>
          {occasions.map((o) => (
            <button key={o.id} className="chip shrink-0" aria-pressed={occasion === o.id} onClick={() => setOccasion(occasion === o.id ? null : o.id)}>
              {o.label}
            </button>
          ))}
        </div>
        <button className="chip shrink-0" onClick={() => setPanel((v) => !v)} aria-expanded={panel}>
          <SlidersHorizontal size={15} /> Filters
        </button>
        <label className="sr-only" htmlFor="sort">Sort</label>
        <select id="sort" value={sort} onChange={(e) => setSort(e.target.value)} className="chip shrink-0 cursor-pointer pr-8">
          {sorts.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
      </div>

      <AnimatePresence>
        {panel && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="mt-4 grid gap-8 rounded-[28px] bg-surface-low p-6 md:grid-cols-3">
              <div>
                <p className="label">Type</p>
                <div className="flex flex-wrap gap-2">
                  {types.map((t) => (
                    <button key={t} className="chip" aria-pressed={type === t} onClick={() => setType(type === t ? null : t)}>{t === "Box" ? "Hatbox" : t}</button>
                  ))}
                </div>
              </div>
              <div>
                <p className="label">Colour palette</p>
                <div className="flex flex-wrap gap-2">
                  {palettes.map((p) => (
                    <button key={p.id} className="chip" aria-pressed={palette === p.id} onClick={() => setPalette(palette === p.id ? null : p.id)}>
                      <span className="flex -space-x-1">{p.colors.map((c) => <span key={c} className="h-4 w-4 rounded-full ring-2 ring-white" style={{ background: c }} />)}</span>
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="label" htmlFor="price">Up to AED {maxPrice}</label>
                <input id="price" type="range" min={200} max={600} step={20} value={maxPrice} onChange={(e) => setMaxPrice(+e.target.value)} className="w-full accent-[#380002]" />
                <button onClick={reset} className="mt-4 text-[14px] font-semibold text-primary underline underline-offset-4">Clear all filters</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <p className="mt-8 text-[14px] text-ink-soft">{list.length} {list.length === 1 ? "design" : "designs"}</p>
      <motion.div layout className="mt-6 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {list.map((p, i) => (
            <motion.div
              key={p.slug}
              layout
              initial={{ opacity: 0, y: 30, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.8, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
            >
              <ProductCard p={p} priority={i < 4} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
      {list.length === 0 && (
        <div className="py-24 text-center">
          <p className="h-display text-[32px] text-primary">Nothing matches just yet</p>
          <p className="mt-2 text-ink-soft">Try fewer filters, or design your own bouquet.</p>
          <button onClick={reset} className="btn btn-primary mt-6">Clear filters</button>
        </div>
      )}
    </section>
  );
}
