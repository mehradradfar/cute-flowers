import * as local from "./data";
import { localContent, type SiteContent } from "./content";

export type Budget = { id: string; label: string; min: number };

export type Catalog = {
  shop: typeof local.shop;
  products: local.Product[];
  occasions: { id: string; label: string }[];
  palettes: { id: string; label: string; colors: string[] }[];
  flowerTypes: string[];
  addOns: { id: string; label: string; price: number }[];
  deliverySlots: string[];
  deliveryAreas: string[];
  budgets: Budget[];
  content: SiteContent;
};

/** Built-in catalogue, used when no API is configured (design preview) or the API can't be reached. */
export const localCatalog: Catalog = {
  shop: local.shop,
  products: local.products,
  occasions: local.occasions,
  palettes: local.palettes,
  flowerTypes: local.flowerTypes,
  addOns: local.addOns,
  deliverySlots: local.deliverySlots,
  deliveryAreas: ["Dubai Marina", "Downtown Dubai", "Meydan", "Business Bay", "Jumeirah", "Palm Jumeirah", "Al Barsha", "Dubai Hills", "Other area in Dubai"],
  budgets: [
    { id: "b1", label: "AED 250 – 400", min: 250 },
    { id: "b2", label: "AED 400 – 600", min: 400 },
    { id: "b3", label: "AED 600 – 900", min: 600 },
    { id: "b4", label: "AED 900+", min: 900 },
  ],
  content: localContent,
};
