"use client";

import Link from "next/link";
import Image from "next/image";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { Reveal } from "../Reveal";

const tiles = [
  { label: "Love & romance", href: "/shop?occasion=love", image: "/images/products/crimson-velvet-bouquet.jpg", span: "lg:col-span-2 lg:row-span-2", speed: 60 },
  { label: "Birthday", href: "/shop?occasion=birthday", image: "/images/products/peach-blush-bouquet.jpg", span: "", speed: 30 },
  { label: "New baby", href: "/shop?occasion=new-baby", image: "/images/products/pastel-cloud-hatbox.jpg", span: "", speed: 45 },
  { label: "Thank you", href: "/shop?occasion=thank-you", image: "/images/products/emerald-whisper-hatbox.jpg", span: "", speed: 35 },
  { label: "Congratulations", href: "/shop?occasion=congrats", image: "/images/products/violet-reverie-basket.jpg", span: "", speed: 50 },
];

function Tile({ t, i }: { t: (typeof tiles)[number]; i: number }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [-t.speed, t.speed]);
  return (
    <Reveal delay={i * 0.06} className={`w-[62vw] max-w-[280px] shrink-0 snap-start sm:w-auto sm:max-w-none ${t.span}`}>
      <Link ref={ref} href={t.href} className="group relative block h-full aspect-[3/4] overflow-hidden rounded-[28px] sm:aspect-auto sm:min-h-[300px] sm:rounded-[32px] bg-surface-container">
        <motion.div style={{ y }} className="absolute -inset-y-20 inset-x-0">
          <Image src={t.image} alt="" fill sizes="(max-width: 1024px) 90vw, 40vw" className="object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-105" />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#1a0001]/50 via-transparent to-transparent" />
        <span className="glass absolute bottom-3 left-3 rounded-full px-4 py-2 text-[13.5px] sm:bottom-4 sm:left-4 sm:px-5 sm:py-2.5 sm:text-[15px] font-semibold text-primary">{t.label}</span>
      </Link>
    </Reveal>
  );
}

export function Occasions() {
  return (
    <section className="container-x py-[clamp(64px,10vw,150px)]">
      <div className="flex items-end justify-between gap-4">
        <div>
          <Reveal><p className="eyebrow">Shop by occasion</p></Reveal>
          <Reveal delay={0.1}><h2 className="h-display mt-3 text-[clamp(40px,6vw,84px)] leading-[1.02] text-primary">For every moment</h2></Reveal>
        </div>
        <Reveal delay={0.2}><Link href="/shop" className="btn btn-ghost max-sm:h-10 max-sm:min-h-0 max-sm:px-4 max-sm:text-[13px]">All<span className="max-sm:hidden">&nbsp;occasions</span></Link></Reveal>
      </div>
      <div className="no-scrollbar -mx-5 mt-8 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5 pb-2 sm:mx-0 sm:mt-12 sm:grid sm:auto-rows-[300px] sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-4">
        {tiles.map((t, i) => (
          <Tile key={t.label} t={t} i={i} />
        ))}
      </div>
    </section>
  );
}
