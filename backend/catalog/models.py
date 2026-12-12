from django.core.exceptions import ValidationError
from django.db import models


class Ordered(models.Model):
    position = models.PositiveIntegerField(default=0, help_text="Lower numbers show first.")

    class Meta:
        abstract = True
        ordering = ["position", "id"]


class Occasion(Ordered):
    slug = models.SlugField(unique=True)
    label = models.CharField(max_length=80)

    class Meta(Ordered.Meta):
        pass

    def __str__(self):
        return self.label


class Palette(Ordered):
    slug = models.SlugField(unique=True)
    label = models.CharField(max_length=80)
    colors = models.JSONField(default=list, help_text='Hex colours, e.g. ["#f6d6d8", "#eab3b8", "#c98a93"]')

    class Meta(Ordered.Meta):
        pass

    def __str__(self):
        return self.label


class FlowerType(Ordered):
    name = models.CharField(max_length=80, unique=True)

    class Meta(Ordered.Meta):
        pass

    def __str__(self):
        return self.name


class Product(Ordered):
    class Kind(models.TextChoices):
        BOUQUET = "Bouquet"
        BOX = "Box"
        BASKET = "Basket"
        VASE = "Vase"
        PLANT = "Plant"

    slug = models.SlugField(unique=True)
    name = models.CharField(max_length=120)
    tagline = models.CharField(max_length=200, blank=True)
    description = models.TextField(blank=True)
    image = models.ImageField(upload_to="products/", blank=True)
    kind = models.CharField(max_length=20, choices=Kind.choices, default=Kind.BOUQUET)
    palette = models.ForeignKey(Palette, null=True, blank=True, on_delete=models.SET_NULL)
    occasions = models.ManyToManyField(Occasion, blank=True)
    flowers = models.ManyToManyField(FlowerType, blank=True)
    badge = models.CharField(max_length=40, blank=True, help_text="Short label such as Bestseller or New.")
    is_active = models.BooleanField(default=True)
    is_bestseller = models.BooleanField(default=False)
    created = models.DateTimeField(auto_now_add=True)
    updated = models.DateTimeField(auto_now=True)

    class Meta(Ordered.Meta):
        pass

    def __str__(self):
        return self.name

    @property
    def from_price(self):
        prices = [s.price for s in self.sizes.all()]
        return min(prices) if prices else 0


class ProductImage(Ordered):
    """Extra photos for the product page gallery (the main photo is on the product)."""

    product = models.ForeignKey(Product, related_name="gallery", on_delete=models.CASCADE)
    image = models.ImageField(upload_to="products/")
    alt = models.CharField("Description", max_length=120, blank=True, help_text="What the photo shows, for screen readers.")

    class Meta(Ordered.Meta):
        verbose_name = "Extra photo"

    def __str__(self):
        return f"{self.product} photo"


class ProductSize(Ordered):
    product = models.ForeignKey(Product, related_name="sizes", on_delete=models.CASCADE)
    code = models.SlugField(help_text="Stable id, e.g. classic, deluxe.")
    label = models.CharField(max_length=60)
    stems = models.CharField(max_length=60, blank=True)
    price = models.PositiveIntegerField(help_text="AED")
    is_active = models.BooleanField(default=True)

    class Meta(Ordered.Meta):
        constraints = [models.UniqueConstraint(fields=["product", "code"], name="unique_size_code")]

    def __str__(self):
        return f"{self.product} · {self.label}"


class AddOn(Ordered):
    code = models.SlugField(unique=True)
    label = models.CharField(max_length=80)
    price = models.PositiveIntegerField(help_text="AED")
    is_active = models.BooleanField(default=True)

    class Meta(Ordered.Meta):
        pass

    def __str__(self):
        return f"{self.label} (AED {self.price})"


class DeliverySlot(Ordered):
    label = models.CharField(max_length=40, unique=True)
    is_active = models.BooleanField(default=True)

    class Meta(Ordered.Meta):
        pass

    def __str__(self):
        return self.label


class DeliveryArea(Ordered):
    name = models.CharField(max_length=80, unique=True)
    is_active = models.BooleanField(default=True)

    class Meta(Ordered.Meta):
        pass

    def __str__(self):
        return self.name


class CustomBudget(Ordered):
    code = models.SlugField(unique=True)
    label = models.CharField(max_length=60)
    price = models.PositiveIntegerField(help_text="AED charged for a custom bouquet in this range (usually the minimum).")
    is_active = models.BooleanField(default=True)

    class Meta(Ordered.Meta):
        pass

    def __str__(self):
        return self.label


class ShopSettings(models.Model):
    """Single row of shop-wide settings, editable in the admin."""

    name = models.CharField(max_length=80, default="Cute Flowers")
    phone = models.CharField(max_length=40, default="+971 50 193 3649")
    phone_intl = models.CharField(max_length=40, default="+971501933649")
    whatsapp = models.CharField(max_length=40, default="050 193 3649")
    whatsapp_intl = models.CharField(max_length=40, default="971501933649")
    site = models.CharField(max_length=80, default="www.cuteflowers.ae")
    address = models.CharField(max_length=200, default="Al Merkadh, Dubai, UAE")
    hours = models.CharField(max_length=80, default="Every day, 9am – 10pm")
    email = models.EmailField(blank=True, help_text="Public contact email, optional.")
    delivery_fee = models.PositiveIntegerField(default=25, help_text="AED")
    free_delivery_from = models.PositiveIntegerField(default=300, help_text="AED subtotal for free delivery")
    same_day_cutoff_hour = models.PositiveSmallIntegerField(default=16, help_text="Orders after this hour (Dubai time) can't be delivered today.")

    class Meta:
        verbose_name = verbose_name_plural = "Shop settings"

    def __str__(self):
        return "Shop settings"

    def clean(self):
        if not self.pk and ShopSettings.objects.exists():
            raise ValidationError("There is already a shop settings row; edit it instead.")

    @classmethod
    def load(cls):
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj

    def delivery_for(self, subtotal):
        return 0 if subtotal == 0 or subtotal >= self.free_delivery_from else self.delivery_fee
