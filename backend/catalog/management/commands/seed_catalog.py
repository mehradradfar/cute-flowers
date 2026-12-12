"""Load the launch catalogue (products, sizes, palettes, add-ons, slots, areas, budgets). Safe to run again."""
import json
from pathlib import Path

from django.core.files import File
from django.core.management.base import BaseCommand
from django.db import transaction

from catalog.models import AddOn, CustomBudget, DeliveryArea, DeliverySlot, FlowerType, Occasion, Palette, Product, ProductSize, ShopSettings

FIXTURE = Path(__file__).resolve().parents[2] / "fixtures" / "seed.json"


class Command(BaseCommand):
    help = __doc__

    def add_arguments(self, parser):
        parser.add_argument("--images", help="Folder holding the product images (e.g. ../frontend/public/images)")

    @transaction.atomic
    def handle(self, *args, images=None, **opts):
        data = json.loads(FIXTURE.read_text())
        ShopSettings.load()
        for i, o in enumerate(data["occasions"]):
            Occasion.objects.update_or_create(slug=o["id"], defaults={"label": o["label"], "position": i})
        for i, p in enumerate(data["palettes"]):
            Palette.objects.update_or_create(slug=p["id"], defaults={"label": p["label"], "colors": p["colors"], "position": i})
        for i, name in enumerate(data["flowerTypes"]):
            FlowerType.objects.update_or_create(name=name, defaults={"position": i})
        for i, a in enumerate(data["addOns"]):
            AddOn.objects.update_or_create(code=a["id"], defaults={"label": a["label"], "price": a["price"], "position": i})
        for i, s in enumerate(data["deliverySlots"]):
            DeliverySlot.objects.update_or_create(label=s, defaults={"position": i})
        for i, s in enumerate(data["deliveryAreas"]):
            DeliveryArea.objects.update_or_create(name=s, defaults={"position": i})
        for i, b in enumerate(data["budgets"]):
            CustomBudget.objects.update_or_create(code=b["id"], defaults={"label": b["label"], "price": b["min"], "position": i})

        img_dir = Path(images).resolve() if images else None
        for i, p in enumerate(data["products"]):
            product, _ = Product.objects.update_or_create(slug=p["slug"], defaults={
                "name": p["name"], "tagline": p["tagline"], "description": p["description"], "kind": p["type"],
                "badge": p.get("badge", ""), "is_bestseller": p.get("badge") == "Bestseller" or i < 4,
                "palette": Palette.objects.filter(slug=p["palette"]).first(), "position": i,
            })
            product.occasions.set(Occasion.objects.filter(slug__in=p["occasions"]))
            product.flowers.set(FlowerType.objects.filter(name__in=p["flowers"]))
            for j, s in enumerate(p["sizes"]):
                ProductSize.objects.update_or_create(product=product, code=s["id"], defaults={"label": s["label"], "stems": s["stems"], "price": s["price"], "position": j})
            if img_dir and not product.image:
                src = img_dir / p["image"].removeprefix("/images/")
                if src.exists():
                    with src.open("rb") as f:
                        product.image.save(src.name, File(f), save=True)
        Product.objects.exclude(slug__in=[p["slug"] for p in data["products"]]).update(is_active=False)
        self.stdout.write(self.style.SUCCESS(f"Catalogue ready: {Product.objects.count()} products."))
