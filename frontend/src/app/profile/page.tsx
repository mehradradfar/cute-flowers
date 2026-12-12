"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { LogOut, MapPin, Package, Trash2, User } from "lucide-react";
import { formatAED } from "@/lib/data";
import { api, apiEnabled, auth } from "@/lib/api";
import { useCatalog } from "@/lib/catalog-context";

const tabs = [
  { id: "orders", label: "Orders", icon: Package },
  { id: "addresses", label: "Addresses", icon: MapPin },
  { id: "details", label: "Account details", icon: User },
];

type OrderRow = { id: string; date: string; status: string; delivered: boolean; item: string; total: number; image: string };
type Address = { id: number; label: string; area: string; address: string; is_default: boolean };
type Me = { name: string; email: string; phone: string | null };
type ApiOrder = { number: string; created: string; status: string; status_label: string; total: number; image: string; items: { name: string; size_label: string; qty: number }[] };

const sampleOrders: OrderRow[] = [
  { id: "CF-482913", date: "2 Dec 2026", status: "Delivered", delivered: true, item: "Blush Rose Dome · Deluxe", total: 1375, image: "/images/products/blush-rose-dome.jpg" },
  { id: "CF-470255", date: "14 Nov 2026", status: "Delivered", delivered: true, item: "Pastel Cloud Hatbox · Classic", total: 420, image: "/images/products/pastel-cloud-hatbox.jpg" },
];
const sampleAddresses: Address[] = [{ id: 1, label: "Home", area: "Dubai", address: "Dubai Marina, Marina Gate 1", is_default: true }];

