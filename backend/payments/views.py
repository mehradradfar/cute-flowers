import json

from django.conf import settings
from django.shortcuts import get_object_or_404
from django.views.decorators.csrf import csrf_exempt
from django.http import HttpResponse
from rest_framework.decorators import api_view, throttle_classes
from rest_framework.response import Response

from config.throttles import TrackThrottle
from orders.models import Order

from .providers import Stripe
from .service import confirm_payment, start_payment


@api_view(["POST"])
@throttle_classes([TrackThrottle])
def verify(request, number):
    """Called by the checkout return page after the customer comes back from the payment page."""
    order = get_object_or_404(Order, number=number.strip().upper())
    paid = confirm_payment(order, request.data.get("ref") or None)
    return Response({"number": order.number, "paid": paid, "payment_status": order.payment_status, "total": order.total})


@api_view(["POST"])
@throttle_classes([TrackThrottle])
def retry(request, number):
    """A fresh payment link for an unpaid card order (e.g. after the customer cancelled)."""
    order = get_object_or_404(Order, number=number.strip().upper())
    if order.payment_status == Order.PaymentStatus.PAID or order.payment_method == Order.Payment.COD:
        return Response({"payment_url": None})
    return Response({"payment_url": start_payment(order)})


@csrf_exempt
def stripe_webhook(request):
    secret = settings.STRIPE_WEBHOOK_SECRET
    if not secret or not Stripe.verify_webhook(request.body, request.headers.get("Stripe-Signature", ""), secret):
        return HttpResponse(status=400)
    event = json.loads(request.body)
    if event.get("type") == "checkout.session.completed":
        session = event["data"]["object"]
        order = Order.objects.filter(payment_ref=session.get("id")).first()
        if order:
            confirm_payment(order)
    return HttpResponse(status=200)
