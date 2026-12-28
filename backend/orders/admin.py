from django.contrib import admin, messages
from django.core.exceptions import PermissionDenied
from django.shortcuts import get_object_or_404, redirect, render
from django.urls import path, reverse
from django.utils.http import url_has_allowed_host_and_scheme
from django.utils import timezone
from unfold.admin import ModelAdmin, TabularInline
from unfold.decorators import action, display

from .models import Order, OrderEvent, OrderItem

STATUS_COLOURS = {
    Order.Status.CONFIRMED: "info",
    Order.Status.ARRANGING: "warning",
    Order.Status.READY: "warning",
    Order.Status.OUT: "primary",
    Order.Status.DELIVERED: "success",
    Order.Status.CANCELLED: "danger",
}
PAYMENT_COLOURS = {
    Order.PaymentStatus.PENDING: "warning",
    Order.PaymentStatus.PAID: "success",
    Order.PaymentStatus.ON_DELIVERY: "info",
    Order.PaymentStatus.FAILED: "danger",
    Order.PaymentStatus.REFUNDED: "danger",
}


class ItemInline(TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ["name", "size_label", "unit_price", "qty", "add_ons", "note", "custom"]
    exclude = ["product"]
    can_delete = False
    tab = True

    def has_add_permission(self, request, obj=None):
        return False


class EventInline(TabularInline):
    model = OrderEvent
    extra = 0
    readonly_fields = ["status", "note", "at"]
    can_delete = False
    verbose_name_plural = "History"
    tab = True

    def has_add_permission(self, request, obj=None):
        return False


class DeliveryDayFilter(admin.SimpleListFilter):
    title = "delivery day"
    parameter_name = "day"

    def lookups(self, request, model_admin):
        return [("today", "Today"), ("tomorrow", "Tomorrow"), ("upcoming", "Upcoming"), ("past", "Past")]

    def queryset(self, request, qs):
        today = timezone.localdate()
        return {
            "today": lambda: qs.filter(delivery_date=today),
            "tomorrow": lambda: qs.filter(delivery_date=today + timezone.timedelta(days=1)),
            "upcoming": lambda: qs.filter(delivery_date__gte=today),
            "past": lambda: qs.filter(delivery_date__lt=today),
        }.get(self.value(), lambda: qs)()


def _status_action(status):
    label = Order.Status(status).label

    @action(description=f"Mark as: {label}")
    def mark(modeladmin, request, queryset):
        for order in queryset:
            order.set_status(status, note=f"by {request.user}")
        messages.success(request, f"{queryset.count()} order(s) marked “{label}”.")

    mark.__name__ = f"mark_{status}"
    return mark


@admin.register(Order)
class OrderAdmin(ModelAdmin):
    list_display = ["order", "when", "recipient", "area", "total_aed", "payment", "state"]
    list_filter = [DeliveryDayFilter, "status", "payment_status", "area", "payment_method"]
    list_filter_submit = True
    search_fields = ["number", "sender_name", "sender_phone", "email", "recipient_name", "recipient_phone"]
    date_hierarchy = "delivery_date"
    readonly_fields = ["number", "created", "updated", "subtotal", "delivery_fee", "total", "user", "payment_ref"]
    inlines = [ItemInline, EventInline]
    actions = ["print_slips"] + [_status_action(s) for s in Order.Status.values]
    fieldsets = [
        ("Order", {"fields": ["number", "created", "status", "payment_method", "payment_status", "subtotal", "delivery_fee", "total", "payment_ref", "user"]}),
        ("Delivery", {"fields": ["recipient_name", "recipient_phone", "area", "address", "delivery_date", "delivery_slot"], "classes": ["tab"]}),
        ("Card", {"fields": ["card_face", "card_message"], "classes": ["tab"]}),
        ("Customer", {"fields": ["sender_name", "sender_phone", "email"], "classes": ["tab"]}),
        ("Team notes", {"fields": ["internal_notes"], "classes": ["tab"]}),
    ]

    @display(description="Order", header=True)
    def order(self, obj):
        return obj.number, obj.sender_name

    @display(description="Delivery", header=True)
    def when(self, obj):
        return obj.delivery_date.strftime("%a %d %b"), obj.delivery_slot

    @display(description="Recipient", header=True)
    def recipient(self, obj):
        return obj.recipient_name, obj.recipient_phone

    @display(description="Total")
    def total_aed(self, obj):
        return f"AED {obj.total}"

    @display(description="Payment", label={v.label: c for v, c in PAYMENT_COLOURS.items()})
    def payment(self, obj):
        return obj.get_payment_status_display()

    @display(description="Status", label={v.label: c for v, c in STATUS_COLOURS.items()})
    def state(self, obj):
        return obj.get_status_display()

    @action(description="Print delivery slips & cards")
    def print_slips(self, request, queryset):
        return render(request, "admin/orders/slips.html", {"orders": queryset.prefetch_related("items").order_by("delivery_date", "delivery_slot")})

    def has_add_permission(self, request):
        return False  # orders come from the website, which prices them

    def get_urls(self):
        return [
            path("<int:pk>/advance/", self.admin_site.admin_view(self.advance_view), name="orders_order_advance"),
        ] + super().get_urls()

    def advance_view(self, request, pk):
        """One click on the dashboard moves an order to its next step (arranging, ready, out, delivered)."""
        from config.dashboard import NEXT_STEP

        order = get_object_or_404(Order, pk=pk)
        if request.method != "POST" or not self.has_change_permission(request, order):
            raise PermissionDenied
        step = NEXT_STEP.get(order.status)
        if step:
            order.set_status(step[0], note=f"by {request.user}")
            messages.success(request, f"{order.number} is now “{order.get_status_display()}”.")
        back = request.POST.get("next", "")
        if not url_has_allowed_host_and_scheme(back, allowed_hosts={request.get_host()}, require_https=request.is_secure()):
            back = reverse("admin:index")
        return redirect(back)

    def save_model(self, request, obj, form, change):
        status_changed = change and "status" in form.changed_data
        super().save_model(request, obj, form, change)
        if status_changed:
            obj.events.create(status=obj.status, note=f"by {request.user}")
