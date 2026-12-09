"use client";

import { useCatalog } from "@/lib/catalog-context";
import { ProductCard } from "../ProductCard";
import { Reveal } from "../Reveal";

export function Bestsellers() {
  const { products } = useCatalog();
  return (
    <section className="container-x pb-[clamp(80px,10vw,150px)]">
      <Reveal><p className="eyebrow">Loved this week</p></Reveal>
      <Reveal delay={0.1}><h2 className="h-display mt-3 text-[clamp(40px,6vw,84px)] text-primary">Ready to send today</h2></Reveal>
      <div className="mt-12 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
        {products.slice(0, 4).map((p, i) => (
          <Reveal key={p.slug} delay={i * 0.08}>
            <ProductCard p={p} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
