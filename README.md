# Nyam & Scram — Website, Ordering Backend & Admin

Authentic Jamaican restaurant in Point District, Jamaica. This repo is a
**self-hostable** website + ordering backend + admin CMS, packaged to deploy on
a **Dokploy VPS** with one `docker-compose.yml`.

It blends the polished dark/gold ordering site with the warmer "food-tour"
concept: it keeps the full cart + menu and adds **customer testimonials**, a
**Nyam Shop** (merch, added to the same cart), a **catering/booking** form, and a
bold **catering CTA** band.

---

## What changed from the old version

The previous site was static HTML wired to **cloud Supabase**, and orders only
opened a WhatsApp link (nothing was recorded). This version:

- **Replaces Supabase with a self-hosted Node/Express + Postgres backend** you own.
- **Records every order** in the database, with a checkout form (delivery/pickup,
  zone-based delivery fee, address, notes) and a **Telegram** alert to the kitchen.
- Adds a **catering/event booking** form that posts to the backend too.
- Adds **Orders**, **Bookings**, **Shop** and **Testimonials** tabs to the admin.
- Ships as **Docker Compose** for one-click Dokploy deploys.

WhatsApp ordering is still available as a secondary option.

---

## Structure

```
.
├── docker-compose.yml      ← full stack (app + Postgres)
├── .env.example            ← config (copy to .env / paste into Dokploy)
├── DEPLOY.md               ← Dokploy deployment guide
├── api/                    ← Node/Express backend
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│       ├── server.js       ← serves API + static site + /uploads
│       ├── db.js           ← Postgres pool, runs schema + seed on boot
│       ├── schema.sql      ← tables (idempotent)
│       ├── seed.sql        ← initial menu/hours/zones/etc (first run only)
│       ├── auth.js         ← admin login (password → JWT)
│       ├── telegram.js     ← order/booking notifications
│       └── routes/
│           ├── public.js   ← GET menu/specials/... + POST orders/bookings
│           └── admin.js    ← protected CRUD + orders/bookings/uploads
└── web/                    ← static site (served by the app)
    ├── index.html          ← public website + cart + checkout + booking
    ├── admin.html          ← admin dashboard (token auth)
    └── assets/
```

The original static site is preserved untouched in `nyamnscram.jam/` for reference.

---

## Tech

| Layer    | Choice |
|----------|--------|
| Frontend | Static HTML + Tailwind (CDN), vanilla JS |
| Backend  | Node 20 + Express, `pg`, `jsonwebtoken`, `multer` |
| Database | Postgres 16 |
| Alerts   | Telegram Bot API |
| Hosting  | Dokploy (Docker Compose) on a VPS |
| Ordering | Stored in DB + Telegram alert (WhatsApp link as fallback) |

No bundler, no cloud SaaS dependency.

---

## API quick reference

Public:
`GET /api/menu` · `/specials` · `/announcement` · `/hours` · `/zones` ·
`/gallery` · `/testimonials` · `/products` · `/settings` ·
`POST /api/orders` · `POST /api/bookings`

Admin (Bearer token from `POST /api/admin/login`):
generic CRUD at `/api/admin/<resource>` for
`categories|menu_items|specials|delivery_zones|gallery|testimonials|products`,
plus `/api/admin/x/{announcement|hours|settings|orders|bookings|upload}`.

Order totals (and the delivery fee) are **recalculated server-side** from the
prices in the database — the client cannot set its own prices.

---

## Deploy

See **[DEPLOY.md](DEPLOY.md)**. TL;DR: create a Dokploy *Compose* app from this
repo, set the env vars from `.env.example`, point your domain at port `3000`,
deploy. Edit content at `/admin.html`.
