import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/PageHeader";
import { ShopGrid } from "./ShopGrid";

export const metadata: Metadata = { title: "Shop flowers" };

export default function ShopPage() {
  return (
    <>
      <PageHeader
        eyebrow="The collection"
        title="Fresh flowers, beautifully made"
        intro="Hand-tied bouquets, hatboxes, vases and plants. Every order is made fresh in our Meydan boutique and delivered across Dubai."
      />
      <Suspense fallback={<div className="container-x h-96" />}>
        <ShopGrid />
      </Suspense>
    </>
  );
}
