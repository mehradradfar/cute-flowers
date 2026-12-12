"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, SlidersHorizontal } from "lucide-react";
import { useCatalog } from "@/lib/catalog-context";
import { ProductCard } from "@/components/ProductCard";

const types = ["Bouquet", "Box", "Basket", "Vase"] as const;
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
  const priceCap = useMemo(() => Math.ceil(Math.max(0, ...products.map((p) => p.price)) / 50) * 50, [products]);
  const [maxPrice, setMaxPrice] = useState(Infinity);
  const shownMax = Math.min(maxPrice, priceCap);
  const [sort, setSort] = useState("featured");
  const [panel, setPanel] = useState(false);
  const rail = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ left: false, right: false });
  const onRail = useCallback(() => {
    const el = rail.current;
    if (!el) return;
    setEdges({ left: el.scrollLeft > 4, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
  }, []);
  const slide = (dir: number) => rail.current?.scrollBy({ left: dir * rail.current.clientWidth * 0.7, behavior: "smooth" });
  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const ro = new ResizeObserver(onRail);
    ro.observe(el);
    return () => ro.disconnect();
  }, [onRail]);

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
    setMaxPrice(Infinity);
  };

  return (
    <section className="container-x pb-16 sm:pb-28">
      <div className="glass sticky top-[84px] z-30 -mx-2 flex items-center gap-2 rounded-full p-2 sm:top-[92px]">
        <div className="relative min-w-0 flex-1">
          <div ref={rail} onScroll={onRail} className="flex snap-x gap-2 overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <button className="chip shrink-0 snap-start" aria-pressed={!occasion} onClick={() => setOccasion(null)}>All</button>
            {occasions.map((o) => (
              <button key={o.id} className="chip shrink-0 snap-start" aria-pressed={occasion === o.id} onClick={() => setOccasion(occasion === o.id ? null : o.id)}>
                {o.label}
              </button>
            ))}
          </div>
          {edges.left && (
            <button onClick={() => slide(-1)} aria-label="Previous categories" className="absolute inset-y-0 left-0 flex w-14 items-center justify-start bg-gradient-to-r from-[#fffcfb] via-[#fffcfb]/90 to-transparent pl-1 text-primary">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-primary/10"><ChevronLeft size={16} /></span>
            </button>
          )}
          {edges.right && (
            <button onClick={() => slide(1)} aria-label="More categories" className="absolute inset-y-0 right-0 flex w-14 items-center justify-end bg-gradient-to-l from-[#fffcfb] via-[#fffcfb]/90 to-transparent pr-1 text-primary">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-primary/10"><ChevronRight size={16} /></span>
            </button>
          )}
        </div>
        <span className="h-7 w-px shrink-0 bg-primary/10" aria-hidden />
        <button className="chip shrink-0 px-3 sm:px-4" onClick={() => setPanel((v) => !v)} aria-expanded={panel} aria-label="Filters">
          <SlidersHorizontal size={15} /> <span className="hidden sm:inline">Filters</span>
        </button>
        <label className="sr-only" htmlFor="sort">Sort</label>
        <select id="sort" value={sort} onChange={(e) => setSort(e.target.value)} className="chip hidden shrink-0 cursor-pointer sm:block">
          {sorts.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
      </div>

      <AnimatePresence>
        {panel && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="mt-4 grid grid-cols-1 gap-8 rounded-[28px] bg-surface-low p-6 md:grid-cols-3">
              <div className="sm:hidden">
                <label className="label" htmlFor="sort-m">Sort by</label>
                <select id="sort-m" value={sort} onChange={(e) => setSort(e.target.value)} className="field">
                  {sorts.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                </select>
              </div>
              <div>
                <p className="label">Type</p>
                <div className="flex flex-wrap gap-2">
                  {types.map((t) => (
                    <button key={t} className="chip" aria-pressed={type === t} onClick={() => setType(type === t ? null : t)}>{t === "Box" ? "Boxes" : t + "s"}</button>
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
                <label className="label" htmlFor="price">Up to AED {shownMax.toLocaleString("en-AE")}</label>
                <input id="price" type="range" min={300} max={priceCap} step={50} value={shownMax} onChange={(e) => setMaxPrice(+e.target.value)} className="w-full accent-[#380002]" />
                <button onClick={reset} className="mt-4 text-[14px] font-semibold text-primary underline underline-offset-4">Clear all filters</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <p className="mt-6 text-[13px] text-ink-soft sm:mt-8 sm:text-[14px]">{list.length} {list.length === 1 ? "design" : "designs"}</p>
      <motion.div layout className="mt-5 grid grid-cols-2 gap-x-3 gap-y-8 sm:mt-6 sm:gap-x-6 sm:gap-y-14 lg:grid-cols-3 xl:grid-cols-4">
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
