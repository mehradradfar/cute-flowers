from django.conf import settings
from django.core.mail import send_mail
from rest_framework import serializers
from rest_framework.decorators import api_view, throttle_classes
from rest_framework.response import Response

from config.throttles import FormsThrottle

from .models import ContactMessage, NewsletterSubscriber


class ContactIn(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ["name", "phone", "email", "topic", "message"]


@api_view(["POST"])
@throttle_classes([FormsThrottle])
def contact(request):
    data = ContactIn(data=request.data)
    data.is_valid(raise_exception=True)
    msg = data.save()
    if settings.SHOP_NOTIFY_EMAILS:
        send_mail(f"Website message: {msg}", f"{msg.name} <{msg.email}> {msg.phone}\n\n{msg.message}",
                  settings.DEFAULT_FROM_EMAIL, settings.SHOP_NOTIFY_EMAILS, fail_silently=True)
    return Response({"ok": True}, status=201)


@api_view(["POST"])
@throttle_classes([FormsThrottle])
def newsletter(request):
    email = serializers.EmailField().run_validation(request.data.get("email", ""))
    NewsletterSubscriber.objects.get_or_create(email=email.lower())
    return Response({"ok": True}, status=201)
