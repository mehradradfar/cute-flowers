import type { Metadata } from "next";
import { Legal } from "@/components/Legal";
import { getCatalog } from "@/lib/catalog";

export const metadata: Metadata = { title: "Privacy policy" };

export default async function Privacy() {
  const { content } = await getCatalog();
  return <Legal doc={content.legal.privacy} />;
}
