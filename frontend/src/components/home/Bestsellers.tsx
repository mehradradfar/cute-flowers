"use client";

import { useCatalog } from "@/lib/catalog-context";
import { ProductCard } from "../ProductCard";
import { Reveal } from "../Reveal";

export function Bestsellers() {
  const { products } = useCatalog();
  return (
    <section className="container-x pb-[clamp(64px,10vw,150px)]">
      <Reveal><p className="eyebrow">Loved this week</p></Reveal>
      <Reveal delay={0.1}><h2 className="h-display mt-3 text-[clamp(40px,6vw,84px)] leading-[1.02] text-primary">Ready to send today</h2></Reveal>
      <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 sm:mt-12 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-4">
        {products.slice(0, 4).map((p, i) => (
          <Reveal key={p.slug} delay={i * 0.08}>
            <ProductCard p={p} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
