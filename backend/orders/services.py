"""Order placement: every price is computed here from the catalogue, never taken from the client."""
from datetime import date

from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from catalog.models import AddOn, CustomBudget, DeliveryArea, DeliverySlot, FlowerType, Occasion, Palette, Product, ShopSettings

from .models import Order, OrderEvent, OrderItem


def _price_product_line(line):
    try:
        product = Product.objects.get(slug=line.get("product"), is_active=True)
    except Product.DoesNotExist:
        raise ValidationError({"items": f"Unknown product: {line.get('product')}"})
    size = product.sizes.filter(code=line.get("size"), is_active=True).first()
    if not size:
        raise ValidationError({"items": f"Unknown size for {product.name}"})
    codes = list(dict.fromkeys(line.get("add_ons") or []))
    extras = list(AddOn.objects.filter(code__in=codes, is_active=True))
    if len(extras) != len(codes):
        raise ValidationError({"items": "Unknown add-on"})
    return OrderItem(
        product=product,
        name=product.name,
        size_label=f"{size.label} · {size.stems}" if size.stems else size.label,
        unit_price=size.price + sum(a.price for a in extras),
        add_ons=[a.label for a in extras],
        note=(line.get("note") or "")[:240],
    )


def _price_custom_line(line):
    c = line.get("custom") or {}
    budget = CustomBudget.objects.filter(code=c.get("budget"), is_active=True).first()
    if not budget:
        raise ValidationError({"items": "Choose a budget for the custom bouquet"})
    # One way of choosing: florist's choice, a colour palette, or flower types.
    mode = c.get("mode") or ("florist" if c.get("florist") else "palette" if c.get("palette") else "flowers")
    if mode not in ("florist", "palette", "flowers"):
        raise ValidationError({"items": "Unknown custom bouquet option"})
    palette = Palette.objects.filter(slug=c.get("palette")).first() if mode == "palette" else None
    flowers = list(FlowerType.objects.filter(name__in=c.get("flowers") or []).values_list("name", flat=True)) if mode == "flowers" else []
    if mode == "palette" and not palette:
        raise ValidationError({"items": "Choose a colour palette for the custom bouquet"})
    if mode == "flowers" and not flowers:
        raise ValidationError({"items": "Choose at least one flower for the custom bouquet"})
    florist = mode == "florist"
    occasion = Occasion.objects.filter(slug=c.get("occasion")).first()
    detail = "Florist's choice" if florist else f"{palette.label} palette" if palette else ", ".join(flowers)
    return OrderItem(
        name="Custom bouquet",
        size_label=f"{budget.label} · {detail}",
        unit_price=budget.price,
        note=(c.get("notes") or line.get("note") or "")[:240],
        custom={
            "budget": budget.label,
            "mode": mode,
            "florist": florist,
            "palette": palette.label if palette else None,
            "flowers": flowers,
            "occasion": occasion.label if occasion else None,
        },
    )


def _check_delivery(data, settings_):
    if not DeliveryArea.objects.filter(name=data["area"], is_active=True).exists():
        raise ValidationError({"area": "We don't deliver to that area yet."})
    if not DeliverySlot.objects.filter(label=data["delivery_slot"], is_active=True).exists():
        raise ValidationError({"delivery_slot": "Choose one of the delivery slots."})
    now = timezone.localtime()
    day: date = data["delivery_date"]
    if day < now.date():
        raise ValidationError({"delivery_date": "Choose today or a later date."})
    if day == now.date() and now.hour >= settings_.same_day_cutoff_hour:
        raise ValidationError({"delivery_date": "Same-day orders close at %d:00. Choose tomorrow or later." % settings_.same_day_cutoff_hour})


@transaction.atomic
def place_order(data, user=None) -> Order:
    shop = ShopSettings.load()
    _check_delivery(data, shop)
    items = []
    for line in data["items"]:
        qty = int(line.get("qty") or 1)
        if not 1 <= qty <= 20:
            raise ValidationError({"items": "Quantity must be between 1 and 20."})
        item = _price_custom_line(line) if line.get("custom") else _price_product_line(line)
        item.qty = qty
        items.append(item)
    if not items:
        raise ValidationError({"items": "Your bag is empty."})

    subtotal = sum(i.unit_price * i.qty for i in items)
    fee = shop.delivery_for(subtotal)
    method = data["payment_method"]
    order = Order.objects.create(
        user=user if user and user.is_authenticated else None,
        **{k: data[k] for k in ["sender_name", "sender_phone", "email", "recipient_name", "recipient_phone", "area", "address", "delivery_date", "delivery_slot", "payment_method"]},
        card_face=data.get("card_face", "signature"),
        card_message="" if data.get("card_face") == "none" else data.get("card_message", ""),
        payment_status=Order.PaymentStatus.ON_DELIVERY if method == Order.Payment.COD else Order.PaymentStatus.PENDING,
        subtotal=subtotal,
        delivery_fee=fee,
        total=subtotal + fee,
    )
    for item in items:
        item.order = order
    OrderItem.objects.bulk_create(items)
    OrderEvent.objects.create(order=order, status=order.status)
    return order
