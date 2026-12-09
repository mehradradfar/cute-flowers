"use client";

import Link from "next/link";
import Image from "next/image";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { Reveal } from "../Reveal";

const tiles = [
  { label: "Love & romance", href: "/shop?occasion=love", image: "/images/red-roses.jpg", span: "lg:col-span-2 lg:row-span-2", speed: 60 },
  { label: "Birthday", href: "/shop?occasion=birthday", image: "/images/pastel-garden.jpg", span: "", speed: 30 },
  { label: "New baby", href: "/shop?occasion=new-baby", image: "/images/babys-breath.jpg", span: "", speed: 45 },
  { label: "Thank you", href: "/shop?occasion=thank-you", image: "/images/white-garden.jpg", span: "", speed: 35 },
  { label: "Congratulations", href: "/shop?occasion=congrats", image: "/images/orchid.jpg", span: "", speed: 50 },
];

function Tile({ t, i }: { t: (typeof tiles)[number]; i: number }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [-t.speed, t.speed]);
  return (
    <Reveal delay={i * 0.06} className={t.span}>
      <Link ref={ref} href={t.href} className="group relative block h-full min-h-[300px] overflow-hidden rounded-[32px] bg-surface-container">
        <motion.div style={{ y }} className="absolute -inset-y-20 inset-x-0">
          <Image src={t.image} alt="" fill sizes="(max-width: 1024px) 90vw, 40vw" className="object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-105" />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#1a0001]/50 via-transparent to-transparent" />
        <span className="glass absolute bottom-4 left-4 rounded-full px-5 py-2.5 text-[15px] font-semibold text-primary">{t.label}</span>
      </Link>
    </Reveal>
  );
}

export function Occasions() {
  return (
    <section className="container-x py-[clamp(80px,10vw,150px)]">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <Reveal><p className="eyebrow">Shop by occasion</p></Reveal>
          <Reveal delay={0.1}><h2 className="h-display mt-3 text-[clamp(40px,6vw,84px)] text-primary">For every moment</h2></Reveal>
        </div>
        <Reveal delay={0.2}><Link href="/shop" className="btn btn-ghost">All occasions</Link></Reveal>
      </div>
      <div className="mt-12 grid grid-cols-1 auto-rows-[300px] gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map((t, i) => (
          <Tile key={t.label} t={t} i={i} />
        ))}
      </div>
    </section>
  );
}
