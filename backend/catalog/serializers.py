from rest_framework import serializers

from .models import AddOn, CustomBudget, Occasion, Palette, Product, ShopSettings


def image_url(request, field):
    if not field:
        return ""
    url = field.url
    return request.build_absolute_uri(url) if request else url


class ProductSerializer(serializers.ModelSerializer):
    """Matches the front end's Product type."""

    image = serializers.SerializerMethodField()
    price = serializers.SerializerMethodField()
    sizes = serializers.SerializerMethodField()
    occasions = serializers.SlugRelatedField(many=True, read_only=True, slug_field="slug")
    flowers = serializers.SlugRelatedField(many=True, read_only=True, slug_field="name")
    palette = serializers.SlugRelatedField(read_only=True, slug_field="slug")
    type = serializers.CharField(source="kind")
    gallery = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = ["slug", "name", "tagline", "description", "image", "gallery", "price", "sizes", "occasions", "flowers", "palette", "badge", "type", "is_bestseller"]

    def _sizes(self, obj):
        return [s for s in obj.sizes.all() if s.is_active]

    def get_image(self, obj):
        return image_url(self.context.get("request"), obj.image)

    def get_gallery(self, obj):
        req = self.context.get("request")
        return [{"src": image_url(req, g.image), "alt": g.alt} for g in obj.gallery.all()]

    def get_price(self, obj):
        sizes = self._sizes(obj)
        return min(s.price for s in sizes) if sizes else 0

    def get_sizes(self, obj):
        return [{"id": s.code, "label": s.label, "stems": s.stems, "price": s.price} for s in self._sizes(obj)]

    def to_representation(self, obj):
        data = super().to_representation(obj)
        if not data["badge"]:
            data.pop("badge")
        return data


class OccasionSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source="slug")

    class Meta:
        model = Occasion
        fields = ["id", "label"]


class PaletteSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source="slug")

    class Meta:
        model = Palette
        fields = ["id", "label", "colors"]


class AddOnSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source="code")

    class Meta:
        model = AddOn
        fields = ["id", "label", "price"]


class BudgetSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source="code")
    min = serializers.IntegerField(source="price")

    class Meta:
        model = CustomBudget
        fields = ["id", "label", "min"]


class ShopSerializer(serializers.ModelSerializer):
    whatsappIntl = serializers.CharField(source="whatsapp_intl")
    phoneIntl = serializers.CharField(source="phone_intl")
    deliveryFee = serializers.IntegerField(source="delivery_fee")
    freeDeliveryFrom = serializers.IntegerField(source="free_delivery_from")

    class Meta:
        model = ShopSettings
        fields = ["name", "whatsapp", "whatsappIntl", "phone", "phoneIntl", "site", "address", "hours", "deliveryFee", "freeDeliveryFrom"]
