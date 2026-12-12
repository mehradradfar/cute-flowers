import * as local from "./data";
import catalogJson from "./catalog.json";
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
  deliveryAreas: catalogJson.deliveryAreas,
  budgets: catalogJson.budgets,
  content: localContent,
};
