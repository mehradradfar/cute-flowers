import { API_URL } from "./api";
import { localCatalog, type Catalog } from "./catalog-types";
import { localContent } from "./content";

/** Server-side: load the live catalogue from Django, falling back to the built-in one. */
export async function getCatalog(): Promise<Catalog> {
  if (!API_URL) return localCatalog;
  try {
    const res = await fetch(`${API_URL}/api/catalog`, { next: { revalidate: 60 } });
    if (!res.ok) throw new Error(String(res.status));
    const data = (await res.json()) as Catalog;
    // A product without an uploaded photo keeps a neutral placeholder.
    data.products = data.products.map((p) => ({ ...p, image: p.image || "/images/flatlay.jpg" }));
    data.content = { ...localContent, ...(data.content ?? {}) };
    return data;
  } catch (e) {
    console.error("Catalogue API unavailable, using built-in catalogue:", e);
    return localCatalog;
  }
}

export async function getProduct(slug: string) {
  return (await getCatalog()).products.find((p) => p.slug === slug);
}
