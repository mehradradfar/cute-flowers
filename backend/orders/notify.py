import logging

from django.conf import settings
from django.core.mail import send_mail

log = logging.getLogger(__name__)


def order_placed(order):
    lines = "\n".join(f"  {i.qty} × {i.name} ({i.size_label}) — AED {i.line_total}" for i in order.items.all())
    body = (
        f"Thank you, {order.sender_name}!\n\nYour order {order.number} is confirmed.\n\n{lines}\n\n"
        f"Delivery: {order.delivery_date:%d %b %Y}, {order.delivery_slot}, {order.area}\n"
        f"Total: AED {order.total} ({order.get_payment_status_display()})\n\nCute Flowers"
    )
    try:
        send_mail(f"Your Cute Flowers order {order.number}", body, settings.DEFAULT_FROM_EMAIL, [order.email])
        if settings.SHOP_NOTIFY_EMAILS:
            send_mail(f"New order {order.number} · AED {order.total}", body, settings.DEFAULT_FROM_EMAIL, settings.SHOP_NOTIFY_EMAILS)
    except Exception:  # an email failure must never lose an order
        log.exception("Could not send order emails for %s", order.number)
