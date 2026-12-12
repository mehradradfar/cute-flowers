from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from config.throttles import FormsThrottle, TrackThrottle

from . import notify
from .models import Order
from .serializers import OrderIn, OrderOut, TrackOut
from .services import place_order
from payments.service import start_payment


@api_view(["POST"])
@throttle_classes([FormsThrottle])
def create_order(request):
    data = OrderIn(data=request.data)
    data.is_valid(raise_exception=True)
    order = place_order(data.validated_data, user=request.user)
    notify.order_placed(order)
    out = OrderOut(order, context={"request": request}).data
    # Card / Apple Pay go to the provider's hosted page. Without a provider set up, the order waits as "Awaiting payment".
    out["payment_url"] = start_payment(order)
    return Response(out, status=status.HTTP_201_CREATED)


@api_view(["GET"])
@throttle_classes([TrackThrottle])
def track_order(request, number):
    order = get_object_or_404(Order.objects.prefetch_related("events"), number=number.strip().upper())
    return Response(TrackOut(order).data)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def my_orders(request):
    orders = request.user.orders.prefetch_related("items__product")
    return Response(OrderOut(orders, many=True, context={"request": request}).data)
