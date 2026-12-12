import secrets

from django.conf import settings
from django.db import models


def new_order_number() -> str:
    while True:
        number = f"CF-{secrets.randbelow(900000) + 100000}"
        if not Order.objects.filter(number=number).exists():
            return number


class Order(models.Model):
    class Status(models.TextChoices):
        CONFIRMED = "confirmed", "Order confirmed"
        ARRANGING = "arranging", "Being arranged"
        READY = "ready", "Ready"
        OUT = "out", "Out for delivery"
        DELIVERED = "delivered", "Delivered"
        CANCELLED = "cancelled", "Cancelled"

    class Payment(models.TextChoices):
        CARD = "card", "Card"
        APPLE = "apple", "Apple Pay"
        COD = "cod", "Cash on delivery"

    class PaymentStatus(models.TextChoices):
        PENDING = "pending", "Awaiting payment"
        PAID = "paid", "Paid"
        ON_DELIVERY = "on_delivery", "Pay on delivery"
        FAILED = "failed", "Failed"
        REFUNDED = "refunded", "Refunded"

    number = models.CharField(max_length=12, unique=True, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, related_name="orders", on_delete=models.SET_NULL)

    sender_name = models.CharField(max_length=120)
    sender_phone = models.CharField(max_length=20)
    email = models.EmailField()
    recipient_name = models.CharField(max_length=120)
    recipient_phone = models.CharField(max_length=20)
    area = models.CharField(max_length=80)
    address = models.CharField(max_length=240)
    delivery_date = models.DateField()
    delivery_slot = models.CharField(max_length=40)
    card_face = models.CharField(max_length=20, help_text="Card cover; the message is printed inside.", choices=[
        ("signature", "Signature"), ("pattern", "Logo pattern"),
        ("pattern-light", "Light pattern"), ("petal", "Petal"), ("roses", "Roses"), ("none", "No card"),
    ], default="signature")
    card_message = models.CharField(max_length=240, blank=True)

    payment_method = models.CharField(max_length=10, choices=Payment.choices)
    payment_status = models.CharField(max_length=12, choices=PaymentStatus.choices, default=PaymentStatus.PENDING)
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.CONFIRMED)
    payment_ref = models.CharField(max_length=120, blank=True, editable=False, help_text="Reference at the payment provider.")

    subtotal = models.PositiveIntegerField()
    delivery_fee = models.PositiveIntegerField()
    total = models.PositiveIntegerField()
    internal_notes = models.TextField(blank=True)
    created = models.DateTimeField(auto_now_add=True)
    updated = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created"]

    def __str__(self):
        return self.number

    def save(self, *args, **kwargs):
        if not self.number:
            self.number = new_order_number()
        super().save(*args, **kwargs)

    def set_status(self, status, note=""):
        if status != self.status:
            self.status = status
            self.save(update_fields=["status", "updated"])
            self.events.create(status=status, note=note)


class OrderItem(models.Model):
    order = models.ForeignKey(Order, related_name="items", on_delete=models.CASCADE)
    product = models.ForeignKey("catalog.Product", null=True, blank=True, on_delete=models.SET_NULL)
    name = models.CharField(max_length=120)
    size_label = models.CharField(max_length=200, blank=True)
    unit_price = models.PositiveIntegerField()
    qty = models.PositiveSmallIntegerField()
    add_ons = models.JSONField(default=list, blank=True)
    note = models.CharField(max_length=240, blank=True)
    custom = models.JSONField(null=True, blank=True, help_text="Custom bouquet choices (budget, palette, flowers, occasion).")

    @property
    def line_total(self):
        return self.unit_price * self.qty

    def __str__(self):
        return f"{self.qty} × {self.name}"


class OrderEvent(models.Model):
    order = models.ForeignKey(Order, related_name="events", on_delete=models.CASCADE)
    status = models.CharField(max_length=12, choices=Order.Status.choices)
    note = models.CharField(max_length=200, blank=True)
    at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["at", "id"]
