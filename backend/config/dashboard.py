"""The back-office home page: a to-do list of what the shop needs to act on, then the numbers."""
from datetime import timedelta

from django.db.models import Count, Sum
from django.urls import reverse
from django.utils import timezone

from contact.models import ContactMessage
from orders.models import Order

# The next step for an order, with the button label the team presses on the dashboard.
NEXT_STEP = {
    Order.Status.CONFIRMED: (Order.Status.ARRANGING, "Start arranging"),
    Order.Status.ARRANGING: (Order.Status.READY, "Mark ready"),
    Order.Status.READY: (Order.Status.OUT, "Out for delivery"),
    Order.Status.OUT: (Order.Status.DELIVERED, "Delivered"),
}

STATUS_TONE = {
    Order.Status.CONFIRMED: "blue",
    Order.Status.ARRANGING: "orange",
    Order.Status.READY: "orange",
    Order.Status.OUT: "tint",
    Order.Status.DELIVERED: "green",
    Order.Status.CANCELLED: "red",
}


def _greeting(now):
    return "Good morning" if now.hour < 12 else "Good afternoon" if now.hour < 17 else "Good evening"


def _day_label(day, today):
    if day == today:
        return "Today"
    if day == today + timedelta(days=1):
        return "Tomorrow"
    return day.strftime("%a %d %b")


def dashboard(request, context):
    now = timezone.localtime()
    today = now.date()
    tomorrow = today + timedelta(days=1)
    changelist = reverse("admin:orders_order_changelist")
    live = Order.objects.exclude(status=Order.Status.CANCELLED)
    open_orders = live.exclude(status=Order.Status.DELIVERED)

    # To do: everything due today or tomorrow that isn't delivered yet, plus new orders for later dates.
    todo_qs = (
        open_orders.filter(delivery_date__lte=tomorrow) | open_orders.filter(status=Order.Status.CONFIRMED)
    ).distinct().order_by("delivery_date", "delivery_slot", "created").prefetch_related("items")
    todo = []
    for o in todo_qs[:12]:
        step = NEXT_STEP.get(o.status)
        todo.append({
            "pk": o.pk,
            "number": o.number,
            "recipient": o.recipient_name,
            "items": ", ".join(f"{i.qty}× {i.name}" for i in o.items.all()),
            "when": f"{_day_label(o.delivery_date, today)} · {o.delivery_slot}",
            "late": o.delivery_date < today,
            "soon": o.delivery_date == today,
            "status": o.get_status_display(),
            "tone": STATUS_TONE.get(o.status, "grey"),
            "action": step[1] if step else None,
            "url": reverse("admin:orders_order_change", args=[o.pk]),
        })

    due_today = open_orders.filter(delivery_date=today)
    out_now = due_today.filter(status=Order.Status.OUT).count()
    for_tomorrow = live.filter(delivery_date=tomorrow)
    week = live.filter(created__date__gte=today - timedelta(days=6))
    week_paid = week.filter(payment_status__in=[Order.PaymentStatus.PAID, Order.PaymentStatus.ON_DELIVERY])
    awaiting = live.filter(payment_status=Order.PaymentStatus.PENDING)
    new_orders = live.filter(status=Order.Status.CONFIRMED)

    stats = [
        {"title": "To deliver today", "value": due_today.count(), "icon": "local_shipping",
         "note": f"{out_now} out for delivery" if out_now else "Nothing on the road yet",
         "link": f"{changelist}?day=today"},
        {"title": "New orders", "value": new_orders.count(), "icon": "notifications_active",
         "note": "Waiting to be arranged" if new_orders.exists() else "All picked up", "warn": new_orders.exists(),
         "link": f"{changelist}?status__exact=confirmed"},
        {"title": "For tomorrow", "value": for_tomorrow.count(), "icon": "event",
         "note": f"{for_tomorrow.filter(status=Order.Status.CONFIRMED).count()} not started",
         "link": f"{changelist}?day=tomorrow"},
        {"title": "Sales, last 7 days", "value": f"AED {week_paid.aggregate(s=Sum('total'))['s'] or 0:,}", "icon": "trending_up",
         "note": f"{week.count()} order{'s' if week.count() != 1 else ''}"
                 + (f" · AED {awaiting.aggregate(s=Sum('total'))['s'] or 0:,} awaiting payment" if awaiting.exists() else ""),
         "link": changelist},
    ]

    # Where open orders are in the workflow.
    counts = dict(open_orders.values_list("status").annotate(n=Count("id")))
    top = max(counts.values(), default=0) or 1
    pipeline = [
        {"label": s.label, "n": counts.get(s.value, 0), "pct": round(100 * counts.get(s.value, 0) / top),
         "link": f"{changelist}?status__exact={s.value}"}
        for s in [Order.Status.CONFIRMED, Order.Status.ARRANGING, Order.Status.READY, Order.Status.OUT]
    ]

    # New orders per day, last 14 days.
    start = today - timedelta(days=13)
    per_day = dict(
        live.filter(created__date__gte=start).values_list("created__date").annotate(n=Count("id"))
    )
    peak = max(per_day.values(), default=0) or 1
    days = [
        {"day": d, "n": per_day.get(d, 0), "pct": max(3, round(100 * per_day.get(d, 0) / peak))}
        for d in (start + timedelta(days=i) for i in range(14))
    ]

    things = len(todo) + ContactMessage.objects.filter(handled=False).count()
    context.update({
        "title": "Dashboard",
        "greeting": _greeting(now),
        "name": request.user.first_name or request.user.get_username(),
        "today": today,
        "summary": f"{things} thing{'s' if things != 1 else ''} need{'' if things != 1 else 's'} you today." if things else "You're all caught up.",
        "stats": stats,
        "todo": todo,
        "pipeline": pipeline,
        "days": days,
        "days_total": sum(per_day.values()),
        "awaiting": [
            {"number": o.number, "who": o.sender_name, "total": o.total, "url": reverse("admin:orders_order_change", args=[o.pk])}
            for o in awaiting.order_by("-created")[:4]
        ],
        "messages_open": ContactMessage.objects.filter(handled=False).order_by("-created")[:4],
        "changelist": changelist,
    })
    return context
