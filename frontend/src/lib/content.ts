/** Editable website copy. The live site reads it from the CMS; this built-in copy is the fallback. */
export type LegalDoc = { title: string; updated: string; sections: { heading: string; text: string }[] };

export type SiteContent = {
  announcement: string;
  hero: { badge: string; title: string; intro: string; video: string; poster: string };
  statement: string;
  about: { title: string; intro: string; story: string[]; image: string; values: { title: string; body: string }[] };
  contact: { title: string; intro: string; instagram: string };
  faqs: { q: string; a: string }[];
  legal: Record<"terms" | "privacy", LegalDoc>;
};

export const localContent: SiteContent = {
  "announcement": "",
  "hero": {
    "badge": "Same-day delivery across Dubai",
    "title": "Flowers that say it beautifully",
    "intro": "Fresh bouquets and elegant arrangements, hand-tied in our Meydan boutique for every moment worth remembering.",
    "video": "",
    "poster": ""
  },
  "statement": "We believe flowers are a language of their own. Every stem we choose and every ribbon we tie is a way of saying what words cannot.",
  "about": {
    "title": "Delivering happiness through flowers",
    "intro": "Cute Flowers is a boutique flower shop in Meydan, Dubai, specialising in fresh flowers, elegant bouquets and customised floral arrangements for everyday moments and special occasions.",
    "story": [
      "We started Cute Flowers with one simple idea: flowers should make people happy, from the moment they are ordered to long after they are delivered.",
      "That's why our boutique is designed around craft. Our florists hand-select every stem, compose each bouquet by hand and finish it in our signature burgundy wrap, so it feels as special to receive as it was to send.",
      "Whether it's a birthday, a thank-you, a new arrival or just because, we're here to help you say it beautifully."
    ],
    "image": "",
    "values": [
      {
        "title": "Fresh, always",
        "body": "Stems are chosen every morning and arranged to order, never pre-made."
      },
      {
        "title": "Soft and modern",
        "body": "A gentle, charming style: loose hand-tied shapes, considered palettes, signature burgundy wrap."
      },
      {
        "title": "Made personal",
        "body": "From a single rose to a fully custom design, every order carries a hand-written card."
      }
    ]
  },
  "contact": {
    "title": "We'd love to hear from you",
    "intro": "Visit the boutique in Meydan, message us on WhatsApp for the fastest reply, or send a note below.",
    "instagram": "cuteflowers.ae"
  },
  "faqs": [
    {
      "q": "Do you deliver on the same day?",
      "a": "Yes. Orders placed before 6pm are delivered the same day anywhere in Dubai, in the time slot you choose at checkout."
    },
    {
      "q": "Which areas do you deliver to?",
      "a": "We deliver across Dubai. For deliveries to other emirates, please contact us on WhatsApp before ordering."
    },
    {
      "q": "Can I choose a delivery time?",
      "a": "You can choose a 3-hour slot: 9am–12pm, 12–3pm, 3–6pm or 6–9pm. Our driver will call the recipient if needed."
    },
    {
      "q": "Will the flowers look exactly like the photo?",
      "a": "We always match the style, size and palette shown. Individual stems may vary with the season to make sure every bouquet is as fresh as possible."
    },
    {
      "q": "Can I add a personal message?",
      "a": "Of course. Every order includes a free hand-written card. Add your message on the product page or at checkout."
    },
    {
      "q": "How do custom bouquets work?",
      "a": "Choose a budget, then pick one way to design it: leave it entirely to our florist, choose a colour palette, or choose the flowers you love. We'll send you a photo before delivery."
    },
    {
      "q": "How should I care for my flowers?",
      "a": "Trim the stems at an angle, place them in fresh cool water and change it every two days. Keep them away from direct sunlight and AC vents."
    },
    {
      "q": "What is your refund policy?",
      "a": "If anything isn't right with your order, message us within 24 hours of delivery with a photo and we'll make it right with a replacement or refund."
    }
  ],
  "legal": {
    "terms": {
      "title": "Terms of service",
      "updated": "2026-12-01",
      "sections": [
        {
          "heading": "Orders",
          "text": "By placing an order with Cute Flowers you confirm that the details you provide are accurate. An order is confirmed once payment is received or, for cash on delivery, once we confirm it with you."
        },
        {
          "heading": "Flowers and substitutions",
          "text": "Flowers are natural products. We match the style, size and palette of each design, but individual stems may be substituted with flowers of equal or greater value depending on season and availability."
        },
        {
          "heading": "Delivery",
          "text": "We deliver within Dubai in the slot you choose. If the recipient is unavailable, we will contact them and may leave the order with reception or reschedule, which may carry an extra fee."
        },
        {
          "heading": "Cancellations and refunds",
          "text": "Orders can be cancelled free of charge up to 24 hours before delivery. If something isn't right, contact us within 24 hours of delivery with a photo and we will offer a replacement or refund."
        },
        {
          "heading": "Prices",
          "text": "All prices are in UAE dirhams (AED) and include VAT. Delivery fees are shown at checkout."
        }
      ]
    },
    "privacy": {
      "title": "Privacy policy",
      "updated": "2026-12-01",
      "sections": [
        {
          "heading": "What we collect",
          "text": "We collect the details needed to fulfil your order: your name, contact details, the recipient's name, address and phone number, and your card message."
        },
        {
          "heading": "How we use it",
          "text": "Your information is used to prepare and deliver orders, to send order updates, and, if you opt in, to share new collections. We never sell your data."
        },
        {
          "heading": "Payments",
          "text": "Card payments are processed by our payment provider. Cute Flowers does not store full card numbers."
        },
        {
          "heading": "Your choices",
          "text": "You can ask us to update or delete your personal information at any time by contacting us on WhatsApp or through the contact page."
        },
        {
          "heading": "Cookies",
          "text": "We use essential cookies to keep your bag and account working, and may use analytics cookies to improve the site."
        }
      ]
    }
  }
};
