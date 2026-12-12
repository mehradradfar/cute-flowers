"""Hosted payment pages. The customer pays on the provider's page; we never touch card details.

Choose one with PAYMENT_PROVIDER = "ngenius" (Network International), "stripe", or leave it empty.
Both support cards and Apple Pay in AED.
"""
import hashlib
import hmac
import time
from dataclasses import dataclass

from django.conf import settings

from .http import ProviderError, request


@dataclass
class Checkout:
    url: str
    reference: str


class Provider:
    name = ""

    def create(self, order, return_url: str, cancel_url: str) -> Checkout:  # pragma: no cover - interface
        raise NotImplementedError

    def is_paid(self, reference: str) -> bool:  # pragma: no cover - interface
        raise NotImplementedError


class NGenius(Provider):
    """Network International N-Genius: the most common gateway for UAE merchants."""

    name = "ngenius"

    def __init__(self):
        self.base = settings.NGENIUS_API_BASE.rstrip("/")
        self.outlet = settings.NGENIUS_OUTLET_REF
        self.api_key = settings.NGENIUS_API_KEY

    def _token(self):
        r = request("POST", f"{self.base}/identity/auth/access-token", headers={
            "Authorization": f"Basic {self.api_key}",
            "Content-Type": "application/vnd.ni-identity.v1+json",
            "Accept": "application/vnd.ni-identity.v1+json",
        }, json_body={})
        return r["access_token"]

    def _headers(self):
        return {
            "Authorization": f"Bearer {self._token()}",
            "Content-Type": "application/vnd.ni-payment.v2+json",
            "Accept": "application/vnd.ni-payment.v2+json",
        }

    def create(self, order, return_url, cancel_url):
        r = request("POST", f"{self.base}/transactions/outlets/{self.outlet}/orders", headers=self._headers(), json_body={
            "action": "PURCHASE",
            "amount": {"currencyCode": "AED", "value": order.total * 100},
            "merchantOrderReference": order.number,
            "emailAddress": order.email,
            "merchantAttributes": {"redirectUrl": return_url, "cancelUrl": cancel_url, "skipConfirmationPage": True},
        })
        try:
            return Checkout(url=r["_links"]["payment"]["href"], reference=r["reference"])
        except KeyError as e:
            raise ProviderError("N-Genius did not return a payment link") from e

    def is_paid(self, reference):
        r = request("GET", f"{self.base}/transactions/outlets/{self.outlet}/orders/{reference}", headers=self._headers())
        payments = r.get("_embedded", {}).get("payment", [])
        return any(p.get("state") in {"CAPTURED", "PURCHASED"} for p in payments)


class Stripe(Provider):
    name = "stripe"
    api = "https://api.stripe.com/v1"

    def __init__(self):
        self.key = settings.STRIPE_SECRET_KEY

    def create(self, order, return_url, cancel_url):
        sep = "&" if "?" in return_url else "?"
        r = request("POST", f"{self.api}/checkout/sessions", basic=(self.key, ""), form={
            "mode": "payment",
            "client_reference_id": order.number,
            "customer_email": order.email,
            "line_items[0][quantity]": 1,
            "line_items[0][price_data][currency]": "aed",
            "line_items[0][price_data][unit_amount]": order.total * 100,
            "line_items[0][price_data][product_data][name]": f"Cute Flowers order {order.number}",
            "success_url": f"{return_url}{sep}ref={{CHECKOUT_SESSION_ID}}",
            "cancel_url": cancel_url,
            "metadata[order]": order.number,
        })
        return Checkout(url=r["url"], reference=r["id"])

    def is_paid(self, reference):
        r = request("GET", f"{self.api}/checkout/sessions/{reference}", basic=(self.key, ""))
        return r.get("payment_status") == "paid"

    @staticmethod
    def verify_webhook(payload: bytes, header: str, secret: str, tolerance=300) -> bool:
        parts = dict(p.split("=", 1) for p in header.split(",") if "=" in p)
        t, sig = parts.get("t"), parts.get("v1")
        if not t or not sig or abs(time.time() - int(t)) > tolerance:
            return False
        expected = hmac.new(secret.encode(), f"{t}.".encode() + payload, hashlib.sha256).hexdigest()
        return hmac.compare_digest(expected, sig)


def get_provider() -> Provider | None:
    name = (settings.PAYMENT_PROVIDER or "").lower()
    if name == "ngenius" and settings.NGENIUS_API_KEY and settings.NGENIUS_OUTLET_REF:
        return NGenius()
    if name == "stripe" and settings.STRIPE_SECRET_KEY:
        return Stripe()
    return None
