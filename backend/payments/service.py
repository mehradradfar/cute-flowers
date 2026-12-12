import logging

from django.conf import settings

from orders.models import Order

from .http import ProviderError
from .providers import get_provider

log = logging.getLogger(__name__)


def start_payment(order: Order) -> str | None:
    """Creates a hosted payment page for card / Apple Pay orders. Returns its URL, or None if no provider is set up."""
    if order.payment_method == Order.Payment.COD:
        return None
    provider = get_provider()
    if not provider:
        return None
    site = settings.SITE_URL.rstrip("/")
    try:
        checkout = provider.create(
            order,
            return_url=f"{site}/checkout/return?order={order.number}",
            cancel_url=f"{site}/checkout/return?order={order.number}&cancelled=1",
        )
    except ProviderError:
        log.exception("Could not start payment for %s", order.number)
        return None
    order.payment_ref = checkout.reference
    order.save(update_fields=["payment_ref", "updated"])
    return checkout.url


def confirm_payment(order: Order, reference: str | None = None) -> bool:
    """Asks the provider whether the order is paid and records it. Safe to call more than once."""
    if order.payment_status == Order.PaymentStatus.PAID:
        return True
    provider = get_provider()
    ref = order.payment_ref or reference
    if not provider or not ref:
        return False
    # Never trust a reference from the browser that differs from the one we created.
    if order.payment_ref and reference and reference != order.payment_ref:
        return False
    try:
        paid = provider.is_paid(ref)
    except ProviderError:
        log.exception("Could not check payment for %s", order.number)
        return False
    if paid:
        order.payment_status = Order.PaymentStatus.PAID
        order.save(update_fields=["payment_status", "updated"])
        order.events.create(status=order.status, note="Payment received")
    return paid
