"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";

const text =
  "We believe flowers are a language of their own. Every stem we choose and every ribbon we tie is a way of saying what words cannot.";

function Word({ w, i, n, progress }: { w: string; i: number; n: number; progress: MotionValue<number> }) {
  const start = i / n;
  const opacity = useTransform(progress, [start, start + 1.5 / n], [0.14, 1]);
  return (
    <motion.span style={{ opacity }} className="inline">
      {w}{" "}
    </motion.span>
  );
}

export function Statement() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.8", "end 0.45"] });
  const words = text.split(" ");
  return (
    <section ref={ref} className="container-x py-[clamp(72px,14vw,200px)]">
      <p className="eyebrow mb-5 sm:mb-8">Our philosophy</p>
      <p className="h-display max-w-[22ch] text-[clamp(30px,5.2vw,72px)] leading-[1.1] text-primary">
        {words.map((w, i) => (
          <Word key={i} w={w} i={i} n={words.length} progress={scrollYProgress} />
        ))}
      </p>
    </section>
  );
}
