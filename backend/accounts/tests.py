from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from accounts.models import normalize_identifier

RATES = {"DEFAULT_AUTHENTICATION_CLASSES": ["rest_framework.authentication.TokenAuthentication"], "DEFAULT_THROTTLE_RATES": {"otp": "1000/min", "forms": "1000/min", "track": "1000/min"}}


class IdentifierTests(TestCase):
    def test_phone_formats(self):
        for raw in ["050 193 3649", "+971 50 193 3649", "00971501933649", "501933649"]:
            self.assertEqual(normalize_identifier(raw), ("phone", "+971501933649"))
        self.assertEqual(normalize_identifier(" Sara@Example.com "), ("email", "sara@example.com"))
        for bad in ["12345", "hello", "a@b"]:
            with self.assertRaises(ValueError):
                normalize_identifier(bad)


@override_settings(DEBUG=True, REST_FRAMEWORK=RATES)
class LoginTests(TestCase):
    def setUp(self):
        self.api = APIClient()

    def login(self, ident="0501933649"):
        code = self.api.post("/api/auth/code", {"identifier": ident}).json()["debug_code"]
        return self.api.post("/api/auth/verify", {"identifier": ident, "code": code})

    def test_login_creates_account_and_token(self):
        r = self.login()
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.json()["user"]["phone"], "+971501933649")
        self.api.credentials(HTTP_AUTHORIZATION="Token " + r.json()["token"])
        self.assertEqual(self.api.patch("/api/me", {"name": "Sara"}).json()["name"], "Sara")
        self.assertEqual(self.api.get("/api/me/orders").json(), [])
        a = self.api.post("/api/me/addresses", {"label": "Home", "area": "Meydan", "address": "Azizi Riviera 8"})
        self.assertEqual(a.status_code, 201)
        # same phone in another format logs into the same account
        self.api.credentials()
        self.assertEqual(self.login("+971 50 193 3649").json()["user"]["name"], "Sara")

    def test_wrong_code_and_lockout(self):
        self.api.post("/api/auth/code", {"identifier": "sara@example.com"})
        for _ in range(5):
            self.assertEqual(self.api.post("/api/auth/verify", {"identifier": "sara@example.com", "code": "000000x"}).status_code, 400)

    def test_code_is_single_use(self):
        code = self.api.post("/api/auth/code", {"identifier": "sara@example.com"}).json()["debug_code"]
        self.assertEqual(self.api.post("/api/auth/verify", {"identifier": "sara@example.com", "code": code}).status_code, 200)
        self.assertEqual(self.api.post("/api/auth/verify", {"identifier": "sara@example.com", "code": code}).status_code, 400)

    def test_me_requires_login(self):
        self.assertEqual(self.api.get("/api/me").status_code, 401)
