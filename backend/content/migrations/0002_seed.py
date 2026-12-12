from django.db import migrations

SEED = {
 "faq": [
  [
   "Do you deliver on the same day?",
   "Yes. Orders placed before 6pm are delivered the same day anywhere in Dubai, in the time slot you choose at checkout."
  ],
  [
   "Which areas do you deliver to?",
   "We deliver across Dubai. For deliveries to other emirates, please contact us on WhatsApp before ordering."
  ],
  [
   "Can I choose a delivery time?",
   "You can choose a 3-hour slot: 9am–12pm, 12–3pm, 3–6pm or 6–9pm. Our driver will call the recipient if needed."
  ],
  [
   "Will the flowers look exactly like the photo?",
   "We always match the style, size and palette shown. Individual stems may vary with the season to make sure every bouquet is as fresh as possible."
  ],
  [
   "Can I add a personal message?",
   "Of course. Every order includes a free hand-written card. Add your message on the product page or at checkout."
  ],
  [
   "How do custom bouquets work?",
   "Choose a budget, then pick one way to design it: leave it entirely to our florist, choose a colour palette, or choose the flowers you love. We'll send you a photo before delivery."
  ],
  [
   "How should I care for my flowers?",
   "Trim the stems at an angle, place them in fresh cool water and change it every two days. Keep them away from direct sunlight and AC vents."
  ],
  [
   "What is your refund policy?",
   "If anything isn't right with your order, message us within 24 hours of delivery with a photo and we'll make it right with a replacement or refund."
  ]
 ],
 "terms": "## Orders\n\nBy placing an order with Cute Flowers you confirm that the details you provide are accurate. An order is confirmed once payment is received or, for cash on delivery, once we confirm it with you.\n\n## Flowers and substitutions\n\nFlowers are natural products. We match the style, size and palette of each design, but individual stems may be substituted with flowers of equal or greater value depending on season and availability.\n\n## Delivery\n\nWe deliver within Dubai in the slot you choose. If the recipient is unavailable, we will contact them and may leave the order with reception or reschedule, which may carry an extra fee.\n\n## Cancellations and refunds\n\nOrders can be cancelled free of charge up to 24 hours before delivery. If something isn't right, contact us within 24 hours of delivery with a photo and we will offer a replacement or refund.\n\n## Prices\n\nAll prices are in UAE dirhams (AED) and include VAT. Delivery fees are shown at checkout.",
 "privacy": "## What we collect\n\nWe collect the details needed to fulfil your order: your name, contact details, the recipient's name, address and phone number, and your card message.\n\n## How we use it\n\nYour information is used to prepare and deliver orders, to send order updates, and, if you opt in, to share new collections. We never sell your data.\n\n## Payments\n\nCard payments are processed by our payment provider. Cute Flowers does not store full card numbers.\n\n## Your choices\n\nYou can ask us to update or delete your personal information at any time by contacting us on WhatsApp or through the contact page.\n\n## Cookies\n\nWe use essential cookies to keep your bag and account working, and may use analytics cookies to improve the site.",
 "values": [
  [
   "Fresh, always",
   "Stems are chosen every morning and arranged to order, never pre-made."
  ],
  [
   "Soft and modern",
   "A gentle, charming style: loose hand-tied shapes, considered palettes, signature burgundy wrap."
  ],
  [
   "Made personal",
   "From a single rose to a fully custom design, every order carries a hand-written card."
  ]
 ]
}


def seed(apps, schema_editor):
    SiteContent = apps.get_model("content", "SiteContent")
    AboutValue = apps.get_model("content", "AboutValue")
    Faq = apps.get_model("content", "Faq")
    LegalPage = apps.get_model("content", "LegalPage")
    site, _ = SiteContent.objects.get_or_create(pk=1)
    if not AboutValue.objects.exists():
        for i, (t, b) in enumerate(SEED["values"]):
            AboutValue.objects.create(content=site, title=t, body=b, position=i)
    if not Faq.objects.exists():
        for i, (q, a) in enumerate(SEED["faq"]):
            Faq.objects.create(question=q, answer=a, position=i)
    LegalPage.objects.get_or_create(slug="terms", defaults={"title": "Terms of service", "body": SEED["terms"]})
    LegalPage.objects.get_or_create(slug="privacy", defaults={"title": "Privacy policy", "body": SEED["privacy"]})


class Migration(migrations.Migration):
    dependencies = [("content", "0001_initial")]
    operations = [migrations.RunPython(seed, migrations.RunPython.noop)]
