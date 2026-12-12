"""The back-office home page: what the shop needs to act on today."""
from datetime import timedelta

from django.db.models import Count, Sum
from django.urls import reverse
from django.utils import timezone
from django.utils.html import format_html

from contact.models import ContactMessage
from orders.models import Order


def dashboard(request, context):
    today = timezone.localdate()
    live = Order.objects.exclude(status=Order.Status.CANCELLED)
    todays = live.filter(delivery_date=today).exclude(status=Order.Status.DELIVERED)
    tomorrow = live.filter(delivery_date=today + timedelta(days=1))
    week = live.filter(created__date__gte=today - timedelta(days=6))
    changelist = reverse("admin:orders_order_changelist")

    slots = (
        todays.values("delivery_slot").annotate(n=Count("id")).order_by("delivery_slot")
    )
    context.update({
        "title": "Dashboard",
        "kpis": [
            {"title": "To deliver today", "value": todays.count(), "link": f"{changelist}?delivery_date={today.isoformat()}", "icon": "local_shipping"},
            {"title": "New orders to confirm", "value": live.filter(status=Order.Status.CONFIRMED).count(), "link": f"{changelist}?status__exact=confirmed", "icon": "notifications_active"},
            {"title": "For tomorrow", "value": tomorrow.count(), "link": f"{changelist}?delivery_date={(today + timedelta(days=1)).isoformat()}", "icon": "event"},
            {"title": "Sales, last 7 days", "value": f"AED {week.filter(payment_status__in=['paid', 'on_delivery']).aggregate(s=Sum('total'))['s'] or 0:,}", "link": changelist, "icon": "trending_up"},
        ],
        "slots": list(slots),
        "today_table": {
            "headers": ["Order", "Slot", "Recipient", "Area", "Items", "Status"],
            "rows": [
                [
                    format_html('<a href="{}" style="font-weight:600;color:var(--color-primary-700)">{}</a>', reverse("admin:orders_order_change", args=[o.pk]), o.number),
                    o.delivery_slot, o.recipient_name, o.area,
                    ", ".join(f"{i.qty}× {i.name}" for i in o.items.all()),
                    o.get_status_display(),
                ]
                for o in todays.order_by("delivery_slot", "created").prefetch_related("items")[:15]
            ],
        },
        "awaiting_payment": live.filter(payment_status=Order.PaymentStatus.PENDING).count(),
        "open_messages": ContactMessage.objects.filter(handled=False).order_by("-created")[:5],
        "today": today,
    })
    return context
