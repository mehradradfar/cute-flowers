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
        intro="Set your budget, choose a colour palette and the flowers you love, or leave every choice to our florist. We'll create something one of a kind."
      />
      <CustomBuilder />
    </>
  );
}
