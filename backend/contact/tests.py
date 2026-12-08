from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from contact.models import ContactMessage, NewsletterSubscriber


@override_settings(REST_FRAMEWORK={"DEFAULT_THROTTLE_RATES": {"otp": "1000/min", "forms": "1000/min", "track": "1000/min"}})
class ContactTests(TestCase):
    def test_contact_and_newsletter(self):
        api = APIClient()
        r = api.post("/api/contact", {"name": "Sara", "email": "sara@example.com", "topic": "custom", "message": "Hi"})
        self.assertEqual(r.status_code, 201)
        self.assertEqual(ContactMessage.objects.count(), 1)
        self.assertEqual(api.post("/api/contact", {"name": "x"}).status_code, 400)
        api.post("/api/newsletter", {"email": "A@b.co"})
        api.post("/api/newsletter", {"email": "a@b.co"})
        self.assertEqual(NewsletterSubscriber.objects.count(), 1)
        self.assertEqual(api.post("/api/newsletter", {"email": "bad"}).status_code, 400)
