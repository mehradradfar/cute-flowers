"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import { Plus } from "lucide-react";
import type { Product } from "@/lib/data";
import { formatAED } from "@/lib/data";
import { useCart } from "@/lib/cart";

export function ProductCard({ p, priority = false }: { p: Product; priority?: boolean }) {
  const { add } = useCart();
  return (
    <motion.article whileHover="hover" className="group relative">
      <Link href={`/shop/${p.slug}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] bg-surface-container">
          <motion.div className="absolute inset-0" variants={{ hover: { scale: 1.06 } }} transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}>
            <Image src={p.image} alt={`${p.name} — ${p.tagline}`} fill sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 30vw" className="object-cover" priority={priority} />
          </motion.div>
          {p.badge && (
            <span className="glass absolute left-3 top-3 rounded-full px-3 py-1.5 text-[12px] font-semibold text-primary">{p.badge}</span>
          )}
        </div>
        <div className="mt-4 flex items-start justify-between gap-3 px-1">
          <div className="min-w-0">
            <h3 className="h-display text-[22px] text-ink">{p.name}</h3>
            <p className="mt-0.5 truncate text-[14px] text-ink-soft">{p.tagline}</p>
          </div>
          <p className="whitespace-nowrap pt-1 text-[15px] font-semibold text-primary">
            <span className="text-[12px] font-medium text-ink-soft">from </span>
            {formatAED(p.price)}
          </p>
        </div>
      </Link>
      <button
        onClick={() =>
          add({ slug: p.slug, name: p.name, image: p.image, sizeLabel: p.sizes[0].label, unitPrice: p.sizes[0].price, qty: 1, addOns: [], sizeId: p.sizes[0].id })
        }
        className="glass absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full text-primary opacity-100 transition-all duration-500 hover:scale-110 sm:translate-y-1 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100"
        aria-label={`Quick add ${p.name}, ${p.sizes[0].label}`}
      >
        <Plus size={20} />
      </button>
    </motion.article>
  );
}
