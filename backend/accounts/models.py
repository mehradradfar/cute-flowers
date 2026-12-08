import hashlib
import re
import secrets
from datetime import timedelta

from django.conf import settings
from django.db import models
from django.utils import timezone


def normalize_identifier(raw: str) -> tuple[str, str]:
    """Return (kind, value): ("email", lowercased) or ("phone", +9715XXXXXXXX). Raises ValueError."""
    raw = (raw or "").strip()
    if "@" in raw:
        email = raw.lower()
        if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
            raise ValueError("Enter a valid email address.")
        return "email", email
    digits = re.sub(r"\D", "", raw)
    if digits.startswith("00"):
        digits = digits[2:]
    if digits.startswith("971"):
        digits = digits[3:]
    digits = digits.lstrip("0")
    if not re.fullmatch(r"5\d{8}", digits):
        raise ValueError("Enter a UAE mobile number like 050 123 4567, or an email.")
    return "phone", "+971" + digits


class Profile(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, related_name="profile", on_delete=models.CASCADE)
    phone = models.CharField(max_length=20, unique=True, null=True, blank=True)

    def __str__(self):
        return self.phone or self.user.email or self.user.username


class Address(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, related_name="addresses", on_delete=models.CASCADE)
    label = models.CharField(max_length=40, default="Home")
    recipient_name = models.CharField(max_length=120, blank=True)
    recipient_phone = models.CharField(max_length=20, blank=True)
    area = models.CharField(max_length=80)
    address = models.CharField(max_length=240)
    is_default = models.BooleanField(default=False)

    class Meta:
        verbose_name_plural = "addresses"
        ordering = ["-is_default", "id"]

    def __str__(self):
        return f"{self.label}: {self.address}, {self.area}"


def _hash(code: str) -> str:
    return hashlib.sha256(code.encode()).hexdigest()


class LoginCode(models.Model):
    identifier = models.CharField(max_length=254, db_index=True)
    code_hash = models.CharField(max_length=64)
    expires = models.DateTimeField()
    attempts = models.PositiveSmallIntegerField(default=0)
    used = models.BooleanField(default=False)
    created = models.DateTimeField(auto_now_add=True)

    @classmethod
    def issue(cls, identifier: str) -> str:
        cls.objects.filter(identifier=identifier, used=False).update(used=True)
        code = f"{secrets.randbelow(10**6):06d}"
        cls.objects.create(
            identifier=identifier,
            code_hash=_hash(code),
            expires=timezone.now() + timedelta(minutes=settings.OTP_TTL_MINUTES),
        )
        return code

    @classmethod
    def verify(cls, identifier: str, code: str) -> bool:
        entry = cls.objects.filter(identifier=identifier, used=False, expires__gt=timezone.now()).order_by("-created").first()
        if not entry or entry.attempts >= settings.OTP_MAX_ATTEMPTS:
            return False
        if secrets.compare_digest(entry.code_hash, _hash((code or "").strip())):
            entry.used = True
            entry.save(update_fields=["used"])
            return True
        entry.attempts += 1
        entry.save(update_fields=["attempts"])
        return False
