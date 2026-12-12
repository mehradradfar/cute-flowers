// Sample catalogue used until the Django API is connected (step 4).
// Prices are in AED.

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
  type: "Bouquet" | "Box" | "Vase" | "Plant";
};

export const occasions = [
  { id: "love", label: "Love & romance" },
  { id: "birthday", label: "Birthday" },
  { id: "thank-you", label: "Thank you" },
  { id: "new-baby", label: "New baby" },
  { id: "wedding", label: "Wedding" },
  { id: "sympathy", label: "Sympathy" },
  { id: "congrats", label: "Congratulations" },
];

export const palettes = [
  { id: "blush", label: "Blush", colors: ["#f6d6d8", "#eab3b8", "#c98a93"] },
  { id: "burgundy", label: "Burgundy", colors: ["#380002", "#7a1f2b", "#b23a48"] },
  { id: "ivory", label: "Ivory & green", colors: ["#fbf7ef", "#e8e2d0", "#8fa58a"] },
  { id: "pastel", label: "Pastel garden", colors: ["#f7d9c4", "#d9c8ee", "#f3e7b3"] },
  { id: "dusty", label: "Dusty rose", colors: ["#d9b8b4", "#b98f8c", "#8c6b6a"] },
];

export const flowerTypes = [
  "Roses",
  "Peonies",
  "Ranunculus",
  "Lisianthus",
  "Tulips",
  "Calla lilies",
  "Orchids",
  "Baby's breath",
  "Hydrangea",
  "Eucalyptus",
];

const sizes = (base: number): Size[] => [
  { id: "classic", label: "Classic", stems: "15–18 stems", price: base },
  { id: "deluxe", label: "Deluxe", stems: "25–30 stems", price: Math.round(base * 1.45) },
  { id: "grand", label: "Grand", stems: "40+ stems", price: Math.round(base * 2.1) },
];

export const products: Product[] = [
  {
    slug: "blush-peony-bouquet",
    name: "Blush Peony",
    tagline: "Peonies and garden roses in burgundy wrap",
    description:
      "Soft blush peonies and David Austin–style garden roses, loosely hand-tied with eucalyptus and astilbe, then wrapped in our signature burgundy paper and satin ribbon.",
    image: "/images/blush-peony.jpg",
    price: 320,
    sizes: sizes(320),
    occasions: ["love", "birthday", "thank-you"],
    flowers: ["Peonies", "Roses", "Eucalyptus"],
    palette: "blush",
    badge: "Bestseller",
    type: "Bouquet",
  },
  {
    slug: "red-velvet-roses",
    name: "Red Velvet",
    tagline: "Long-stem red roses, timeless and bold",
    description:
      "Long-stem red roses with deep velvet petals, framed in matte black and burgundy paper. The classic way to say it.",
    image: "/images/red-roses.jpg",
    price: 380,
    sizes: sizes(380),
    occasions: ["love", "congrats"],
    flowers: ["Roses"],
    palette: "burgundy",
    badge: "Signature",
    type: "Bouquet",
  },
  {
    slug: "ivory-garden",
    name: "Ivory Garden",
    tagline: "White roses, lisianthus and fresh greens",
    description:
      "A calm, elegant mix of white roses and lisianthus with eucalyptus and ruscus, wrapped in cream paper with a burgundy ribbon.",
    image: "/images/white-garden.jpg",
    price: 290,
    sizes: sizes(290),
    occasions: ["wedding", "sympathy", "new-baby", "thank-you"],
    flowers: ["Roses", "Lisianthus", "Eucalyptus"],
    palette: "ivory",
    type: "Bouquet",
  },
  {
    slug: "dusty-rose-hatbox",
    name: "Rose Hatbox",
    tagline: "A dome of dusty-pink roses in a burgundy box",
    description:
      "Tightly arranged dusty-pink roses in our round burgundy hatbox. No vase needed, made to last and easy to gift.",
    image: "/images/rose-box.jpg",
    price: 450,
    sizes: sizes(450),
    occasions: ["love", "birthday", "congrats"],
    flowers: ["Roses"],
    palette: "dusty",
    badge: "New",
    type: "Box",
  },
  {
    slug: "pastel-meadow",
    name: "Pastel Meadow",
    tagline: "Ranunculus, sweet peas and spray roses",
    description:
      "A garden-gathered mix of peach ranunculus, lilac, sweet peas and spray roses in sheer blush wrap. Light, airy and joyful.",
    image: "/images/pastel-garden.jpg",
    price: 340,
    sizes: sizes(340),
    occasions: ["birthday", "new-baby", "thank-you"],
    flowers: ["Ranunculus", "Roses"],
    palette: "pastel",
    type: "Bouquet",
  },
  {
    slug: "white-orchid",
    name: "White Orchid",
    tagline: "Phalaenopsis in a burgundy ceramic pot",
    description:
      "A double-stem white phalaenopsis orchid, planted in moss and a matte burgundy ceramic pot. Blooms for weeks.",
    image: "/images/orchid.jpg",
    price: 395,
    sizes: [
      { id: "single", label: "Single stem", stems: "1 stem", price: 395 },
      { id: "double", label: "Double stem", stems: "2 stems", price: 545 },
    ],
    occasions: ["congrats", "thank-you", "sympathy"],
    flowers: ["Orchids"],
    palette: "ivory",
    type: "Plant",
  },
  {
    slug: "midnight-calla",
    name: "Midnight Calla",
    tagline: "Calla lilies, ranunculus and tulips in glass",
    description:
      "Burgundy calla lilies with dark ranunculus and dusty-pink tulips, arranged in a clear glass cylinder vase.",
    image: "/images/calla-vase.jpg",
    price: 420,
    sizes: sizes(420),
    occasions: ["love", "congrats"],
    flowers: ["Calla lilies", "Ranunculus", "Tulips"],
    palette: "burgundy",
    type: "Vase",
  },
  {
    slug: "cloud-nine",
    name: "Cloud Nine",
    tagline: "A cloud of baby's breath in blush wrap",
    description:
      "An abundant cloud of white gypsophila, wrapped in blush tissue and tied with burgundy satin. Simple and dreamy.",
    image: "/images/babys-breath.jpg",
    price: 240,
    sizes: sizes(240),
    occasions: ["new-baby", "birthday", "wedding"],
    flowers: ["Baby's breath"],
    palette: "ivory",
    type: "Bouquet",
  },
];

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);

export const addOns = [
  { id: "vase", label: "Glass vase", price: 75 },
  { id: "chocolate", label: "Belgian chocolates", price: 85 },
  { id: "candle", label: "Scented candle", price: 120 },
  { id: "balloon", label: "Helium balloon", price: 45 },
];

export const deliverySlots = ["9am – 12pm", "12pm – 3pm", "3pm – 6pm", "6pm – 9pm"];

export const shop = {
  name: "Cute Flowers",
  whatsapp: "050 193 3649",
  whatsappIntl: "971501933649",
  phone: "04 332 4736",
  phoneIntl: "+97143324736",
  site: "www.cuteflowers.ae",
  address: "Shop No. 9, Azizi Riviera 8, Meydan, Dubai",
  hours: "Every day, 9am – 10pm",
  deliveryFee: 35,
  freeDeliveryFrom: 400,
};

export const formatAED = (n: number) => `AED ${n.toLocaleString("en-AE")}`;