const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default function ProfilePage() {
  const router = useRouter();
  const { deliveryAreas } = useCatalog();
  const [tab, setTab] = useState("orders");
  const [me, setMe] = useState<Me | null>(null);
  const [orders, setOrders] = useState<OrderRow[]>(apiEnabled ? [] : sampleOrders);
  const [addresses, setAddresses] = useState<Address[]>(apiEnabled ? [] : sampleAddresses);
  const [adding, setAdding] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!apiEnabled) return;
    if (!auth.get()) {
      router.replace("/login");
      return;
    }
    Promise.all([api<Me>("me"), api<ApiOrder[]>("me/orders"), api<Address[]>("me/addresses")])
      .then(([m, o, a]) => {
        setMe(m);
        setOrders(o.map((x) => ({
          id: x.number, date: fmtDate(x.created), status: x.status_label, delivered: x.status === "delivered",
          item: x.items.map((i) => `${i.qty > 1 ? i.qty + " × " : ""}${i.name}`).join(", "), total: x.total, image: x.image || "/images/flatlay.jpg",
        })));
        setAddresses(a);
      })
      .catch(() => router.replace("/login"));
  }, [router]);

  const logout = async () => {
    if (apiEnabled) await api("auth/logout", { method: "POST" }).catch(() => {});
    auth.clear();
    router.push("/login");
  };

  const saveDetails = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!apiEnabled) return;
    const f = new FormData(e.currentTarget);
    setError(null);
    try {
      setMe(await api<Me>("me", { method: "PATCH", body: { name: f.get("name"), email: f.get("email") } }));
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save.");
    }
  };

  const addAddress = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = { label: f.get("label"), area: f.get("area"), address: f.get("address"), is_default: addresses.length === 0 };
    if (apiEnabled) setAddresses([...addresses, await api<Address>("me/addresses", { body })]);
    else setAddresses([...addresses, { ...(body as Omit<Address, "id">), id: Date.now() }]);
    setAdding(false);
  };

  const removeAddress = async (id: number) => {
    if (apiEnabled) await api(`me/addresses/${id}`, { method: "DELETE" });
    setAddresses(addresses.filter((a) => a.id !== id));
  };

  return (
    <section className="container-x pb-28 pt-32 sm:pt-40">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Your account</p>
          <h1 className="h-display mt-2 text-[clamp(44px,6vw,80px)] text-primary">{me?.name ? `Hello, ${me.name.split(" ")[0]}` : "Welcome back"}</h1>
          {!apiEnabled && <p className="mt-1 text-[13px] text-ink-soft">Sample account data for this design preview.</p>}
        </div>
        <button onClick={logout} className="btn btn-ghost"><LogOut size={16} /> Log out</button>
      </div>
      <div className="mt-7 grid grid-cols-1 gap-5 sm:mt-10 sm:gap-8 lg:grid-cols-[260px_1fr]">
        <nav className="no-scrollbar -mx-5 flex gap-1.5 overflow-x-auto px-5 sm:mx-0 sm:gap-2 sm:px-0 lg:flex-col" aria-label="Account">
          {tabs.map(({ id, label, icon: I }) => (
            <button key={id} onClick={() => setTab(id)} className="relative flex shrink-0 items-center gap-2 rounded-2xl px-3.5 py-3 text-left text-[14px] font-medium sm:gap-3 sm:px-4 sm:py-3.5 sm:text-[15px]">
              {tab === id && <motion.span layoutId="acct" className="absolute inset-0 rounded-2xl bg-primary" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
              <I size={18} strokeWidth={1.6} className={`relative ${tab === id ? "text-white" : "text-primary"}`} />
              <span className={`relative ${tab === id ? "text-white" : ""}`}>{label}</span>
            </button>
          ))}
        </nav>
        <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="rounded-[28px] bg-surface-low p-4 sm:rounded-[32px] sm:p-8">
          {tab === "orders" && (orders.length === 0 ? (
            <div className="py-10 text-center">
              <p className="h-display text-[28px] text-primary">No orders yet</p>
              <Link href="/shop" className="btn btn-primary mt-5">Shop flowers</Link>
            </div>
          ) : (
            <ul className="space-y-3">
              {orders.map((o) => (
                <li key={o.id}>
                  <Link href={`/track-order?id=${o.id}`} className="flex items-center gap-4 rounded-[22px] bg-white p-3 transition-shadow hover:shadow-[0_10px_30px_-15px_rgba(56,0,2,0.3)]">
                    <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl"><Image src={o.image} alt="" fill sizes="64px" className="object-cover" /></div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{o.item}</p>
                      <p className="text-[13px] text-ink-soft">{o.id} · {o.date}</p>
                    </div>
                    <div className="text-right">
                      <span className={`rounded-full px-2.5 py-1 text-[12px] font-semibold ${o.delivered ? "bg-[#e6fae6] text-[#007a02]" : "bg-primary-container text-primary"}`}>{o.status}</span>
                      <p className="mt-1 text-[14px] font-semibold whitespace-nowrap">{formatAED(o.total)}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ))}
          {tab === "addresses" && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {addresses.map((a) => (
                <div key={a.id} className={`relative rounded-[22px] border bg-white p-5 ${a.is_default ? "border-primary" : "border-outline-soft"}`}>
                  <p className="font-semibold">{a.label}</p>
                  <p className="mt-1 text-[14px] text-ink-soft">{a.address}, {a.area}</p>
                  {a.is_default && <span className="mt-3 inline-block text-[12px] font-semibold text-primary">Default</span>}
                  <button onClick={() => removeAddress(a.id)} aria-label={`Remove ${a.label}`} className="absolute right-4 top-4 text-outline hover:text-primary"><Trash2 size={16} /></button>
                </div>
              ))}
              {adding ? (
                <form onSubmit={addAddress} className="grid grid-cols-1 gap-3 rounded-[22px] bg-white p-5 sm:col-span-2 sm:grid-cols-2">
                  <div><label className="label" htmlFor="al">Label</label><input id="al" name="label" required className="field" defaultValue="Home" /></div>
                  <div><label className="label" htmlFor="aa">Area</label><select id="aa" name="area" className="field">{deliveryAreas.map((a) => <option key={a}>{a}</option>)}</select></div>
                  <div className="sm:col-span-2"><label className="label" htmlFor="ad2">Building, apartment or villa</label><input id="ad2" name="address" required className="field" /></div>
                  <div className="flex gap-2"><button className="btn btn-primary">Save address</button><button type="button" onClick={() => setAdding(false)} className="btn btn-ghost">Cancel</button></div>
                </form>
              ) : (
                <button onClick={() => setAdding(true)} className="flex min-h-32 items-center justify-center rounded-[22px] border border-dashed border-primary/30 text-[15px] font-semibold text-primary">+ Add an address</button>
              )}
            </div>
          )}
          {tab === "details" && (
            <form key={me ? "loaded" : "empty"} className="grid grid-cols-1 gap-5 sm:grid-cols-2" onSubmit={saveDetails}>
              <div><label className="label" htmlFor="fn">Full name</label><input id="fn" name="name" className="field" defaultValue={me?.name ?? ""} placeholder="Your name" /></div>
              <div><label className="label" htmlFor="ph">Mobile</label><input id="ph" className="field" defaultValue={me?.phone ?? ""} placeholder="05X XXX XXXX" readOnly={apiEnabled} /></div>
              <div className="sm:col-span-2"><label className="label" htmlFor="em2">Email</label><input id="em2" name="email" type="email" className="field" defaultValue={me?.email ?? ""} placeholder="you@email.com" /></div>
              {error && <p role="alert" className="text-[14px] font-medium text-primary sm:col-span-2">{error}</p>}
              <div><button className="btn btn-primary">{saved ? "Saved" : "Save changes"}</button></div>
            </form>
          )}
        </motion.div>
      </div>
    </section>
  );
}
