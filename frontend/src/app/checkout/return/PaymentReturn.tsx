"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import { formatAED } from "@/lib/data";
import { OrderReceipt, type Receipt } from "../OrderReceipt";

type Verify = { number: string; paid: boolean; payment_status: string; total: number };

/** Where the payment page sends the customer back to. Confirms the payment with the shop, then shows the receipt. */
export function PaymentReturn() {
  const params = useSearchParams();
  const number = (params.get("order") ?? "").toUpperCase();
  const cancelled = params.get("cancelled") === "1";
  const ref = params.get("ref") ?? undefined;
  const [state, setState] = useState<{ v?: Verify; error?: string }>({});
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    if (!number) return;
    api<Verify>(`orders/${number}/payment/verify`, { body: { ref } })
      .then((v) => setState({ v }))
      .catch((e) => setState({ error: e instanceof Error ? e.message : "We couldn't check your payment." }));
  }, [number, ref]);

  const retry = async () => {
    setRetrying(true);
    try {
      const { payment_url } = await api<{ payment_url: string | null }>(`orders/${number}/payment/retry`, { body: {} });
      if (payment_url) window.location.href = payment_url;
      else setRetrying(false);
    } catch {
      setRetrying(false);
    }
  };

  if (state.v?.paid) {
    const saved = typeof window !== "undefined" ? sessionStorage.getItem(`cf-receipt-${number}`) : null;
    if (saved) {
      const r: Receipt = { ...JSON.parse(saved), payment: "paid" };
      return <OrderReceipt r={r} />;
    }
  }

  return (
    <section className="container-x flex min-h-[70svh] flex-col items-center justify-center pb-20 pt-32 text-center">
      {!state.v && !state.error && (
        <>
          <Loader2 className="animate-spin text-primary" size={28} />
          <p className="mt-4 text-[15px] text-ink-soft">Checking your payment…</p>
        </>
      )}
      {state.v?.paid && (
        <>
          <p className="eyebrow">Order {state.v.number}</p>
          <h1 className="h-display mt-3 text-[clamp(40px,6vw,72px)] text-primary">Thank you, it&apos;s paid</h1>
          <p className="mt-4 max-w-md text-[15px] text-ink-soft">We received {formatAED(state.v.total)} and emailed your receipt. You can follow your flowers on the tracking page.</p>
          <Link href="/track-order" className="btn btn-primary mt-8 h-12">Track my order</Link>
        </>
      )}
      {(state.error || (state.v && !state.v.paid)) && (
        <>
          <p className="eyebrow">Order {number}</p>
          <h1 className="h-display mt-3 text-[clamp(38px,6vw,64px)] text-primary">{cancelled ? "Payment cancelled" : "Payment not completed"}</h1>
          <p className="mt-4 max-w-md text-[15px] text-ink-soft">
            Your order is saved but not paid yet, so we haven&apos;t started arranging it. Try again, or message us on WhatsApp and we&apos;ll help.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button onClick={retry} disabled={retrying} className="btn btn-primary h-12 disabled:opacity-60">{retrying ? "Opening…" : "Try payment again"}</button>
            <Link href="/contact" className="btn btn-ghost h-12">Contact us</Link>
          </div>
        </>
      )}
    </section>
  );
}
