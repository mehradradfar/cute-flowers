# Cute Flowers

Website for Cute Flowers, a boutique flower shop in Meydan, Dubai.

- `frontend/` — Next.js 16 (App Router, TypeScript, Tailwind CSS 4, Motion, Lenis). Liquid-glass, Apple-style design with a video hero and scroll-driven animations.
- `backend/` — Django 6 + Django REST Framework API, plus the shop's back office / CMS at `/admin/` (django-unfold): dashboard of today's deliveries, orders with printable delivery slips and cards, products with sizes and photo galleries, all page text (home hero and video, about, contact, FAQs, terms, privacy), delivery fees, slots and areas, messages and customers.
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
| GET | `catalog` | Shop settings, products with sizes and photos, occasions, palettes, flower types, add-ons, delivery slots and areas, custom budgets, and all editable page text (`content`) |
| GET | `products/<slug>` | One product |
| POST | `orders` | Place an order. Prices, add-ons, custom bouquet budget and delivery fee are all computed on the server |
| GET | `orders/track/<number>` | Public status timeline (no personal data) |
| POST | `auth/code`, `auth/verify`, `auth/logout` | One-time-code login by UAE mobile or email; returns a token |
| GET/PATCH | `me` | Account details |
| GET | `me/orders` | Order history |
| CRUD | `me/addresses` | Saved addresses |
| POST | `orders/<number>/payment/verify` | Confirms a card / Apple Pay payment with the provider after the customer returns |
| POST | `orders/<number>/payment/retry` | A fresh payment link for an unpaid card order |
| POST | `payments/stripe/webhook` | Stripe payment confirmation (signature checked) |
| POST | `contact`, `newsletter` | Contact form, newsletter sign-up |

## Going live

Everything is configured by environment variables; see `backend/.env.example`.

1. **Host the back end.** `backend/Dockerfile` runs on Render, Railway, Fly.io or any Docker host. Add a Postgres database (`DATABASE_URL`) and a persistent disk for uploads (`DJANGO_MEDIA_ROOT`). Migrations run on start. Then create the owner login once: `python manage.py createsuperuser`, and load the starting catalogue with `python manage.py seed_catalog`.
2. **Payments.** Set `PAYMENT_PROVIDER=ngenius` with `NGENIUS_API_KEY` and `NGENIUS_OUTLET_REF` (Network International), or `PAYMENT_PROVIDER=stripe` with `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` (webhook URL: `/api/payments/stripe/webhook`). Card and Apple Pay orders then go to the provider's secure page and come back to `/checkout/return`. Without a provider, they're saved as "Awaiting payment".
3. **SMS / WhatsApp login codes.** Set `SMS_PROVIDER=twilio` with `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` and `TWILIO_FROM` (or `TWILIO_WHATSAPP_FROM` to send by WhatsApp). Email codes work through the `EMAIL_*` settings.
4. **Connect the site.** In Vercel, set `NEXT_PUBLIC_API_URL` to the back end's address and redeploy. Content edited in the back office shows on the site within a minute.

Static preview build (used for design reviews): `PREVIEW_EXPORT=1 npm run build` → `frontend/out/`.

## Design system

Tokens in `frontend/src/app/globals.css` mirror the Figma variables (`accent-colors`, `Shades`, `glass/*`) in the Cute Flowers Figma file.
Brand fonts: Billa Mount (script), Calming (display), Montserrat (text), served locally from `src/app/fonts/`.

## Imagery

Product photos and the hero video are AI-generated placeholders made for the design preview. Replace them with real shop photography before launch.
