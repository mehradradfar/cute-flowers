"""Sends login codes by email, SMS or WhatsApp."""
import logging

from django.conf import settings
from django.core.mail import send_mail

from payments.http import ProviderError, request

log = logging.getLogger(__name__)


def _twilio(to: str, body: str) -> None:
    sid, token = settings.TWILIO_ACCOUNT_SID, settings.TWILIO_AUTH_TOKEN
    form = {"To": to, "Body": body}
    if settings.TWILIO_WHATSAPP_FROM:
        form["To"] = f"whatsapp:{to}"
        form["From"] = settings.TWILIO_WHATSAPP_FROM
    elif settings.TWILIO_FROM.startswith("MG"):
        form["MessagingServiceSid"] = settings.TWILIO_FROM
    else:
        form["From"] = settings.TWILIO_FROM
    request("POST", f"https://api.twilio.com/2010-04-01/Accounts/{sid}/Messages.json", form=form, basic=(sid, token))


def send_code(kind: str, identifier: str, code: str) -> None:
    text = f"Your Cute Flowers code is {code}. It expires in {settings.OTP_TTL_MINUTES} minutes."
    if kind == "email":
        send_mail("Your Cute Flowers login code", text, settings.DEFAULT_FROM_EMAIL, [identifier])
        return
    if settings.SMS_PROVIDER == "twilio" and settings.TWILIO_ACCOUNT_SID:
        try:
            _twilio(identifier, text)
            return
        except ProviderError:
            log.exception("Could not send login code by SMS to %s", identifier)
            raise
    log.warning("SMS provider not configured; login code for %s is %s", identifier, code if settings.DEBUG else "******")
