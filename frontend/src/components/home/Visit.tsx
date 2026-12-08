"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { Clock, MapPin, MessageCircle } from "lucide-react";
import { useCatalog } from "@/lib/catalog-context";

export function Visit() {
  const { shop } = useCatalog();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-12%", "12%"]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [0.92, 1]);

  return (
    <section ref={ref} className="px-3 pb-3 sm:px-4 sm:pb-4">
      <motion.div style={{ scale }} className="grain relative h-[88svh] min-h-[560px] overflow-hidden rounded-[40px]">
        <motion.div style={{ y }} className="absolute -inset-y-[14%] inset-x-0">
          <Image src="/images/boutique.jpg" alt="Inside the Cute Flowers boutique" fill sizes="100vw" className="object-cover" />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#1a0001]/60 to-transparent" />
        <div className="relative flex h-full items-end p-5 sm:items-center sm:p-12">
          <div className="glass-dark w-full max-w-md rounded-[32px] p-7 sm:p-9">
            <p className="text-[13px] font-semibold text-blush">Visit the boutique</p>
            <h2 className="h-display mt-3 text-[clamp(34px,4vw,54px)]">Come and smell the roses</h2>
            <ul className="mt-6 space-y-3 text-[15px] text-white/85">
              <li className="flex gap-3"><MapPin size={18} className="mt-0.5 shrink-0" /> {shop.address}</li>
              <li className="flex gap-3"><Clock size={18} className="mt-0.5 shrink-0" /> {shop.hours}</li>
              <li className="flex gap-3"><MessageCircle size={18} className="mt-0.5 shrink-0" /> WhatsApp {shop.whatsapp}</li>
            </ul>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/contact" className="btn bg-white text-primary">Get directions</Link>
              <a href={`https://wa.me/${shop.whatsappIntl}`} className="btn glass-clear text-white">Chat with us</a>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
