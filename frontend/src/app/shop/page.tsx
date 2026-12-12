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
        intro="Roses, boxes, baskets and statement vases. Each one is designed to be the most beautiful thing in the room, and delivered the same day across the UAE."
      />
      <Suspense fallback={<div className="container-x h-96" />}>
        <ShopGrid />
      </Suspense>
    </>
  );
}
