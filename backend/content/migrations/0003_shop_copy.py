from django.db import migrations

# Copy from the shop's Instagram, Google Maps listing and Drive (December 2026). Delivery terms are proposals for the shop to confirm.
DATA = {
 "site": {
  "hero_badge": "Same-day delivery across the UAE",
  "hero_title": "Designed to be unforgettable.",
  "hero_intro": "Luxury flowers and floral gifts, hand-finished in Dubai and delivered the same day across the UAE.",
  "statement": "Luxury isn't just seen, it's felt. Every stem we choose and every ribbon we tie is designed to leave a lasting impression.",
  "about_title": "Luxury, felt.",
  "about_intro": "Cute Flowers is a luxury floral boutique in Al Merkadh, Dubai. We design statement roses, hand-tied bouquets and gift boxes for the moments that matter: love, birthdays, new arrivals, apologies, celebrations and goodbyes.",
  "about_story": "Every arrangement is built by hand in our boutique from fresh stems, wrapped in our signature boxes and ribbons, and delivered across the UAE the same day.\n\nWe believe luxury isn't only seen, it's felt. It's the weight of a hundred roses in your arms, the scent of lilies when the door opens, the card that says exactly the right thing. That's what we design for.",
  "contact_title": "Let's create something beautiful.",
  "contact_intro": "Questions, custom designs or corporate orders? Message us on WhatsApp, call, or visit the boutique."
 },
 "values": [
  [
   "Fresh, always",
   "Flowers arrive daily, and anything less than perfect never leaves the boutique."
  ],
  [
   "Designed, not assembled",
   "Every piece is styled by a florist, never built from a template."
  ],
  [
   "On time, every time",
   "Same-day delivery across the UAE, with express 3-hour delivery in Dubai."
  ]
 ],
 "faq": [
  [
   "Do you deliver the same day?",
   "Yes, across the UAE. Order by 6pm for Dubai and Sharjah, or by 2pm for Abu Dhabi and the other emirates."
  ],
  [
   "How much is delivery?",
   "Free in Dubai on orders over AED 300, otherwise AED 25. Other emirates are AED 45. Express 3-hour delivery in Dubai is AED 35."
  ],
  [
   "Can I choose a delivery time?",
   "Yes. Pick a 2-hour slot between 9am and 10pm at checkout."
  ],
  [
   "Can I add a message?",
   "Yes. Every order includes a free handwritten card."
  ],
  [
   "Will my flowers look exactly like the photo?",
   "We follow every design closely, but flowers are natural and seasonal. If a stem isn't at its best, our florists swap it for one of equal or higher value in the same palette."
  ],
  [
   "How do I care for my flowers?",
   "Keep them away from direct sun and AC vents. For vases, trim the stems and change the water every two days. For boxes, add a little water to the foam every two days."
  ],
  [
   "Can I order a custom design?",
   "Yes. Use \"Design your own\", or message us on WhatsApp or Instagram."
  ],
  [
   "Do you do corporate and event flowers?",
   "Yes, including weekly office flowers, events and gifting. Contact us for a quote."
  ],
  [
   "Can I cancel or change my order?",
   "Changes are free until the arrangement goes into production. Because flowers are perishable, we can't refund orders once delivered, but if something isn't right we'll make it right."
  ]
 ],
 "terms": "## Orders\n\nBy placing an order with Cute Flowers you confirm that the details you provide are accurate. An order is confirmed once payment is received or, for cash on delivery, once we confirm it with you.\n\n## Flowers and substitutions\n\nFlowers are natural products. We match the style, size and palette of each design, but individual stems may be substituted with flowers of equal or greater value depending on season and availability.\n\n## Delivery\n\nWe deliver across the UAE in the slot you choose. If the recipient is unavailable, we will contact them and may leave the order with reception or reschedule, which may carry an extra fee.\n\n## Cancellations and refunds\n\nChanges are free until your arrangement goes into production. Because flowers are perishable, orders can't be refunded once delivered, but if something isn't right, contact us within 24 hours with a photo and we will make it right.\n\n## Prices\n\nAll prices are in UAE dirhams (AED) and include VAT. Delivery fees are shown at checkout."
}


def update(apps, schema_editor):
    SiteContent = apps.get_model("content", "SiteContent")
    AboutValue = apps.get_model("content", "AboutValue")
    Faq = apps.get_model("content", "Faq")
    LegalPage = apps.get_model("content", "LegalPage")
    site, _ = SiteContent.objects.get_or_create(pk=1)
    for k, v in DATA["site"].items():
        setattr(site, k, v)
    site.save()
    AboutValue.objects.filter(content=site).delete()
    for i, (t, b) in enumerate(DATA["values"]):
        AboutValue.objects.create(content=site, title=t, body=b, position=i)
    Faq.objects.all().delete()
    for i, (q, a) in enumerate(DATA["faq"]):
        Faq.objects.create(question=q, answer=a, position=i)
    LegalPage.objects.filter(slug="terms").update(body=DATA["terms"])


class Migration(migrations.Migration):
    dependencies = [("content", "0002_seed")]
    operations = [migrations.RunPython(update, migrations.RunPython.noop)]
