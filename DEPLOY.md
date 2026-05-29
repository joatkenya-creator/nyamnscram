# Deploying Nyam & Scram on a Dokploy VPS

This project is a single **docker-compose** stack:

| Service | What it is |
|---------|------------|
| `app`   | Node/Express API **+** the static website (`web/`), served on port `3000` |
| `db`    | Postgres 16 (orders, menu, specials, bookings, etc.) |

Customer orders and catering bookings are stored in Postgres and pushed to a
**Telegram** chat. The owner edits everything (menu, daily specials, hours,
gallery, shop, reviews) from `/admin.html`.

---

## 1. Prerequisites

- A VPS with **Dokploy** installed (https://dokploy.com).
- This project in a Git repo Dokploy can reach (GitHub/GitLab), **or** uploaded
  to the server. Dokploy builds the image from `api/Dockerfile`.
- (Recommended) A Telegram bot for order alerts — see section 4.

---

## 2. Create the app in Dokploy

1. In Dokploy: **Create Project → Create Service → Compose**.
2. Point it at this repository (it auto-detects `docker-compose.yml` at the root).
3. Open the service **Environment** tab and paste the variables from
   `.env.example`, filling in real values:

   ```env
   POSTGRES_USER=nyam
   POSTGRES_PASSWORD=<a-strong-password>
   POSTGRES_DB=nyamnscram
   ADMIN_PASSWORD=<the-password-for-/admin.html>
   JWT_SECRET=<a-long-random-string>
   TELEGRAM_BOT_TOKEN=<from-BotFather>
   TELEGRAM_CHAT_ID=<your-chat-id>
   ```

4. **Deploy**. On first boot the API creates all tables and seeds the menu,
   so the site looks complete immediately.

---

## 3. Domain & HTTPS

1. In the service’s **Domains** tab, add your domain (e.g. `nyamandscram.com`).
2. Set the **container port to `3000`**.
3. Enable HTTPS (Dokploy provisions a Let’s Encrypt certificate via Traefik).

That’s it — Dokploy’s built-in proxy terminates TLS and forwards to the app.
The site is at `https://yourdomain`, the dashboard at `https://yourdomain/admin.html`.

---

## 4. Telegram order alerts (recommended)

1. On Telegram, message **@BotFather** → `/newbot` → copy the **bot token** →
   `TELEGRAM_BOT_TOKEN`.
2. Start a chat with your new bot (or add it to a staff group) and send it any
   message.
3. Visit `https://api.telegram.org/bot<TOKEN>/getUpdates` and copy the
   `chat.id` value → `TELEGRAM_CHAT_ID`.
4. Re-deploy (or update env). New orders/bookings now ping that chat instantly.

If these are left blank the site still works — orders are just stored and shown
in the dashboard without a push notification.

---

## 5. Persistent data

Two named Docker volumes survive re-deploys:

- `pgdata` → the Postgres database
- `uploads` → images uploaded from the admin dashboard (served at `/uploads/...`)

Don’t delete these volumes unless you intend to wipe content.
**Back up `pgdata` regularly** (Dokploy has scheduled volume/DB backups).

---

## 6. First-run checklist

- [ ] Set a strong `ADMIN_PASSWORD` and a random `JWT_SECRET`.
- [ ] Log in at `/admin.html` and update **Settings** (WhatsApp number, phones, min order).
- [ ] Add today’s **Specials**, check the **Menu**, **Hours** and **Delivery Zones**.
- [ ] Place a test order on the site → confirm it appears under **Orders** and pings Telegram.
- [ ] Update the canonical/OG URLs in `web/index.html` to your live domain.

---

## Local development (without Docker)

```bash
cd api
npm install
# point at any local Postgres:
export DATABASE_URL=postgres://postgres:postgres@localhost:5432/nyamnscram
export WEB_DIR=../web
export ADMIN_PASSWORD=test JWT_SECRET=dev
npm start
# → http://localhost:3000  and  http://localhost:3000/admin.html
```

Or run the whole stack the same way Dokploy will:

```bash
cp .env.example .env   # edit values
docker compose up --build
# → http://localhost:8080   (host port 8080 maps to the container's 3000)
```
