# Nyam & Scram — Website & Admin Dashboard

**V1 — 2026-03-25**

Jamaican restaurant website with a live Supabase-powered admin dashboard.
Point District, Jamaica.

---

## What This Is

A static HTML5 website + admin panel for **Nyam & Scram**, an authentic Jamaican jerk restaurant. The site handles WhatsApp-based ordering with island-wide delivery. The admin dashboard connects to Supabase for real-time content management — menu, specials, hours, gallery, delivery zones, announcements and settings.

---

## File Structure

```
joat_nyam_and_scrum/
├── index.html              ← Public-facing website
├── admin.html              ← Admin dashboard (password protected)
├── supabase-setup.sql      ← Run once in Supabase SQL Editor to set up DB
├── README.md               ← This file
└── assets/
    └── images/
        ├── logo.jpeg               ← Brand logo (used in navbar, footer, favicon)
        ├── nyamNscram_banner.png      ← Hero banner / About section image
        ├── hero-chef.jpg           ← Hero background (chef with jerk platters)
        ├── about-packaging.jpg     ← Food packaging photo
        ├── tshirt_design.jpeg      ← Brand t-shirt design reference
        ├── favicon.svg             ← Legacy favicon (replaced by logo.jpeg)
        ├── menu-jerk-classics.jpg  ← Jerk menu card
        ├── menu-jerk-wings.jpg     ← Wings card
        ├── menu-honey-wings.jpg    ← Honey Sriracha Wings card
        ├── menu-honey-sriracha-wings.jpg
        ├── menu-lemon-wings.jpg
        ├── menu-lemon-pepper-wings.jpg
        ├── menu-garlic-parmesan-wings.jpg
        ├── menu-plain-wings.jpg
        ├── menu-chinese-chicken.jpg
        ├── menu-soup.jpg           ← Standing in for Jerk Fish (replace when available)
        └── gallery-salad.jpg
```

---

## Tech Stack

| Layer      | Choice                                        |
|------------|-----------------------------------------------|
| HTML       | HTML5, single file per page                   |
| CSS        | Tailwind CSS via CDN + custom `<style>`        |
| Fonts      | Bebas Neue (headings) + Space Grotesk (body)  |
| Icons      | Google Material Symbols (CDN)                 |
| Backend    | Supabase (Postgres + Auth + Storage)          |
| QR Code    | qrcodejs via CDN                              |
| Hosting    | Truehost (static file hosting)                |
| Ordering   | WhatsApp deep links (wa.me)                   |

No build tools. No Node.js. No bundler.

---

## Key Configuration

| Setting             | Value / Location                                  |
|---------------------|---------------------------------------------------|
| WhatsApp number     | `18763851984` — hardcoded in `index.html` JS      |
| Primary phone       | `876-346-4161`                                    |
| Secondary phone     | `876-385-1984`                                    |
| Supabase URL        | `https://unljsvyjyajotnchpiqj.supabase.co`       |
| Anon key            | In `<script>` block of both `index.html` and `admin.html` |
| Admin email         | `kabura.n.joan@gmail.com` (hardcoded in admin.html for now) |
| Admin password      | Client-side check — prototype only (see Deployment) |
| Canonical URL       | `https://nyamandscram.com/` (update when live)    |

---

## Supabase Database

Tables created by `supabase-setup.sql`:

| Table            | Purpose                              |
|------------------|--------------------------------------|
| `categories`     | Menu categories (Mains, Sides, etc.) |
| `menu_items`     | Menu items with price, image, spice  |
| `specials`       | Time-limited daily specials          |
| `announcement`   | Top-bar announcement text            |
| `opening_hours`  | Per-day open/close times             |
| `delivery_zones` | Delivery areas and fees              |
| `gallery`        | Gallery image URLs                   |
| `settings`       | Site-wide contact/brand settings     |

RLS is enabled. Public can read all tables. Authenticated users can write.
Anon write policies were also added for prototype — **remove before deployment**.

---

## Admin Dashboard

Access: `http://yourdomain.com/admin.html`

Current login: password-only (prototype mode) — enter the shared password.

Sections:
- **Menu Items** — add, edit, delete, toggle availability, mark featured
- **Categories** — create and colour-code menu sections
- **Specials** — time-limited deals with start/end dates
- **Announcement** — edit the top bar message
- **Opening Hours** — set per-day times or mark closed
- **Delivery Zones** — manage areas and fees
- **Gallery** — upload images to Supabase Storage
- **Settings** — update phone, email, social links

Image uploads require a `media` storage bucket in Supabase (public). See setup SQL.

---

## Menu Prices (V1 seed data)

| Item                      | Price (JMD) |
|---------------------------|-------------|
| Jerk Chicken Quarter      | J$550       |
| Jerk Chicken Half         | J$950       |
| Jerk Pork Ribs            | J$1,200     |
| Jerk Fish                 | J$750       |
| Jerk Wings (6 pcs)        | J$650       |
| Honey Sriracha Wings      | J$650       |
| Festival Dumplings        | J$250       |
| Rice & Peas               | J$200       |
| Fried Plantain            | J$200       |
| Jamaican Ginger Beer      | J$200       |
| Sorrel Hibiscus           | J$200       |
| Fresh Coconut Water       | J$150       |
| Soft Drinks               | J$100       |

Minimum order: **J$500**

---

## Local Development

```bash
python -m http.server 8080
# index.html → http://localhost:8080
# admin.html → http://localhost:8080/admin.html
```

---

## Deployment Checklist (Before Go-Live)

- [ ] Remove anon write RLS policies from Supabase
- [ ] Restore Supabase email+password auth in `admin.html`
- [ ] Move `admin.html` to a non-obvious filename
- [ ] Create Supabase Storage `media` bucket (public)
- [ ] Update canonical URL in `index.html` to live domain
- [ ] Upload all files to Truehost via cPanel or FTP
- [ ] Ensure `index.html` is at root of public directory
- [ ] Hard-refresh and confirm Supabase data loads on live site

---

## Site Sections (top to bottom)

1. Announcement bar — live from Supabase, scrolls away on scroll
2. Navbar — sticky, logo, mobile hamburger, cart icon
3. Hero — chef photo background, gold CTAs
4. Features strip — delivery time / zones / payment
5. Company Banner — full-width brand banner
6. About — brand story, chef image, feature checklist
7. Menu — live from Supabase (falls back to static)
8. Daily Specials — shown when active specials exist in DB
9. How to Order — 3-step WhatsApp process
10. Call Ahead Pick Up — phone CTAs over banner
11. Delivery Zones — live from Supabase + embedded map
12. Gallery — live from Supabase (falls back to static photos)
13. Footer — contact, hours, socials, QR code (→ WhatsApp order)
14. Cart drawer — slide-in, sends order summary to WhatsApp
15. Floating WhatsApp button — always visible
