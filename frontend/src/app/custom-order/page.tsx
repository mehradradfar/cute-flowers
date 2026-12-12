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
        intro="Tell us the moment, and we'll design around it. Pick a budget, choose a palette or your favourite flowers, or simply leave it to our florists."
      />
      <CustomBuilder />
    </>
  );
}
