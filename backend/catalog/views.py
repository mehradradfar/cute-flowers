from django.shortcuts import get_object_or_404
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import AddOn, CustomBudget, DeliveryArea, DeliverySlot, FlowerType, Occasion, Palette, Product, ShopSettings
from content.serializers import site_content
from .serializers import AddOnSerializer, BudgetSerializer, OccasionSerializer, PaletteSerializer, ProductSerializer, ShopSerializer


def active_products():
    return Product.objects.filter(is_active=True).select_related("palette").prefetch_related("sizes", "occasions", "flowers", "gallery")


@api_view(["GET"])
def catalog(request):
    """Everything the storefront needs in one request."""
    ctx = {"request": request}
    return Response({
        "shop": ShopSerializer(ShopSettings.load()).data,
        "products": ProductSerializer(active_products(), many=True, context=ctx).data,
        "occasions": OccasionSerializer(Occasion.objects.all(), many=True).data,
        "palettes": PaletteSerializer(Palette.objects.all(), many=True).data,
        "flowerTypes": list(FlowerType.objects.values_list("name", flat=True)),
        "addOns": AddOnSerializer(AddOn.objects.filter(is_active=True), many=True).data,
        "deliverySlots": list(DeliverySlot.objects.filter(is_active=True).values_list("label", flat=True)),
        "deliveryAreas": list(DeliveryArea.objects.filter(is_active=True).values_list("name", flat=True)),
        "budgets": BudgetSerializer(CustomBudget.objects.filter(is_active=True), many=True).data,
        "content": site_content(request),
    })


@api_view(["GET"])
def product_detail(request, slug):
    return Response(ProductSerializer(get_object_or_404(active_products(), slug=slug), context={"request": request}).data)
