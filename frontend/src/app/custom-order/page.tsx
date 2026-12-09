import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { CustomBuilder } from "./CustomBuilder";

export const metadata: Metadata = { title: "Design a custom bouquet" };

export default function CustomOrderPage() {
  return (
    <>
      <PageHeader
        eyebrow="Custom bouquet"
        title="Designed around you"
        intro="Set your budget, then leave it to our florist, pick a colour palette, or pick the flowers you love. We'll create something one of a kind."
      />
      <CustomBuilder />
    </>
  );
}
