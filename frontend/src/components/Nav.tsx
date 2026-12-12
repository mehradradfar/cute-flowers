"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, ShoppingBag, User, X } from "lucide-react";
import { Logo } from "./Logo";
import { useCart } from "@/lib/cart";
import { lockScroll } from "./SmoothScroll";
import { dockHidden } from "./MobileDock";
import { useCatalog } from "@/lib/catalog-context";

const links = [
  { href: "/shop", label: "Shop" },
  { href: "/custom-order", label: "Custom bouquet" },
  { href: "/about", label: "Our story" },
  { href: "/faq", label: "Delivery & FAQ" },
  { href: "/contact", label: "Contact" },
];

export function Nav() {
  const pathname = usePathname();
  const { count, setOpen } = useCart();
  const { announcement } = useCatalog().content;
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const overHero = pathname === "/" && !scrolled;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setMenu(false);
  }
  useEffect(() => {
    lockScroll(menu);
  }, [menu]);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 flex flex-col items-center px-3 pt-3 sm:pt-4">
        {announcement && !scrolled && (
          <p className="mb-2 max-w-[1180px] rounded-full bg-primary px-4 py-1.5 text-center text-[12px] font-medium text-white shadow-[0_8px_24px_-10px_rgba(56,0,2,0.6)] sm:text-[13px]">{announcement}</p>
        )}
        <motion.nav
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: pathname === "/" ? 0.6 : 0 }}
          className={`flex w-full max-w-[1180px] items-center justify-between rounded-full py-2 pl-5 pr-2 transition-[background,box-shadow,color,border-color] duration-500 ${
            overHero ? "glass-clear text-white" : "glass text-ink"
          }`}
          aria-label="Main"
        >
          <Link href="/" className="flex items-center" aria-label="Cute Flowers home">
            <Logo className={`h-9 w-auto transition-colors duration-500 ${overHero ? "text-white" : "text-primary"}`} />
          </Link>

          <ul className="hidden items-center gap-1 lg:flex">
            {links.map((l) => {
              const active = pathname.startsWith(l.href);
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className={`relative rounded-full px-4 py-2 text-[14px] font-medium transition-colors ${
                      overHero ? "hover:bg-white/15" : "hover:bg-primary/5"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-active"
                        className={`absolute inset-0 rounded-full ${overHero ? "bg-white/20" : "bg-primary/8"}`}
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    )}
                    <span className="relative">{l.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-1">
            <Link
              href="/profile"
              aria-label="Your account"
              className={`hidden h-11 w-11 items-center justify-center rounded-full transition-colors sm:flex ${
                overHero ? "hover:bg-white/15" : "hover:bg-primary/5"
              }`}
            >
              <User size={19} strokeWidth={1.6} />
            </Link>
            <button
              onClick={() => setOpen(true)}
              className={`btn h-11 min-h-0 px-4 ${dockHidden(pathname) ? "" : "max-md:hidden"} ${overHero ? "bg-white text-primary" : "btn-primary"}`}
              aria-label={`Bag, ${count} items`}
            >
              <ShoppingBag size={17} strokeWidth={1.8} />
              <span className="tabular-nums">{count}</span>
            </button>
            <button
              onClick={() => setMenu(true)}
              className="flex h-11 w-11 items-center justify-center rounded-full lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={21} strokeWidth={1.6} />
            </button>
          </div>
        </motion.nav>
      </header>

      <AnimatePresence>
        {menu && (
          <motion.div
            className="fixed inset-0 z-[60] lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="absolute inset-0 bg-primary/30 backdrop-blur-sm" onClick={() => setMenu(false)} />
            <motion.div
              initial={{ y: -30, opacity: 0, scale: 0.97 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: -20, opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="glass-strong absolute inset-x-3 top-3 rounded-[32px] p-6"
            >
              <div className="flex items-center justify-between">
                <Logo className="h-9 w-auto text-primary" />
                <button onClick={() => setMenu(false)} className="flex h-11 w-11 items-center justify-center rounded-full" aria-label="Close menu">
                  <X size={22} strokeWidth={1.6} />
                </button>
              </div>
              <ul className="mt-6 flex flex-col">
                {[...links, { href: "/track-order", label: "Track an order" }, { href: "/profile", label: "Account" }].map((l, i) => (
                  <motion.li
                    key={l.href}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * i + 0.1 }}
                  >
                    <Link href={l.href} className="h-display block border-b border-primary/10 py-4 text-[28px] text-primary">
                      {l.label}
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
