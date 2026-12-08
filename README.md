# Cute Flowers

Website for Cute Flowers, a boutique flower shop in Meydan, Dubai.

- `frontend/` — Next.js 16 (App Router, TypeScript, Tailwind CSS 4, Motion, Lenis). Liquid-glass, Apple-style design with a video hero and scroll-driven animations.
- `backend/` — Django 6 + Django REST Framework API. The Django admin is the shop's back office (orders, products, prices, delivery slots and areas, messages).
- `preview/` — Vite build of the front end used only for the shareable design preview.

## Run locally

```bash
# API on http://localhost:8000 (admin at /admin/)
cd backend
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
.venv/bin/python manage.py migrate
.venv/bin/python manage.py seed_catalog --images ../frontend/public/images
.venv/bin/python manage.py createsuperuser
.venv/bin/python manage.py runserver

# Site on http://localhost:3000
cd frontend
cp .env.example .env.local      # NEXT_PUBLIC_API_URL=http://localhost:8000
npm install
npm run dev
```

Without `NEXT_PUBLIC_API_URL` the site runs on its built-in sample catalogue and forms don't send anything (design preview mode).
In development the API returns login codes in its response and the browser console logs them; email goes to the Django console.

Tests: `cd backend && .venv/bin/python manage.py test`

## API (all under `/api/`)

| Method | Path | What |
| --- | --- | --- |
| GET | `catalog` | Shop settings, products with sizes, occasions, palettes, flower types, add-ons, delivery slots and areas, custom budgets |
| GET | `products/<slug>` | One product |
| POST | `orders` | Place an order. Prices, add-ons, custom bouquet budget and delivery fee are all computed on the server |
| GET | `orders/track/<number>` | Public status timeline (no personal data) |
| POST | `auth/code`, `auth/verify`, `auth/logout` | One-time-code login by UAE mobile or email; returns a token |
| GET/PATCH | `me` | Account details |
| GET | `me/orders` | Order history |
| CRUD | `me/addresses` | Saved addresses |
| POST | `contact`, `newsletter` | Contact form, newsletter sign-up |

## Before launch

- Payment: card and Apple Pay orders are saved as "Awaiting payment". Connect a payment provider (e.g. Stripe, Network International, Telr) to `orders/views.py:create_order` and return its `payment_url`.
- SMS / WhatsApp for login codes: wire a provider in `backend/accounts/delivery.py` (email codes already work through Django's mail settings).
- Production settings via env: `DJANGO_DEBUG=0`, `DJANGO_SECRET_KEY`, `DJANGO_ALLOWED_HOSTS`, `DJANGO_CSRF_TRUSTED_ORIGINS`, `CORS_ALLOWED_ORIGINS`, `POSTGRES_*`, `EMAIL_*`, `DEFAULT_FROM_EMAIL`, `SHOP_NOTIFY_EMAILS`. Serve with `gunicorn config.wsgi`, run `collectstatic`, and keep `media/` on persistent storage.

Static preview build (used for design reviews): `PREVIEW_EXPORT=1 npm run build` → `frontend/out/`.

## Design system

Tokens in `frontend/src/app/globals.css` mirror the Figma variables (`accent-colors`, `Shades`, `glass/*`) in the Cute Flowers Figma file.
Brand fonts: Billa Mount (script), Calming (display), Montserrat (text), served locally from `src/app/fonts/`.

## Imagery

Product photos and the hero video are AI-generated placeholders made for the design preview. Replace them with real shop photography before launch.
