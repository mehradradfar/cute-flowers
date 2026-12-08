from django.contrib import admin
import re

from django.utils.html import format_html, format_html_join

from .models import AddOn, CustomBudget, DeliveryArea, DeliverySlot, FlowerType, Occasion, Palette, Product, ProductSize, ShopSettings


class SizeInline(admin.TabularInline):
    model = ProductSize
    extra = 0
    fields = ["position", "code", "label", "stems", "price", "is_active"]


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ["thumb", "name", "kind", "from_price", "badge", "is_bestseller", "is_active", "position"]
    list_display_links = ["thumb", "name"]
    list_editable = ["is_bestseller", "is_active", "position"]
    list_filter = ["is_active", "kind", "occasions", "palette"]
    search_fields = ["name", "tagline", "slug"]
    prepopulated_fields = {"slug": ["name"]}
    filter_horizontal = ["occasions", "flowers"]
    inlines = [SizeInline]

    @admin.display(description="")
    def thumb(self, obj):
        return format_html('<img src="{}" style="height:48px;width:40px;object-fit:cover;border-radius:6px">', obj.image.url) if obj.image else ""

    @admin.display(description="From (AED)")
    def from_price(self, obj):
        return obj.from_price


@admin.register(Palette)
class PaletteAdmin(admin.ModelAdmin):
    list_display = ["label", "swatches", "position"]
    list_editable = ["position"]
    prepopulated_fields = {"slug": ["label"]}

    @admin.display(description="Colours")
    def swatches(self, obj):
        hexes = [(c,) for c in obj.colors if isinstance(c, str) and re.fullmatch(r"#[0-9a-fA-F]{3,8}", c)]
        return format_html_join("", '<span style="display:inline-block;width:18px;height:18px;border-radius:50%;margin-right:4px;background:{}"></span>', hexes)


class SimpleOrdered(admin.ModelAdmin):
    list_editable = ["position"]


@admin.register(Occasion)
class OccasionAdmin(SimpleOrdered):
    list_display = ["label", "slug", "position"]
    prepopulated_fields = {"slug": ["label"]}


@admin.register(FlowerType)
class FlowerTypeAdmin(SimpleOrdered):
    list_display = ["name", "position"]


@admin.register(AddOn)
class AddOnAdmin(SimpleOrdered):
    list_display = ["label", "price", "is_active", "position"]
    list_editable = ["price", "is_active", "position"]


@admin.register(DeliverySlot)
class DeliverySlotAdmin(SimpleOrdered):
    list_display = ["label", "is_active", "position"]
    list_editable = ["is_active", "position"]


@admin.register(DeliveryArea)
class DeliveryAreaAdmin(SimpleOrdered):
    list_display = ["name", "is_active", "position"]
    list_editable = ["is_active", "position"]


@admin.register(CustomBudget)
class CustomBudgetAdmin(SimpleOrdered):
    list_display = ["label", "price", "is_active", "position"]
    list_editable = ["price", "is_active", "position"]


@admin.register(ShopSettings)
class ShopSettingsAdmin(admin.ModelAdmin):
    def has_add_permission(self, request):
        return not ShopSettings.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False
