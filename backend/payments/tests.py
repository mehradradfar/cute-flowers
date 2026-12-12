import hashlib
import hmac
import json
import time
from datetime import timedelta
from unittest import mock

from django.contrib.auth.models import User
from django.core.management import call_command
from django.test import TestCase, override_settings
from django.utils import timezone
from rest_framework.test import APIClient

from orders.models import Order
from orders import tests as order_tests
from payments.providers import Checkout, Stripe

THROTTLE = {"DEFAULT_AUTHENTICATION_CLASSES": ["rest_framework.authentication.TokenAuthentication"], "DEFAULT_THROTTLE_RATES": {"otp": "1000/min", "forms": "1000/min", "track": "1000/min"}}


class FakeProvider:
    paid = False

    def create(self, order, return_url, cancel_url):
        assert f"order={order.number}" in return_url
        return Checkout(url="https://pay.example/abc", reference="ref-123")

    def is_paid(self, reference):
        return reference == "ref-123" and FakeProvider.paid


@override_settings(REST_FRAMEWORK=THROTTLE, STRIPE_WEBHOOK_SECRET="whsec_test")
class PaymentTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_catalog", stdout=mock.MagicMock())

    def setUp(self):
        self.api = APIClient()
        FakeProvider.paid = False
        self.tomorrow = (timezone.localdate() + timedelta(days=1)).isoformat()
        self.payload = order_tests.OrderFlowTests.payload.__get__(self)

    def place(self, method="card"):
        return self.api.post("/api/orders", self.payload(payment_method=method), format="json").json()

    def test_no_provider_keeps_awaiting_payment(self):
        out = self.place()
        self.assertIsNone(out["payment_url"])
        self.assertEqual(out["payment_status"], "pending")

    @mock.patch("payments.service.get_provider", return_value=FakeProvider())
    def test_card_order_gets_payment_page_and_confirms(self, _):
        out = self.place()
        self.assertEqual(out["payment_url"], "https://pay.example/abc")
        order = Order.objects.get(number=out["number"])
        self.assertEqual(order.payment_ref, "ref-123")

        r = self.api.post(f"/api/orders/{order.number}/payment/verify", {}, format="json").json()
        self.assertFalse(r["paid"])
        FakeProvider.paid = True
        r = self.api.post(f"/api/orders/{order.number}/payment/verify", {"ref": "ref-123"}, format="json").json()
        self.assertTrue(r["paid"])
        order.refresh_from_db()
        self.assertEqual(order.payment_status, "paid")

    @mock.patch("payments.service.get_provider", return_value=FakeProvider())
    def test_foreign_reference_is_ignored(self, _):
        number = self.place()["number"]
        FakeProvider.paid = True
        r = self.api.post(f"/api/orders/{number}/payment/verify", {"ref": "someone-elses"}, format="json").json()
        self.assertFalse(r["paid"])

    @mock.patch("payments.service.get_provider", return_value=FakeProvider())
    def test_cash_on_delivery_skips_payment(self, _):
        self.assertIsNone(self.place("cod")["payment_url"])

    def test_stripe_webhook_signature(self):
        body = json.dumps({"type": "checkout.session.completed", "data": {"object": {"id": "cs_1"}}}).encode()
        t = str(int(time.time()))
        good = hmac.new(b"whsec_test", f"{t}.".encode() + body, hashlib.sha256).hexdigest()
        self.assertTrue(Stripe.verify_webhook(body, f"t={t},v1={good}", "whsec_test"))
        self.assertFalse(Stripe.verify_webhook(body, f"t={t},v1=bad", "whsec_test"))
        r = self.client.post("/api/payments/stripe/webhook", body, content_type="application/json", HTTP_STRIPE_SIGNATURE="t=1,v1=x")
        self.assertEqual(r.status_code, 400)


class BackOfficeTests(TestCase):
    """Every back-office screen the team uses opens without errors."""

    @classmethod
    def setUpTestData(cls):
        call_command("seed_catalog", stdout=mock.MagicMock())
        cls.admin = User.objects.create_superuser("owner", "owner@example.com", "pw-not-used-1")

    def test_screens_open(self):
        self.client.force_login(self.admin)
        for url in [
            "/admin/", "/admin/orders/order/", "/admin/catalog/product/", "/admin/catalog/product/add/",
            "/admin/content/sitecontent/1/change/", "/admin/content/faq/", "/admin/content/legalpage/",
            "/admin/catalog/shopsettings/1/change/", "/admin/contact/contactmessage/", "/admin/accounts/profile/",
            "/admin/auth/user/", "/admin/orders/order/?day=today",
        ]:
            r = self.client.get(url, follow=True)
            self.assertEqual(r.status_code, 200, url)

    def test_catalog_includes_editable_content(self):
        c = APIClient().get("/api/catalog").json()["content"]
        self.assertEqual(c["hero"]["title"], "Flowers that say it beautifully")
        self.assertEqual(len(c["faqs"]), 8)
        self.assertEqual(c["legal"]["terms"]["sections"][0]["heading"], "Orders")
        self.assertEqual(len(c["about"]["values"]), 3)
