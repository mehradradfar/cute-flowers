import type { Metadata } from "next";
import { Legal } from "@/components/Legal";
import { getCatalog } from "@/lib/catalog";

export const metadata: Metadata = { title: "Terms of service" };

export default async function Terms() {
  const { content } = await getCatalog();
  return <Legal doc={content.legal.terms} />;
}
