from django.db import models


class ContactMessage(models.Model):
    TOPICS = [
        ("order", "An existing order"),
        ("custom", "Custom bouquet"),
        ("events", "Events & weddings"),
        ("corporate", "Corporate gifting"),
        ("other", "Something else"),
    ]
    name = models.CharField(max_length=120)
    phone = models.CharField(max_length=20, blank=True)
    email = models.EmailField()
    topic = models.CharField(max_length=20, choices=TOPICS, default="other")
    message = models.TextField(max_length=4000)
    handled = models.BooleanField(default=False)
    created = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created"]

    def __str__(self):
        return f"{self.name} · {self.get_topic_display()}"


class NewsletterSubscriber(models.Model):
    email = models.EmailField(unique=True)
    created = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.email
