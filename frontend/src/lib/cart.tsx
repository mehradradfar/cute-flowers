"use client";

import { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore } from "react";
import type { CustomSpec } from "./api";
import { useCatalog } from "./catalog-context";

export type CartLine = {
  id: string; // unique line id
  slug: string;
  name: string;
  image: string;
  sizeLabel: string;
  unitPrice: number;
  qty: number;
  addOns: string[];
  note?: string;
  custom?: boolean;
  // what the order API needs to price the line on the server
  sizeId?: string;
  addOnIds?: string[];
  customSpec?: CustomSpec;
};

type CartState = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  delivery: number;
  total: number;
  add: (line: Omit<CartLine, "id">) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
  open: boolean;
  setOpen: (v: boolean) => void;
};

const CartContext = createContext<CartState | null>(null);
const KEY = "cf-cart-v1";

// Tiny localStorage-backed store so the bag survives reloads.
let current: CartLine[] | null = null;
const listeners = new Set<() => void>();
const EMPTY: CartLine[] = [];
function read(): CartLine[] {
  if (current) return current;
  try {
    current = JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    current = [];
  }
  return current!;
}
function write(next: CartLine[]) {
  current = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  listeners.forEach((l) => l());
}
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const setLines = (fn: (prev: CartLine[]) => CartLine[]) => write(fn(read()));

export function CartProvider({ children }: { children: React.ReactNode }) {
  const lines = useSyncExternalStore(subscribe, read, () => EMPTY);
  const [open, setOpen] = useState(false);
  const { shop } = useCatalog();

  const add = useCallback((line: Omit<CartLine, "id">) => {
    setLines((prev) => [...prev, { ...line, id: `${line.slug}-${Date.now()}` }]);
    setOpen(true);
  }, []);
  const setQty = useCallback(
    (id: string, qty: number) =>
      setLines((prev) => prev.map((l) => (l.id === id ? { ...l, qty: Math.max(1, Math.min(20, qty)) } : l))),
    [],
  );
  const remove = useCallback((id: string) => setLines((prev) => prev.filter((l) => l.id !== id)), []);
  const clear = useCallback(() => write([]), []);

  const value = useMemo(() => {
    const subtotal = lines.reduce((s, l) => s + l.unitPrice * l.qty, 0);
    const delivery = subtotal === 0 || subtotal >= shop.freeDeliveryFrom ? 0 : shop.deliveryFee;
    return {
      lines,
      count: lines.reduce((s, l) => s + l.qty, 0),
      subtotal,
      delivery,
      total: subtotal + delivery,
      add,
      setQty,
      remove,
      clear,
      open,
      setOpen,
    };
  }, [lines, add, setQty, remove, clear, open, shop]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
