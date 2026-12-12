"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { Flower2, Home, ShoppingBag, User, Wand2 } from "lucide-react";
import { useCart } from "@/lib/cart";

/** Hidden on focused flows that carry their own bottom bar. */
export const dockHidden = (p: string) => p.startsWith("/checkout") || p.startsWith("/cart") || /^\/shop\/[^/]+/.test(p) || p.startsWith("/login") || p.startsWith("/custom-order");

export function MobileDock() {
  const pathname = usePathname();
  const { count, setOpen } = useCart();
  if (dockHidden(pathname)) return null;

  const items = [
    { href: "/", label: "Home", icon: Home, active: pathname === "/" },
    { href: "/shop", label: "Shop", icon: Flower2, active: pathname.startsWith("/shop") },
    { href: "/custom-order", label: "Design", icon: Wand2, active: false },
    { href: "/profile", label: "Account", icon: User, active: pathname.startsWith("/profile") },
  ];

  return (
    <motion.nav
      initial={{ y: 90, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.4 }}
      aria-label="Quick links"
      className="fixed inset-x-3 bottom-[max(12px,env(safe-area-inset-bottom))] z-50 md:hidden"
    >
      <div className="glass-strong flex items-center justify-between rounded-[30px] p-1.5">
        {items.map(({ href, label, icon: Icon, active }) => (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className="relative flex h-[54px] flex-1 flex-col items-center justify-center gap-0.5 rounded-[24px] text-[10.5px] font-semibold"
          >
            {active && (
              <motion.span
                layoutId="dock-active"
                className="absolute inset-0 rounded-[24px] bg-primary/8"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            )}
            <Icon size={20} strokeWidth={active ? 1.9 : 1.5} className={`relative ${active ? "text-primary" : "text-ink-soft"}`} />
            <span className={`relative ${active ? "text-primary" : "text-ink-soft"}`}>{label}</span>
          </Link>
        ))}
        <button
          onClick={() => setOpen(true)}
          aria-label={`Bag, ${count} items`}
          className="relative ml-1 flex h-[54px] w-[62px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-[24px] bg-primary text-[10.5px] font-semibold text-white shadow-[0_10px_30px_-10px_rgba(56,0,2,0.7)]"
        >
          <ShoppingBag size={19} strokeWidth={1.8} />
          <span>Bag</span>
          {count > 0 && (
            <motion.span
              key={count}
              initial={{ scale: 0.4 }}
              animate={{ scale: 1 }}
              className="absolute right-2 top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-blush px-1 text-[10px] font-bold text-primary tabular-nums"
            >
              {count}
            </motion.span>
          )}
        </button>
      </div>
    </motion.nav>
  );
}
