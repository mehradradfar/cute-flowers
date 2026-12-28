import re

from django.contrib import admin
from django.utils.html import format_html, format_html_join
from unfold.admin import ModelAdmin, StackedInline, TabularInline
from unfold.decorators import action, display

from .models import AddOn, CustomBudget, DeliveryArea, DeliverySlot, FlowerType, Occasion, Palette, Product, ProductImage, ProductSize, ShopSettings


class SizeInline(TabularInline):
    model = ProductSize
    extra = 0
    fields = ["label", "stems", "price", "code", "is_active", "position"]
    verbose_name = "Size / variant"
    verbose_name_plural = "Sizes & prices (AED)"
    tab = True


class GalleryInline(TabularInline):
    model = ProductImage
    extra = 0
    fields = ["preview", "image", "alt", "position"]
    readonly_fields = ["preview"]
    tab = True

    @admin.display(description="")
    def preview(self, obj):
        return format_html('<img src="{}" style="height:64px;width:52px;object-fit:cover;border-radius:8px">', obj.image.url) if obj and obj.image else ""


@admin.register(Product)
class ProductAdmin(ModelAdmin):
    list_display = ["thumb", "title", "kind", "from_price", "label", "is_bestseller", "is_active", "position"]
    list_display_links = ["thumb", "title"]
    list_filter = ["is_active", "kind", "occasions", "palette"]
    list_per_page = 60
    actions = ["show_on_site", "hide_from_site", "mark_bestseller", "unmark_bestseller"]
    list_filter_submit = True
    search_fields = ["name", "tagline", "slug"]
    prepopulated_fields = {"slug": ["name"]}
    filter_horizontal = ["occasions", "flowers"]
    inlines = [SizeInline, GalleryInline]
    warn_unsaved_form = True
    fieldsets = [
        ("Product", {"fields": ["name", "tagline", "description", "image", "kind", "badge"]}),
        ("Where it shows", {"fields": ["occasions", "palette", "flowers", "is_bestseller", "is_active", "position"], "classes": ["tab"]}),
        ("Web address", {"fields": ["slug"], "classes": ["tab"]}),
    ]

    def changelist_view(self, request, extra_context=None):
        everything = Product.objects.all()
        extra_context = {**(extra_context or {}), "product_counts": {
            "all": everything.count(), "live": everything.filter(is_active=True).count(), "hidden": everything.filter(is_active=False).count(),
        }}
        return super().changelist_view(request, extra_context)

    @action(description="Show on the website")
    def show_on_site(self, request, queryset):
        self.message_user(request, f"{queryset.update(is_active=True)} product(s) now on the website.")

    @action(description="Hide from the website")
    def hide_from_site(self, request, queryset):
        self.message_user(request, f"{queryset.update(is_active=False)} product(s) hidden.")

    @action(description="Mark as bestseller")
    def mark_bestseller(self, request, queryset):
        self.message_user(request, f"{queryset.update(is_bestseller=True)} product(s) marked as bestseller.")

    @action(description="Remove bestseller mark")
    def unmark_bestseller(self, request, queryset):
        self.message_user(request, f"{queryset.update(is_bestseller=False)} product(s) no longer bestsellers.")

    @display(description="")
    def thumb(self, obj):
        return format_html('<img src="{}" style="height:52px;width:42px;object-fit:cover;border-radius:8px">', obj.image.url) if obj.image else ""

    @display(description="Product", header=True)
    def title(self, obj):
        return obj.name, obj.tagline

    @display(description="From")
    def from_price(self, obj):
        return f"AED {obj.from_price}"

    @display(description="Badge", label=True)
    def label(self, obj):
        return obj.badge or None


@admin.register(Palette)
class PaletteAdmin(ModelAdmin):
    list_display = ["label", "swatches", "position"]
    list_editable = ["position"]
    prepopulated_fields = {"slug": ["label"]}

    @display(description="Colours")
    def swatches(self, obj):
        hexes = [(c,) for c in obj.colors if isinstance(c, str) and re.fullmatch(r"#[0-9a-fA-F]{3,8}", c)]
        return format_html_join("", '<span style="display:inline-block;width:18px;height:18px;border-radius:50%;margin-right:4px;background:{}"></span>', hexes)


class SimpleOrdered(ModelAdmin):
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
    prepopulated_fields = {"code": ["label"]}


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
    prepopulated_fields = {"code": ["label"]}


@admin.register(ShopSettings)
class ShopSettingsAdmin(ModelAdmin):
    fieldsets = [
        ("Contact details", {"fields": ["name", "address", "hours", "phone", "phone_intl", "whatsapp", "whatsapp_intl", "email", "site"]}),
        ("Delivery", {"fields": ["delivery_fee", "free_delivery_from", "same_day_cutoff_hour"]}),
    ]

    def has_add_permission(self, request):
        return not ShopSettings.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False

    def changelist_view(self, request, extra_context=None):
        from django.shortcuts import redirect

        return redirect("admin:catalog_shopsettings_change", ShopSettings.load().pk)
