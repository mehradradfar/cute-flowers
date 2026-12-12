"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowDown, Sparkles } from "lucide-react";
import { SplitWords } from "../Reveal";
import { useCatalog } from "@/lib/catalog-context";

export function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { hero } = useCatalog().content;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 0.6], [1, reduce ? 1 : 0.88]);
  const radius = useTransform(scrollYProgress, [0, 0.6], [0, 44]);
  const textY = useTransform(scrollYProgress, [0, 0.5], ["0%", "-30%"]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.35], [1, 0]);
  const secondOpacity = useTransform(scrollYProgress, [0.35, 0.55, 0.85], [0, 1, 1]);
  const secondY = useTransform(scrollYProgress, [0.35, 0.6], [40, 0]);
  const videoScale = useTransform(scrollYProgress, [0, 1], [1.08, 1]);

  return (
    <section ref={ref} className="relative h-[190vh] bg-surface">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <motion.div style={{ scale, borderRadius: radius }} className="grain relative h-full w-full overflow-hidden bg-primary will-change-transform">
          <motion.video
            style={{ scale: videoScale }}
            className="absolute inset-0 h-full w-full object-cover"
            poster={hero.poster || "/images/hero-poster.jpg"}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-hidden
          >
            {hero.video ? (
              <source src={hero.video} type="video/mp4" />
            ) : (
              <>
                <source src="/video/hero-mobile.mp4" type="video/mp4" media="(max-width: 767px)" />
                <source src="/video/hero.mp4" type="video/mp4" />
              </>
            )}
          </motion.video>
          <div className="absolute inset-0 bg-gradient-to-b from-[#1a0001]/55 via-[#380002]/25 to-[#1a0001]/75" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(26,0,1,0.55)_100%)]" />

          <motion.div style={{ y: textY, opacity: textOpacity }} className="absolute inset-0 flex flex-col items-start justify-end px-5 pb-[max(120px,16svh)] text-left text-white md:items-center md:justify-center md:px-6 md:pb-0 md:text-center">
            <motion.p
              initial={{ opacity: 0, y: 16, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 1.2, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="glass-clear inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium"
            >
              <Sparkles size={14} /> {hero.badge}
            </motion.p>
            <h1 className="h-display mt-5 max-w-[11ch] text-[clamp(50px,9vw,128px)] leading-[0.98] md:mt-7 md:max-w-[15ch] drop-shadow-[0_4px_30px_rgba(26,0,1,0.35)]">
              <SplitWords text={hero.title} immediate delay={0.5} />
            </h1>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.2, delay: 1.2, ease: [0.22, 1, 0.36, 1] }}
              className="mt-4 max-w-xl text-[15px] leading-relaxed text-white/85 md:mt-6 md:text-[17px]"
            >
              {hero.intro}
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.2, delay: 1.4, ease: [0.22, 1, 0.36, 1] }}
              className="mt-7 grid w-full grid-cols-1 gap-2.5 sm:flex sm:w-auto sm:flex-wrap sm:justify-center sm:gap-3 md:mt-9"
            >
              <Link href="/shop" className="btn h-[52px] bg-white text-primary shadow-[0_10px_40px_-10px_rgba(0,0,0,0.5)]">Shop the collection</Link>
              <Link href="/custom-order" className="btn h-[52px] glass-clear text-white">Design your bouquet</Link>
            </motion.div>
          </motion.div>

          <motion.div style={{ opacity: secondOpacity, y: secondY }} className="absolute inset-0 flex items-center justify-center px-6 text-center">
            <p className="h-display max-w-[18ch] text-[clamp(36px,5.6vw,76px)] text-white">
              Hand-tied in Meydan. <span className="script text-blush">delivered</span> with love.
            </p>
          </motion.div>

          <motion.div
            style={{ opacity: textOpacity }}
            className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 md:flex flex-col items-center gap-2 text-[12px] text-white/70"
          >
            <span>Scroll</span>
            <motion.span animate={{ y: [0, 6, 0] }} transition={{ repeat: Infinity, duration: 1.8 }} className="glass-clear flex h-10 w-10 items-center justify-center rounded-full">
              <ArrowDown size={16} />
            </motion.span>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
