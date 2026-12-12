"use client";

import Link from "next/link";
import Image from "next/image";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowRight } from "lucide-react";
import { formatAED } from "@/lib/data";
import { useCatalog } from "@/lib/catalog-context";

/** Pinned section: vertical scroll moves the collection sideways. */
function CollectionPinned() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], ["0%", "-62%"]);
  const progress = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  const { products } = useCatalog();
  const items = products.slice(0, 7);

  return (
    <section ref={ref} className="relative hidden h-[330vh] bg-surface-low md:block">
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden">
        <div className="container-x flex items-end justify-between gap-6">
          <div>
            <p className="eyebrow">The signature collection</p>
            <h2 className="h-display mt-3 text-[clamp(40px,6vw,84px)] text-primary">Made to be remembered</h2>
          </div>
          <Link href="/shop" className="btn btn-ghost hidden sm:inline-flex">
            Shop all <ArrowRight size={16} />
          </Link>
        </div>

        <motion.div style={{ x }} className="mt-10 flex gap-5 pl-[max(5vw,20px)] will-change-transform sm:gap-7">
          {items.map((p, i) => (
            <Link
              key={p.slug}
              href={`/shop/${p.slug}`}
              className="group relative block w-[72vw] shrink-0 sm:w-[38vw] lg:w-[27vw]"
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-[32px] bg-surface-container">
                <Image src={p.image} alt={p.name} fill sizes="(max-width: 640px) 72vw, 30vw" className="object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.06]" />
                <div className="glass absolute inset-x-3 bottom-3 flex items-center justify-between rounded-[22px] px-4 py-3">
                  <div className="min-w-0">
                    <p className="h-display truncate text-[20px] text-primary">{p.name}</p>
                    <p className="text-[13px] text-ink-soft">from {formatAED(p.price)}</p>
                  </div>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-white transition-transform duration-500 group-hover:rotate-[-45deg]">
                    <ArrowRight size={16} />
                  </span>
                </div>
                <span className="absolute left-4 top-4 text-[13px] font-medium text-ink/60 tabular-nums">0{i + 1}</span>
              </div>
            </Link>
          ))}
          <Link href="/shop" className="flex w-[60vw] shrink-0 items-center justify-center rounded-[32px] border border-dashed border-primary/25 sm:w-[30vw] lg:w-[22vw]">
            <span className="h-display text-[32px] text-primary">See everything <ArrowRight className="inline" /></span>
          </Link>
        </motion.div>

        <div className="container-x mt-10">
          <div className="h-[2px] w-full overflow-hidden rounded-full bg-primary/10">
            <motion.div style={{ width: progress }} className="h-full bg-primary" />
          </div>
        </div>
      </div>
    </section>
  );
}

/** Mobile: a native swipe carousel with snap points instead of a pinned scroll. */
function CollectionSwipe() {
  const { products } = useCatalog();
  const items = products.slice(0, 7);
  return (
    <section className="bg-surface-low py-16 md:hidden">
      <div className="container-x flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow">The signature collection</p>
          <h2 className="h-display mt-2 text-[40px] leading-[1.02] text-primary">Made to be remembered</h2>
        </div>
      </div>
      <div className="no-scrollbar mt-7 flex snap-x snap-mandatory gap-3.5 overflow-x-auto scroll-px-5 px-5 pb-2">
        {items.map((p, i) => (
          <Link key={p.slug} href={`/shop/${p.slug}`} className="relative block w-[78vw] max-w-[340px] shrink-0 snap-start">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] bg-surface-container">
              <Image src={p.image} alt={p.name} fill sizes="80vw" className="object-cover" />
              <span className="glass absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-semibold tabular-nums text-primary">0{i + 1}</span>
              <div className="glass absolute inset-x-2.5 bottom-2.5 flex items-center justify-between rounded-[20px] px-4 py-3">
                <div className="min-w-0">
                  <p className="h-display truncate text-[20px] text-primary">{p.name}</p>
                  <p className="text-[12.5px] text-ink-soft">from {formatAED(p.price)}</p>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                  <ArrowRight size={15} />
                </span>
              </div>
            </div>
          </Link>
        ))}
        <Link href="/shop" className="flex w-[46vw] shrink-0 snap-start flex-col items-center justify-center gap-3 rounded-[28px] border border-dashed border-primary/25 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-white"><ArrowRight size={18} /></span>
          <span className="h-display text-[24px] leading-tight text-primary">See<br />everything</span>
        </Link>
      </div>
    </section>
  );
}

export function Collection() {
  return (
    <>
      <CollectionPinned />
      <CollectionSwipe />
    </>
  );
}
