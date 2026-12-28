"""Settings for the back-office demo on Vercel. Not for the live shop: data resets whenever Vercel restarts.

Access is limited by Vercel Authentication on the project, and visitors who get through are signed in as the
demo owner automatically (see config/demo_login.py), so there is no password to share.
"""
import os
import secrets

os.environ.setdefault("DJANGO_DEBUG", "0")
os.environ.setdefault("DJANGO_SECRET_KEY", secrets.token_urlsafe(50))
os.environ.setdefault("DJANGO_SSL_REDIRECT", "0")  # Vercel already serves https only

from .settings import *  # noqa: E402,F401,F403
from .settings import BASE_DIR, MIDDLEWARE  # noqa: E402

ALLOWED_HOSTS = [".vercel.app"]
CSRF_TRUSTED_ORIGINS = ["https://*.vercel.app"]
DATABASES = {"default": {"ENGINE": "django.db.backends.sqlite3", "NAME": "/tmp/cuteflowers/db.sqlite3"}}
MEDIA_ROOT = "/tmp/cuteflowers/media"
STATIC_ROOT = BASE_DIR / "demo" / "static"
STORAGES = {
    "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
    "staticfiles": {"BACKEND": "django.contrib.staticfiles.storage.StaticFilesStorage"},
}
MIDDLEWARE = [*MIDDLEWARE, "config.demo_login.DemoLoginMiddleware"]
