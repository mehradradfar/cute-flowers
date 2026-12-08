"use client";

import { useCatalog } from "@/lib/catalog-context";

export function Marquee() {
  const { occasions } = useCatalog();
  const items = [...occasions, ...occasions];
  return (
    <div className="relative overflow-hidden border-y border-primary/10 bg-surface py-6" aria-hidden>
      <div className="marquee flex w-max items-center gap-10 whitespace-nowrap">
        {[...items, ...items].map((o, i) => (
          <span key={i} className="flex items-center gap-10">
            <span className="h-display text-[clamp(26px,3.4vw,44px)] text-primary">{o.label}</span>
            <span className="script text-[clamp(30px,3.6vw,48px)] text-secondary/60">&</span>
          </span>
        ))}
      </div>
    </div>
  );
}
