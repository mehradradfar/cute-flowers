from datetime import timedelta
from unittest import mock

from django.core import mail
from django.core.management import call_command
from django.test import TestCase, override_settings
from django.utils import timezone
from rest_framework.test import APIClient

from catalog.models import ShopSettings
from orders.models import Order


def morning():
    return timezone.localtime().replace(hour=9, minute=0)


@override_settings(REST_FRAMEWORK={"DEFAULT_AUTHENTICATION_CLASSES": ["rest_framework.authentication.TokenAuthentication"], "DEFAULT_THROTTLE_RATES": {"otp": "1000/min", "forms": "1000/min", "track": "1000/min"}})
class OrderFlowTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_catalog", stdout=mock.MagicMock())

    def setUp(self):
        self.api = APIClient()
        self.tomorrow = (timezone.localdate() + timedelta(days=1)).isoformat()

    def payload(self, **over):
        data = {
            "sender_name": "Sara", "sender_phone": "0501234567", "email": "sara@example.com",
            "recipient_name": "Lina", "recipient_phone": "0559876543", "area": "Dubai",
            "address": "Azizi Riviera 8, apt 1204", "delivery_date": self.tomorrow, "delivery_slot": "1pm – 3pm",
            "card_message": "Happy birthday!", "payment_method": "cod",
            "items": [{"product": "blush-rose-dome", "size": "deluxe", "qty": 2, "add_ons": ["chocolate"], "unit_price": 1}],
        }
        data.update(over)
        return data

    def test_catalog_shape(self):
        r = self.api.get("/api/catalog")
        self.assertEqual(r.status_code, 200)
        p = r.json()["products"][0]
        self.assertEqual(set(p) >= {"slug", "name", "price", "sizes", "image", "type", "palette"}, True)
        self.assertEqual(p["price"], 950)
        self.assertEqual(r.json()["shop"]["deliveryFee"], 25)

    def test_server_prices_ignore_client(self):
        r = self.api.post("/api/orders", self.payload(), format="json")
        self.assertEqual(r.status_code, 201, r.content)
        body = r.json()
        # deluxe 1375 + chocolates 75 = 1450, × 2 = 2900; over 300 so free delivery
        self.assertEqual(body["subtotal"], 2900)
        self.assertEqual(body["delivery_fee"], 0)
        self.assertEqual(body["total"], 2900)
        self.assertEqual(body["payment_status"], "on_delivery")
        self.assertEqual(body["card_face"], "signature")
        self.assertTrue(body["number"].startswith("CF-"))
        self.assertEqual(len(mail.outbox), 1)

    def test_delivery_fee_below_threshold(self):
        s = ShopSettings.load()
        s.free_delivery_from = 1000
        s.save()
        r = self.api.post("/api/orders", self.payload(items=[{"product": "peach-blush-bouquet", "size": "classic"}], payment_method="card"), format="json")
        self.assertEqual(r.json()["total"], 395 + s.delivery_fee)
        self.assertEqual(r.json()["payment_status"], "pending")

    def test_custom_bouquet(self):
        item = {"custom": {"budget": "b2", "mode": "flowers", "palette": "blush", "flowers": ["Lilies", "Nope"], "occasion": "birthday", "notes": "No lilies"}}
        r = self.api.post("/api/orders", self.payload(items=[item]), format="json")
        self.assertEqual(r.status_code, 201, r.content)
        line = r.json()["items"][0]
        self.assertEqual(line["unit_price"], 500)
        self.assertEqual(line["custom"]["flowers"], ["Lilies"])
        self.assertIsNone(line["custom"]["palette"])  # only one way of choosing is kept
        self.assertEqual(line["note"], "No lilies")
        pal = {"custom": {"budget": "b1", "mode": "palette", "palette": "blush", "flowers": ["Roses"]}}
        line = self.api.post("/api/orders", self.payload(items=[pal]), format="json").json()["items"][0]
        self.assertEqual((line["custom"]["palette"], line["custom"]["flowers"], line["size_label"]), ("Blush", [], "AED 350 – 500 · Blush palette"))
        empty = {"custom": {"budget": "b1", "mode": "flowers", "flowers": []}}
        self.assertEqual(self.api.post("/api/orders", self.payload(items=[empty]), format="json").status_code, 400)

    def test_rejects_bad_input(self):
        cases = [
            {"items": [{"product": "nope", "size": "classic"}]},
            {"items": [{"product": "peach-blush-bouquet", "size": "huge"}]},
            {"area": "Muscat"},
            {"delivery_slot": "midnight"},
            {"delivery_date": (timezone.localdate() - timedelta(days=1)).isoformat()},
            {"items": []},
            {"card_face": "glitter"},
        ]
        for over in cases:
            r = self.api.post("/api/orders", self.payload(**over), format="json")
            self.assertEqual(r.status_code, 400, over)
        self.assertEqual(Order.objects.count(), 0)

    def test_same_day_cutoff(self):
        late = timezone.localtime().replace(hour=20)
        with mock.patch("orders.services.timezone.localtime", return_value=late):
            r = self.api.post("/api/orders", self.payload(delivery_date=late.date().isoformat()), format="json")
        self.assertEqual(r.status_code, 400)

    def test_tracking_hides_personal_data(self):
        number = self.api.post("/api/orders", self.payload(), format="json").json()["number"]
        Order.objects.get(number=number).set_status("arranging")
        r = self.api.get(f"/api/orders/track/{number.lower()}")
        self.assertEqual(r.status_code, 200)
        body = r.json()
        self.assertEqual(body["status"], "arranging")
        self.assertEqual([e["status"] for e in body["events"]], ["confirmed", "arranging"])
        self.assertNotIn("recipient_name", body)
        self.assertEqual(self.api.get("/api/orders/track/CF-000000").status_code, 404)


class AdminActionTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_catalog", stdout=mock.MagicMock())

    def test_status_action_records_event(self):
        from django.contrib.auth.models import User

        api = APIClient()
        with override_settings(REST_FRAMEWORK={"DEFAULT_THROTTLE_RATES": {"otp": "1000/min", "forms": "1000/min", "track": "1000/min"}}):
            number = api.post("/api/orders", OrderFlowTests.payload(self), format="json").json()["number"]
        order = Order.objects.get(number=number)
        self.client.force_login(User.objects.create_superuser("boss", "b@example.com", "pw-123456789"))
        r = self.client.post("/admin/orders/order/", {"action": "mark_out", "_selected_action": [order.pk]}, HTTP_HOST="localhost")
        self.assertEqual(r.status_code, 302)
        order.refresh_from_db()
        self.assertEqual(order.status, "out")
        self.assertEqual(list(order.events.values_list("status", flat=True)), ["confirmed", "out"])

    tomorrow = property(lambda self: (timezone.localdate() + timedelta(days=1)).isoformat())
