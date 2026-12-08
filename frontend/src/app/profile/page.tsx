"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { motion } from "motion/react";
import { LogOut, MapPin, Package, User } from "lucide-react";
import { formatAED } from "@/lib/data";

const tabs = [
  { id: "orders", label: "Orders", icon: Package },
  { id: "addresses", label: "Addresses", icon: MapPin },
  { id: "details", label: "Account details", icon: User },
];

const sampleOrders = [
  { id: "CF-482913", date: "2 Dec 2026", status: "Delivered", item: "Blush Peony · Deluxe", total: 464, image: "/images/blush-peony.jpg" },
  { id: "CF-470255", date: "14 Nov 2026", status: "Delivered", item: "Rose Hatbox · Classic", total: 450, image: "/images/rose-box.jpg" },
];

export default function ProfilePage() {
  const [tab, setTab] = useState("orders");
  return (
    <section className="container-x pb-28 pt-32 sm:pt-40">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Your account</p>
          <h1 className="h-display mt-2 text-[clamp(44px,6vw,80px)] text-primary">Welcome back</h1>
          <p className="mt-1 text-[13px] text-ink-soft">Sample account data for this design preview.</p>
        </div>
        <Link href="/login" className="btn btn-ghost"><LogOut size={16} /> Log out</Link>
      </div>
      <div className="mt-10 grid gap-8 lg:grid-cols-[260px_1fr]">
        <nav className="flex gap-2 overflow-x-auto lg:flex-col" aria-label="Account">
          {tabs.map(({ id, label, icon: I }) => (
            <button key={id} onClick={() => setTab(id)} className="relative flex shrink-0 items-center gap-3 rounded-2xl px-4 py-3.5 text-left text-[15px] font-medium">
              {tab === id && <motion.span layoutId="acct" className="absolute inset-0 rounded-2xl bg-primary" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
              <I size={18} strokeWidth={1.6} className={`relative ${tab === id ? "text-white" : "text-primary"}`} />
              <span className={`relative ${tab === id ? "text-white" : ""}`}>{label}</span>
            </button>
          ))}
        </nav>
        <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="rounded-[32px] bg-surface-low p-6 sm:p-8">
          {tab === "orders" && (
            <ul className="space-y-3">
              {sampleOrders.map((o) => (
                <li key={o.id} className="flex items-center gap-4 rounded-[22px] bg-white p-3">
                  <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl"><Image src={o.image} alt="" fill sizes="64px" className="object-cover" /></div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{o.item}</p>
                    <p className="text-[13px] text-ink-soft">{o.id} · {o.date}</p>
                  </div>
                  <div className="text-right">
                    <span className="rounded-full bg-[#e6fae6] px-2.5 py-1 text-[12px] font-semibold text-[#007a02]">{o.status}</span>
                    <p className="mt-1 text-[14px] font-semibold whitespace-nowrap">{formatAED(o.total)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {tab === "addresses" && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-[22px] border border-primary bg-white p-5"><p className="font-semibold">Home</p><p className="mt-1 text-[14px] text-ink-soft">Azizi Riviera, Meydan, Dubai</p><span className="mt-3 inline-block text-[12px] font-semibold text-primary">Default</span></div>
              <button className="flex min-h-32 items-center justify-center rounded-[22px] border border-dashed border-primary/30 text-[15px] font-semibold text-primary">+ Add an address</button>
            </div>
          )}
          {tab === "details" && (
            <form className="grid gap-5 sm:grid-cols-2" onSubmit={(e) => e.preventDefault()}>
              <div><label className="label" htmlFor="fn">Full name</label><input id="fn" className="field" defaultValue="" placeholder="Your name" /></div>
              <div><label className="label" htmlFor="ph">Mobile</label><input id="ph" className="field" placeholder="05X XXX XXXX" /></div>
              <div className="sm:col-span-2"><label className="label" htmlFor="em2">Email</label><input id="em2" type="email" className="field" placeholder="you@email.com" /></div>
              <div><button className="btn btn-primary">Save changes</button></div>
            </form>
          )}
        </motion.div>
      </div>
    </section>
  );
}
