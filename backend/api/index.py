"""Vercel entry point for the Cute Flowers back-office DEMO (branch vercel-cms-demo only).

Each server instance starts from the demo database in demo/db.sqlite3, copied to /tmp.
Changes last only until Vercel restarts the instance, so this is for looking around, not for running the shop.
"""
import os
import shutil
import sys
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BASE))
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings_vercel")

TMP = Path("/tmp/cuteflowers")
if not (TMP / "db.sqlite3").exists():
    TMP.mkdir(parents=True, exist_ok=True)
    shutil.copy(BASE / "demo" / "db.sqlite3", TMP / "db.sqlite3")
    shutil.copytree(BASE / "catalog" / "fixtures" / "images", TMP / "media", dirs_exist_ok=True)

from django.core.wsgi import get_wsgi_application  # noqa: E402

app = get_wsgi_application()
