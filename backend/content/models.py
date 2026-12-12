"""Editable website copy: everything the shop team may want to change without a developer."""
from django.core.exceptions import ValidationError
from django.db import models


class SiteContent(models.Model):
    """One row holding the words and media on the home, about and contact pages."""

    # Home
    announcement = models.CharField(max_length=140, blank=True, help_text="Optional line shown above the menu, e.g. a Mother's Day cut-off. Leave empty to hide.")
    hero_badge = models.CharField("Hero badge", max_length=60, default="Same-day delivery across Dubai")
    hero_title = models.CharField("Hero headline", max_length=80, default="Flowers that say it beautifully")
    hero_intro = models.TextField("Hero text", max_length=300, default="Fresh bouquets and elegant arrangements, hand-tied in our Meydan boutique for every moment worth remembering.")
    hero_video = models.FileField("Hero video", upload_to="site/", blank=True, help_text="MP4, landscape, under 15 MB. Leave empty to keep the current video.")
    hero_poster = models.ImageField("Hero still image", upload_to="site/", blank=True, help_text="Shown while the video loads.")
    statement = models.TextField("Philosophy line", max_length=300, default="We believe flowers are a language of their own. Every stem we choose and every ribbon we tie is a way of saying what words cannot.")

    # About
    about_title = models.CharField("About headline", max_length=80, default="Delivering happiness through flowers")
    about_intro = models.TextField("About intro", max_length=400, default="Cute Flowers is a boutique flower shop in Meydan, Dubai, specialising in fresh flowers, elegant bouquets and customised floral arrangements for everyday moments and special occasions.")
    about_story = models.TextField("Our story", help_text="Leave a blank line between paragraphs.", default=(
        "We started Cute Flowers with one simple idea: flowers should make people happy, from the moment they are ordered to long after they are delivered.\n\n"
        "That's why our boutique is designed around craft. Our florists hand-select every stem, compose each bouquet by hand and finish it in our signature burgundy wrap, so it feels as special to receive as it was to send.\n\n"
        "Whether it's a birthday, a thank-you, a new arrival or just because, we're here to help you say it beautifully."
    ))
    about_image = models.ImageField("About photo", upload_to="site/", blank=True)

    # Contact
    contact_title = models.CharField("Contact headline", max_length=80, default="We'd love to hear from you")
    contact_intro = models.TextField("Contact intro", max_length=300, default="Visit the boutique in Meydan, message us on WhatsApp for the fastest reply, or send a note below.")
    instagram = models.CharField("Instagram handle", max_length=60, default="cuteflowers.ae", help_text="Without the @.")

    updated = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = verbose_name_plural = "Pages & text"

    def __str__(self):
        return "Website pages & text"

    def clean(self):
        if not self.pk and SiteContent.objects.exists():
            raise ValidationError("There is already a content row; edit it instead.")

    @classmethod
    def load(cls):
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj


class Ordered(models.Model):
    position = models.PositiveIntegerField(default=0, help_text="Lower numbers show first.")

    class Meta:
        abstract = True
        ordering = ["position", "id"]


class AboutValue(Ordered):
    content = models.ForeignKey(SiteContent, related_name="values", on_delete=models.CASCADE)
    title = models.CharField(max_length=60)
    body = models.CharField(max_length=200)

    class Meta(Ordered.Meta):
        verbose_name = "About page value"

    def __str__(self):
        return self.title


class Faq(Ordered):
    question = models.CharField(max_length=160)
    answer = models.TextField()
    is_active = models.BooleanField("Show on site", default=True)

    class Meta(Ordered.Meta):
        verbose_name = "FAQ"
        verbose_name_plural = "FAQs"

    def __str__(self):
        return self.question


class LegalPage(models.Model):
    class Slug(models.TextChoices):
        TERMS = "terms", "Terms of service"
        PRIVACY = "privacy", "Privacy policy"

    slug = models.CharField(max_length=20, choices=Slug.choices, unique=True)
    title = models.CharField(max_length=80)
    body = models.TextField(help_text='Start a heading line with "## ". Leave a blank line between paragraphs.')
    updated = models.DateField(auto_now=True)

    class Meta:
        verbose_name = "Legal page"

    def __str__(self):
        return self.title
