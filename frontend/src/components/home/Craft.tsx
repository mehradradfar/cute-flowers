"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";

const steps = [
  {
    title: "Chosen each morning",
    body: "We hand-select fresh stems every morning: peonies, garden roses, ranunculus and seasonal blooms, picked for colour, scent and how they open.",
    image: "/images/flatlay.jpg",
  },
  {
    title: "Tied by hand",
    body: "Every bouquet is designed and hand-tied by our florists in the Meydan atelier, then wrapped in our signature burgundy paper and satin ribbon.",
    image: "/images/hero-atelier.jpg",
  },
  {
    title: "At their door today",
    body: "Order before 6pm for same-day delivery across Dubai. Add a handwritten card and we'll make sure it arrives exactly as you imagined.",
    image: "/images/boutique.jpg",
  },
];

export function Craft() {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => setActive(Math.min(steps.length - 1, Math.floor(v * steps.length))));

  return (
    <section ref={ref} className="relative h-[300vh]">
      <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden">
        <div className="container-x grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-20">
          <div className="relative aspect-[4/5] max-h-[78svh] w-full overflow-hidden rounded-[36px] bg-surface-container sm:aspect-[5/4] lg:aspect-[4/5]">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={active}
                initial={{ opacity: 0, scale: 1.12, filter: "blur(12px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0"
              >
                <Image src={steps[active].image} alt={steps[active].title} fill sizes="(max-width: 1024px) 90vw, 45vw" className="object-cover" />
              </motion.div>
            </AnimatePresence>
            <div className="glass absolute bottom-4 left-4 flex gap-1.5 rounded-full p-1.5">
              {steps.map((_, i) => (
                <span key={i} className={`h-2 rounded-full transition-all duration-500 ${i === active ? "w-8 bg-primary" : "w-2 bg-primary/25"}`} />
              ))}
            </div>
          </div>

          <div className="hidden lg:block">
            <p className="eyebrow">From our atelier to their door</p>
            <ol className="mt-8 space-y-10">
              {steps.map((s, i) => (
                <li key={s.title} className="transition-all duration-700" style={{ opacity: i === active ? 1 : 0.28, transform: `translateX(${i === active ? 0 : -8}px)` }}>
                  <span className="text-[14px] font-semibold tabular-nums text-secondary">Step {i + 1}</span>
                  <h3 className="h-display mt-2 text-[clamp(32px,3.4vw,52px)] text-primary">{s.title}</h3>
                  <p className="mt-3 max-w-md text-[16px] leading-relaxed text-ink-soft">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
          <div className="lg:hidden">
            <AnimatePresence mode="wait">
              <motion.div key={active} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
                <span className="text-[14px] font-semibold text-secondary">Step {active + 1} of 3</span>
                <h3 className="h-display mt-1 text-[34px] text-primary">{steps[active].title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{steps[active].body}</p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
