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
        <div className="relative aspect-[4/5] overflow-hidden rounded-[22px] bg-surface-container sm:rounded-[28px]">
          <motion.div className="absolute inset-0" variants={{ hover: { scale: 1.06 } }} transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}>
            <Image src={p.image} alt={`${p.name} — ${p.tagline}`} fill sizes="(max-width: 640px) 48vw, (max-width: 1024px) 45vw, 30vw" className="object-cover" priority={priority} />
          </motion.div>
          {p.badge && (
            <span className="glass absolute left-2 top-2 rounded-full px-2.5 py-1 text-[10.5px] sm:left-3 sm:top-3 sm:px-3 sm:py-1.5 sm:text-[12px] font-semibold text-primary">{p.badge}</span>
          )}
        </div>
        <div className="mt-3 flex flex-col gap-1 px-0.5 sm:mt-4 sm:flex-row sm:items-start sm:justify-between sm:gap-3 sm:px-1">
          <div className="min-w-0">
            <h3 className="h-display truncate text-[19px] leading-tight text-ink sm:text-[22px]">{p.name}</h3>
            <p className="mt-0.5 hidden truncate text-[14px] text-ink-soft sm:block">{p.tagline}</p>
          </div>
          <p className="whitespace-nowrap text-[13.5px] font-semibold text-primary sm:pt-1 sm:text-[15px]">
            <span className="text-[12px] font-medium text-ink-soft">from </span>
            {formatAED(p.price)}
          </p>
        </div>
      </Link>
      <button
        onClick={() =>
          add({ slug: p.slug, name: p.name, image: p.image, sizeLabel: p.sizes[0].label, unitPrice: p.sizes[0].price, qty: 1, addOns: [], sizeId: p.sizes[0].id })
        }
        className="glass absolute right-2 top-2 flex h-9 w-9 sm:right-3 sm:top-3 sm:h-11 sm:w-11 items-center justify-center rounded-full text-primary opacity-100 transition-all duration-500 hover:scale-110 sm:translate-y-1 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100"
        aria-label={`Quick add ${p.name}, ${p.sizes[0].label}`}
      >
        <Plus size={18} />
      </button>
    </motion.article>
  );
}
