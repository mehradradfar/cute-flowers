import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentReturn } from "./PaymentReturn";

export const metadata: Metadata = { title: "Payment", robots: { index: false } };

export default function PaymentReturnPage() {
  return (
    <Suspense fallback={<div className="min-h-[60svh]" />}>
      <PaymentReturn />
    </Suspense>
  );
}
