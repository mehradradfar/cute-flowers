"""Sends login codes. Email uses Django's mail settings; SMS/WhatsApp is a stub to wire to a provider."""
import logging

from django.conf import settings
from django.core.mail import send_mail

log = logging.getLogger(__name__)


def send_code(kind: str, identifier: str, code: str) -> None:
    if kind == "email":
        send_mail(
            "Your Cute Flowers login code",
            f"Your code is {code}. It expires in {settings.OTP_TTL_MINUTES} minutes.",
            settings.DEFAULT_FROM_EMAIL,
            [identifier],
        )
    else:
        # TODO: connect an SMS or WhatsApp provider (e.g. Twilio, Unifonic) before launch.
        log.warning("SMS provider not configured; login code for %s is %s", identifier, code if settings.DEBUG else "******")
