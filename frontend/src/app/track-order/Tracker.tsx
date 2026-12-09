"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { Check, Flower2, PackageCheck, Truck, Home } from "lucide-react";
import { api, apiEnabled, ApiError } from "@/lib/api";

const stages = [
  { id: "confirmed", icon: Check, t: "Order confirmed", d: "We've received your order." },
  { id: "arranging", icon: Flower2, t: "Being arranged", d: "Our florist is hand-tying your bouquet." },
  { id: "ready", icon: PackageCheck, t: "Ready", d: "Wrapped, carded and quality-checked." },
  { id: "out", icon: Truck, t: "Out for delivery", d: "On the way in your chosen slot." },
  { id: "delivered", icon: Home, t: "Delivered", d: "Enjoy your flowers." },
];

type Tracked = { number: string; status: string; status_label: string; delivery_date: string; delivery_slot: string; events: { status: string; at: string }[] };

const fmt = (iso: string, withTime = false) =>
  new Date(iso).toLocaleString("en-GB", withTime ? { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" } : { weekday: "short", day: "numeric", month: "short" });

export function Tracker() {
  const params = useSearchParams();
  const [id, setId] = useState(params.get("id") ?? "");
  const [order, setOrder] = useState<Tracked | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const lookup = useCallback(async (raw: string) => {
    const number = raw.trim().toUpperCase();
    if (!number) return;
    setError(null);
    if (!apiEnabled) {
      setOrder({ number, status: "arranging", status_label: "Being arranged", delivery_date: "", delivery_slot: "", events: [] });
      return;
    }
    setBusy(true);
    try {
      setOrder(await api<Tracked>(`orders/track/${encodeURIComponent(number)}`));
    } catch (e) {
      setOrder(null);
      setError(e instanceof ApiError && e.status === 404 ? `We couldn't find order ${number}. Check the number in your confirmation email.` : e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    const initial = params.get("id");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time lookup from the link's order number
    if (initial) void lookup(initial);
  }, [params, lookup]);

  const cancelled = order?.status === "cancelled";
  const current = order ? stages.findIndex((s) => s.id === order.status) : -1;
  const when = (sid: string) => order?.events.find((e) => e.status === sid)?.at;

  return (
    <section className="container-x pb-28">
      <form onSubmit={(e) => { e.preventDefault(); void lookup(id); }} className="glass flex max-w-xl gap-2 rounded-full p-2">
        <label htmlFor="oid" className="sr-only">Order number</label>
        <input id="oid" value={id} onChange={(e) => setId(e.target.value)} placeholder="e.g. CF-482913" className="min-w-0 flex-1 bg-transparent px-4 text-[16px] focus:outline-none" />
        <button className="btn btn-primary" disabled={busy}>{busy ? "Finding…" : "Track"}</button>
      </form>
      {error && <p role="alert" className="mt-6 max-w-xl text-[15px] font-medium text-primary">{error}</p>}
      {order && (
        <motion.div key={order.number} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-10 rounded-[32px] bg-surface-low p-6 sm:p-10">
          <p className="text-[14px] text-ink-soft">
            Order <b className="text-primary">{order.number}</b>
            {order.delivery_date ? <> · Delivery {fmt(order.delivery_date)}, {order.delivery_slot}</> : <> · sample progress for this preview</>}
          </p>
          {cancelled ? (
            <p className="h-display mt-6 text-[28px] text-primary">This order was cancelled. Contact us if that&apos;s unexpected.</p>
          ) : (
            <ol className="relative mt-8 grid grid-cols-1 gap-6 md:grid-cols-5">
              {stages.map(({ id: sid, icon: I, t, d }, i) => {
                const at = when(sid);
                return (
                  <motion.li key={t} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.12 }} className="flex gap-4 md:flex-col">
                    <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${i <= current ? "bg-primary text-white" : "bg-white text-outline"} ${i === current ? "ring-4 ring-primary/15" : ""}`}><I size={20} strokeWidth={1.6} /></span>
                    <span>
                      <span className={`block text-[16px] font-semibold ${i <= current ? "text-primary" : "text-outline"}`}>{t}</span>
                      <span className="block text-[14px] text-ink-soft">{d}</span>
                      {at && <span className="mt-1 block text-[12px] text-ink-soft">{fmt(at, true)}</span>}
                    </span>
                  </motion.li>
                );
              })}
            </ol>
          )}
        </motion.div>
      )}
    </section>
  );
}
