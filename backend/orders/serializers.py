from rest_framework import serializers

from .models import Order, OrderEvent, OrderItem


class OrderLineIn(serializers.Serializer):
    product = serializers.SlugField(required=False)
    size = serializers.SlugField(required=False)
    qty = serializers.IntegerField(min_value=1, max_value=20, default=1)
    add_ons = serializers.ListField(child=serializers.SlugField(), required=False, default=list)
    note = serializers.CharField(max_length=240, required=False, allow_blank=True)
    custom = serializers.DictField(required=False)

    def validate(self, attrs):
        if not attrs.get("custom") and not (attrs.get("product") and attrs.get("size")):
            raise serializers.ValidationError("Each item needs a product and size, or custom choices.")
        return attrs


class OrderIn(serializers.Serializer):
    sender_name = serializers.CharField(max_length=120)
    sender_phone = serializers.CharField(max_length=20)
    email = serializers.EmailField()
    recipient_name = serializers.CharField(max_length=120)
    recipient_phone = serializers.CharField(max_length=20)
    area = serializers.CharField(max_length=80)
    address = serializers.CharField(max_length=240)
    delivery_date = serializers.DateField()
    delivery_slot = serializers.CharField(max_length=40)
    card_face = serializers.ChoiceField(choices=["signature", "framed", "pattern", "pattern-light", "petal", "roses", "none"], default="signature")
    card_message = serializers.CharField(max_length=240, required=False, allow_blank=True, default="")
    payment_method = serializers.ChoiceField(choices=Order.Payment.choices)
    items = OrderLineIn(many=True, allow_empty=False)


class OrderItemOut(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = ["name", "size_label", "unit_price", "qty", "add_ons", "note", "custom", "line_total"]


class EventOut(serializers.ModelSerializer):
    label = serializers.CharField(source="get_status_display")

    class Meta:
        model = OrderEvent
        fields = ["status", "label", "note", "at"]


class OrderOut(serializers.ModelSerializer):
    items = OrderItemOut(many=True)
    status_label = serializers.CharField(source="get_status_display")
    payment_status_label = serializers.CharField(source="get_payment_status_display")
    image = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = ["number", "created", "status", "status_label", "payment_method", "payment_status", "payment_status_label",
                  "recipient_name", "area", "address", "delivery_date", "delivery_slot", "card_face", "card_message",
                  "subtotal", "delivery_fee", "total", "items", "image"]

    def get_image(self, obj):
        item = next((i for i in obj.items.all() if i.product_id and i.product.image), None)
        if not item:
            return ""
        req = self.context.get("request")
        return req.build_absolute_uri(item.product.image.url) if req else item.product.image.url


class TrackOut(serializers.ModelSerializer):
    """Public tracking: status only, no names, phones or addresses."""

    status_label = serializers.CharField(source="get_status_display")
    events = EventOut(many=True)

    class Meta:
        model = Order
        fields = ["number", "status", "status_label", "delivery_date", "delivery_slot", "events"]
