from django.contrib import admin, messages

from .models import Order, OrderEvent, OrderItem


class ItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ["name", "size_label", "unit_price", "qty", "add_ons", "note", "custom"]
    exclude = ["product"]
    can_delete = False

    def has_add_permission(self, request, obj=None):
        return False


class EventInline(admin.TabularInline):
    model = OrderEvent
    extra = 0
    readonly_fields = ["status", "note", "at"]
    can_delete = False

    def has_add_permission(self, request, obj=None):
        return False


def _status_action(status):
    def action(modeladmin, request, queryset):
        for order in queryset:
            order.set_status(status)
        messages.success(request, f"{queryset.count()} order(s) marked “{Order.Status(status).label}”.")

    action.__name__ = f"mark_{status}"
    action.short_description = f"Mark as: {Order.Status(status).label}"
    return action


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ["number", "created", "recipient_name", "area", "delivery_date", "delivery_slot", "total", "payment_status", "status"]
    list_filter = ["status", "payment_status", "delivery_date", "area", "payment_method"]
    search_fields = ["number", "sender_name", "sender_phone", "email", "recipient_name", "recipient_phone"]
    date_hierarchy = "delivery_date"
    readonly_fields = ["number", "created", "updated", "subtotal", "delivery_fee", "total", "user"]
    inlines = [ItemInline, EventInline]
    actions = [_status_action(s) for s in Order.Status.values]
    fieldsets = [
        ("Order", {"fields": ["number", "created", "status", "payment_method", "payment_status", "subtotal", "delivery_fee", "total", "user"]}),
        ("From", {"fields": ["sender_name", "sender_phone", "email"]}),
        ("Delivery", {"fields": ["recipient_name", "recipient_phone", "area", "address", "delivery_date", "delivery_slot", "card_face", "card_message"]}),
        ("Team", {"fields": ["internal_notes"]}),
    ]

    def has_add_permission(self, request):
        return False  # orders come from the website, which prices them

    def save_model(self, request, obj, form, change):
        status_changed = change and "status" in form.changed_data
        super().save_model(request, obj, form, change)
        if status_changed:
            obj.events.create(status=obj.status, note=f"by {request.user}")
