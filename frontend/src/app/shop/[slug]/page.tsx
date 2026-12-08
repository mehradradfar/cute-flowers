import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCatalog, getProduct } from "@/lib/catalog";
import { ProductView } from "./ProductView";

export async function generateStaticParams() {
  return (await getCatalog()).products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProduct(slug);
  return { title: p ? `${p.name} — ${p.tagline}` : "Flowers" };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) notFound();
  return <ProductView p={p} />;
}
