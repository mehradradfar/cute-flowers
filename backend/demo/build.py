"""Rebuild demo/db.sqlite3 and demo/static for the Vercel demo. Run from backend/: python demo/build.py"""
import datetime
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent
work = Path(tempfile.mkdtemp())
env = {**os.environ, "DJANGO_SETTINGS_MODULE": "config.settings", "DJANGO_MEDIA_ROOT": str(work / "media")}
db = BASE / "db.sqlite3"
backup = db.with_suffix(".bak") if db.exists() else None
if backup:
    db.rename(backup)
try:
    run = lambda *a: subprocess.run([sys.executable, "manage.py", *a], cwd=BASE, env=env, check=True)
    run("migrate", "--noinput")
    run("seed_catalog", "--images", "catalog/fixtures/images")
    script = f"""
import datetime
from django.contrib.auth import get_user_model
from catalog.models import Product, DeliveryArea, DeliverySlot
from contact.models import ContactMessage
from orders.services import place_order
U = get_user_model(); u = U.objects.create_superuser('demo', '', None); u.first_name = 'Demo'; u.save()
tomorrow = datetime.date.today() + datetime.timedelta(days=1)
areas = list(DeliveryArea.objects.values_list('name', flat=True)); slots = list(DeliverySlot.objects.values_list('label', flat=True))
people = [('Sara Ahmed (test)', 'Layla Hassan'), ('Omar Khalid (test)', 'Mariam Saeed'), ('Nadia Rahman (test)', 'Fatima Ali')]
for i, (s, r) in enumerate(people):
    p = Product.objects.order_by('position')[i * 3]
    place_order(dict(sender_name=s, sender_phone='0501234567', email=f'test{{i}}@example.com', recipient_name=r,
        recipient_phone='0559876543', area=areas[i % len(areas)], address='Villa 12, Street 4',
        delivery_date=tomorrow + datetime.timedelta(days=i // 2), delivery_slot=slots[i % len(slots)], card_face='signature',
        card_message='Happy birthday!', payment_method=['cod', 'card', 'cod'][i],
        items=[dict(product=p.slug, size=p.sizes.first().code, qty=1, add_ons=[], note='')]), user=None)
ContactMessage.objects.create(name='Test visitor', email='visitor@example.com', message='Do you deliver to Abu Dhabi?')
"""
    run("shell", "-c", script)
    shutil.copy(db, BASE / "demo" / "db.sqlite3")
    shutil.rmtree(BASE / "demo" / "static", ignore_errors=True)
    subprocess.run([sys.executable, "manage.py", "collectstatic", "--noinput", "-v", "0"], cwd=BASE, check=True,
                   env={**env, "DJANGO_SETTINGS_MODULE": "config.settings_vercel"})
finally:
    db.unlink(missing_ok=True)
    if backup:
        backup.rename(db)
    shutil.rmtree(work, ignore_errors=True)
print("Demo data rebuilt.")
