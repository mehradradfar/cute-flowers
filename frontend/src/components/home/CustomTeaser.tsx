"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { useCatalog } from "@/lib/catalog-context";
import { Reveal } from "../Reveal";

export function CustomTeaser() {
  const { palettes } = useCatalog();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const rotate = useTransform(scrollYProgress, [0, 1], [-25, 25]);
  const y = useTransform(scrollYProgress, [0, 1], [80, -80]);

  return (
    <section ref={ref} className="relative overflow-hidden bg-primary py-[clamp(90px,12vw,170px)] text-white">
      <div className="pointer-events-none absolute left-1/4 top-0 h-[600px] w-[600px] rounded-full bg-[#7a3b42] opacity-50 blur-[140px]" />
      <div className="container-x relative grid grid-cols-1 items-center gap-16 lg:grid-cols-2">
        <div>
          <Reveal><p className="text-[13px] font-semibold text-blush">Custom bouquet</p></Reveal>
          <Reveal delay={0.1}>
            <h2 className="h-display mt-4 text-[clamp(42px,6vw,84px)]">
              Your palette. <br />Your flowers. <span className="script text-blush">our hands.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="mt-6 max-w-lg text-[17px] leading-relaxed text-white/75">
              Choose a budget, then pick a colour palette, pick the flowers you love, or simply leave it to our florist. We&apos;ll design something one of a kind.
            </p>
          </Reveal>
          <Reveal delay={0.3}>
            <Link href="/custom-order" className="btn mt-9 bg-white text-primary">Start designing</Link>
          </Reveal>
        </div>

        <motion.div style={{ y }} className="relative mx-auto aspect-square w-full max-w-[520px]">
          <motion.div style={{ rotate }} className="absolute inset-0">
            {palettes.map((p, i) => {
              const angle = (i / palettes.length) * Math.PI * 2;
              const r = 36;
              return (
                <div
                  key={p.id}
                  className="glass-dark absolute flex w-[44%] -translate-x-1/2 -translate-y-1/2 flex-col gap-3 rounded-[28px] p-4"
                  style={{ left: `${50 + Math.cos(angle) * r}%`, top: `${50 + Math.sin(angle) * r}%` }}
                >
                  <div className="flex gap-1.5">
                    {p.colors.map((c) => (
                      <span key={c} className="h-10 flex-1 rounded-xl ring-1 ring-white/30" style={{ background: c }} />
                    ))}
                  </div>
                  <span className="text-[13px] font-medium">{p.label}</span>
                </div>
              );
            })}
          </motion.div>
          <div className="absolute left-1/2 top-1/2 flex h-36 w-36 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-center text-primary shadow-[0_30px_80px_-20px_rgba(0,0,0,0.6)]">
            <span className="script text-[34px] leading-none">yours</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
