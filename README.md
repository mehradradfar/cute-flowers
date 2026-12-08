# Cute Flowers

Website for Cute Flowers, a boutique flower shop in Meydan, Dubai.

- `frontend/` — Next.js 16 (App Router, TypeScript, Tailwind CSS 4, Motion, Lenis). Liquid-glass, Apple-style design with a video hero and scroll-driven animations.
- `backend/` — Django API and CMS (coming in step 4–5).

## Run the front end

```bash
cd frontend
npm install
npm run dev            # http://localhost:3000
```

Static preview build (used for design reviews): `PREVIEW_EXPORT=1 npm run build` → `frontend/out/`.

## Design system

Tokens in `frontend/src/app/globals.css` mirror the Figma variables (`accent-colors`, `Shades`, `glass/*`) in the Cute Flowers Figma file.
Brand fonts: Billa Mount (script), Calming (display), Montserrat (text), served locally from `src/app/fonts/`.

## Imagery

Product photos and the hero video are AI-generated placeholders made for the design preview. Replace them with real shop photography before launch.
