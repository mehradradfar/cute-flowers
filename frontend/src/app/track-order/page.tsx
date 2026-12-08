import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/PageHeader";
import { Tracker } from "./Tracker";

export const metadata: Metadata = { title: "Track your order" };

export default function TrackPage() {
  return (
    <>
      <PageHeader eyebrow="Order tracking" title="Where are my flowers?" intro="Enter your order number from your confirmation message to see live progress." />
      <Suspense><Tracker /></Suspense>
    </>
  );
}
