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
    "badge": "Same-day delivery across the UAE",
    "title": "Designed to be unforgettable.",
    "intro": "Luxury flowers and floral gifts, hand-finished in Dubai and delivered the same day across the UAE.",
    "video": "",
    "poster": ""
  },
  "statement": "Luxury isn't just seen, it's felt. Every stem we choose and every ribbon we tie is designed to leave a lasting impression.",
  "about": {
    "title": "Luxury, felt.",
    "intro": "Cute Flowers is a luxury floral boutique in Al Merkadh, Dubai. We design statement roses, hand-tied bouquets and gift boxes for the moments that matter: love, birthdays, new arrivals, apologies, celebrations and goodbyes.",
    "story": [
      "Every arrangement is built by hand in our boutique from fresh stems, wrapped in our signature boxes and ribbons, and delivered across the UAE the same day.",
      "We believe luxury isn't only seen, it's felt. It's the weight of a hundred roses in your arms, the scent of lilies when the door opens, the card that says exactly the right thing. That's what we design for."
    ],
    "image": "/images/products/lifestyle-desert-sunset.jpg",
    "values": [
      {
        "title": "Fresh, always",
        "body": "Flowers arrive daily, and anything less than perfect never leaves the boutique."
      },
      {
        "title": "Designed, not assembled",
        "body": "Every piece is styled by a florist, never built from a template."
      },
      {
        "title": "On time, every time",
        "body": "Same-day delivery across the UAE, with express 3-hour delivery in Dubai."
      }
    ]
  },
  "contact": {
    "title": "Let's create something beautiful.",
    "intro": "Questions, custom designs or corporate orders? Message us on WhatsApp, call, or visit the boutique.",
    "instagram": "cuteflowers.ae"
  },
  "faqs": [
    {
      "q": "Do you deliver the same day?",
      "a": "Yes, across the UAE. Order by 6pm for Dubai and Sharjah, or by 2pm for Abu Dhabi and the other emirates."
    },
    {
      "q": "How much is delivery?",
      "a": "Free in Dubai on orders over AED 300, otherwise AED 25. Other emirates are AED 45. Express 3-hour delivery in Dubai is AED 35."
    },
    {
      "q": "Can I choose a delivery time?",
      "a": "Yes. Pick a 2-hour slot between 9am and 10pm at checkout."
    },
    {
      "q": "Can I add a message?",
      "a": "Yes. Every order includes a free handwritten card."
    },
    {
      "q": "Will my flowers look exactly like the photo?",
      "a": "We follow every design closely, but flowers are natural and seasonal. If a stem isn't at its best, our florists swap it for one of equal or higher value in the same palette."
    },
    {
      "q": "How do I care for my flowers?",
      "a": "Keep them away from direct sun and AC vents. For vases, trim the stems and change the water every two days. For boxes, add a little water to the foam every two days."
    },
    {
      "q": "Can I order a custom design?",
      "a": "Yes. Use \"Design your own\", or message us on WhatsApp or Instagram."
    },
    {
      "q": "Do you do corporate and event flowers?",
      "a": "Yes, including weekly office flowers, events and gifting. Contact us for a quote."
    },
    {
      "q": "Can I cancel or change my order?",
      "a": "Changes are free until the arrangement goes into production. Because flowers are perishable, we can't refund orders once delivered, but if something isn't right we'll make it right."
    }
  ],
  "legal": {
    "terms": {
      "title": "Terms of service",
      "updated": "2026-12-12",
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
          "text": "We deliver across the UAE in the slot you choose. If the recipient is unavailable, we will contact them and may leave the order with reception or reschedule, which may carry an extra fee."
        },
        {
          "heading": "Cancellations and refunds",
          "text": "Changes are free until your arrangement goes into production. Because flowers are perishable, orders can't be refunded once delivered, but if something isn't right, contact us within 24 hours with a photo and we will make it right."
        },
        {
          "heading": "Prices",
          "text": "All prices are in UAE dirhams (AED) and include VAT. Delivery fees are shown at checkout."
        }
      ]
    },
    "privacy": {
      "title": "Privacy policy",
      "updated": "2026-12-12",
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
