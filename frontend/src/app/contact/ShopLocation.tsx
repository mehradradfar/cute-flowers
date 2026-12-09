"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { Navigation } from "lucide-react";
import { useCatalog } from "@/lib/catalog-context";
import { Logo } from "@/components/Logo";

const MAP_QUERY = "Azizi Riviera 8, Meydan, Dubai";
const directions = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(MAP_QUERY)}`;
const liveMap = process.env.NEXT_PUBLIC_PREVIEW !== "1";
const embed = `https://maps.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&z=15&output=embed`;

/** Drawn stand-in shown under the live map, and instead of it where embeds are blocked. */
function MapArt() {
  return (
    <svg viewBox="0 0 600 420" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect width="600" height="420" fill="#f4eeed" />
      <path d="M-20 300 C 120 250 220 330 360 280 S 560 210 640 240 L 640 330 C 540 300 470 360 360 360 S 120 330 -20 380 Z" fill="#d9e6ea" />
      <path d="M-20 318 C 120 268 220 348 360 298 S 560 228 640 258" fill="none" stroke="#c4d7dc" strokeWidth="3" />
      {[[60, 40, 120, 80], [210, 30, 90, 110], [330, 50, 130, 70], [470, 30, 110, 120], [40, 150, 150, 70], [420, 170, 160, 60]].map(([x, y, w, h], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} rx="10" fill="#ede5e4" />
      ))}
      <path d="M0 130 H600 M190 0 V420 M400 0 V260" stroke="#ffffff" strokeWidth="14" />
      <path d="M0 130 H600 M190 0 V420 M400 0 V260" stroke="#e5dbda" strokeWidth="1" strokeDasharray="6 8" />
      <path d="M260 230 C 300 200 340 205 380 190" stroke="#ffffff" strokeWidth="9" fill="none" />
      <text x="205" y="122" fontSize="13" fill="#9c8b8c" fontFamily="Montserrat, sans-serif">Meydan</text>
      <text x="410" y="252" fontSize="12" fill="#9c8b8c" fontFamily="Montserrat, sans-serif">Dubai Creek Lagoon</text>
    </svg>
  );
}

export function ShopLocation() {
  const { shop } = useCatalog();
  return (
    <section id="visit" className="container-x scroll-mt-28 pb-28">
      <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} className="flex items-end justify-between gap-6">
        <div>
          <p className="eyebrow">Visit us</p>
          <h2 className="h-display mt-2 text-[clamp(38px,5vw,68px)] text-primary">Come by the boutique</h2>
        </div>
        <a href={directions} target="_blank" rel="noreferrer" className="btn btn-primary hidden sm:inline-flex"><Navigation size={16} /> Get directions</a>
      </motion.div>

      <div className="mt-10 grid gap-5 lg:grid-cols-[1.15fr_1fr]">
        <motion.figure initial={{ opacity: 0, scale: 0.97 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }} className="relative min-h-[360px] overflow-hidden rounded-[36px] lg:min-h-[520px]">
          <Image src="/images/boutique.jpg" alt="Inside the Cute Flowers boutique in Azizi Riviera 8, Meydan" fill sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
          <figcaption className="glass-dark absolute bottom-5 left-5 right-5 flex items-center gap-4 rounded-[24px] p-4 sm:right-auto sm:max-w-sm">
            <Logo className="h-10 w-auto shrink-0 text-white" />
            <span className="text-[14px] leading-snug"><b className="block font-semibold">{shop.address}</b><span className="text-white/75">{shop.hours}</span></span>
          </figcaption>
        </motion.figure>

        <motion.div initial={{ opacity: 0, scale: 0.97 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true, margin: "-80px" }} transition={{ delay: 0.1, duration: 1, ease: [0.22, 1, 0.36, 1] }} className="relative min-h-[360px] overflow-hidden rounded-[36px] bg-surface-low lg:min-h-[520px]">
          <MapArt />
          {liveMap && <iframe title="Map to Cute Flowers" src={embed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="absolute inset-0 h-full w-full border-0 grayscale-[35%] sepia-[15%]" />}
          <div className="pointer-events-none absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-full">
            <span className="relative flex h-14 w-14 items-center justify-center rounded-full rounded-br-none bg-primary text-white shadow-[0_14px_30px_-10px_rgba(56,0,2,0.7)] [transform:rotate(45deg)]">
              <Logo className="h-7 w-auto [transform:rotate(-45deg)]" />
            </span>
            <span className="absolute left-1/2 top-full mt-2 h-3 w-8 -translate-x-1/2 rounded-full bg-primary/25 blur-[3px]" />
          </div>
          <a href={directions} target="_blank" rel="noreferrer" className="glass absolute bottom-5 left-5 right-5 flex items-center justify-between gap-4 rounded-[24px] p-4 transition-transform hover:-translate-y-0.5">
            <span className="text-[14px]"><b className="block font-semibold text-primary">Shop No. 9, Azizi Riviera 8</b><span className="text-ink-soft">Meydan, Dubai · tap for directions</span></span>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-white"><Navigation size={17} /></span>
          </a>
        </motion.div>
      </div>
    </section>
  );
}
