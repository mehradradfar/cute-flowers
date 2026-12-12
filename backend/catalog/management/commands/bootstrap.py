"""First-start setup for a new server: load the catalogue once and create the owner login from environment variables. Safe to run on every start."""
import os
from pathlib import Path

from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.core.management.base import BaseCommand

from catalog.models import Product

IMAGES = Path(__file__).resolve().parents[2] / "fixtures" / "images"


class Command(BaseCommand):
    help = __doc__

    def handle(self, *args, **opts):
        if not Product.objects.exists():
            call_command("seed_catalog", images=str(IMAGES))
        user, password = os.environ.get("ADMIN_USERNAME"), os.environ.get("ADMIN_PASSWORD")
        if user and password:
            User = get_user_model()
            if not User.objects.filter(username=user).exists():
                User.objects.create_superuser(user, os.environ.get("ADMIN_EMAIL", ""), password)
                self.stdout.write(self.style.SUCCESS(f"Created owner login {user}."))
