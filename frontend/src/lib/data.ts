// Built-in catalogue (from catalog.json, shared with the back end seed). Used until the API is connected.
// Prices are in AED and are proposals the shop still has to confirm.

import catalog from "./catalog.json";

export type Size = { id: string; label: string; stems: string; price: number };

export type Product = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  image: string;
  gallery?: { src: string; alt: string }[];
  price: number; // from-price (smallest size)
  sizes: Size[];
  occasions: string[];
  flowers: string[];
  palette: string; // palette id
  badge?: string;
  type: "Bouquet" | "Box" | "Basket" | "Vase" | "Plant";
};

export const occasions = catalog.occasions;
export const palettes = catalog.palettes;
export const flowerTypes = catalog.flowerTypes;
export const products = catalog.products as Product[];

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);

export const addOns = catalog.addOns;

export const deliverySlots = catalog.deliverySlots;

export const shop = {
  name: "Cute Flowers",
  whatsapp: "050 193 3649",
  whatsappIntl: "971501933649",
  phone: "+971 50 193 3649",
  phoneIntl: "+971501933649",
  site: "www.cuteflowers.ae",
  address: "Al Merkadh, Dubai, UAE",
  hours: "Every day, 9am – 10pm",
  deliveryFee: 25,
  freeDeliveryFrom: 300,
};

export const formatAED = (n: number) => `AED ${n.toLocaleString("en-AE")}`;
