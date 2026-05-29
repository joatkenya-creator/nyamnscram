-- ============================================================
--  Nyam & Scram — Postgres schema (idempotent)
--  Runs automatically on API start-up.
-- ============================================================

CREATE TABLE IF NOT EXISTS categories (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text NOT NULL,
  color       text DEFAULT '#D4AF37',
  sort_order  int  DEFAULT 0
);

CREATE TABLE IF NOT EXISTS menu_items (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id  uuid REFERENCES categories(id) ON DELETE SET NULL,
  name         text NOT NULL,
  description  text,
  price        numeric NOT NULL DEFAULT 0,
  image_url    text,
  available    boolean DEFAULT true,
  featured     boolean DEFAULT false,
  spice_level  text DEFAULT 'none',
  sort_order   int  DEFAULT 0
);

CREATE TABLE IF NOT EXISTS specials (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title        text NOT NULL,
  description  text,
  price        numeric,
  image_url    text,
  active       boolean DEFAULT true,
  start_date   date,
  end_date     date,
  created_at   timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS announcement (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  text        text,
  active      boolean DEFAULT true,
  updated_at  timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS opening_hours (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  day         text UNIQUE NOT NULL,
  day_order   int  DEFAULT 0,
  open_time   text DEFAULT '11:00',
  close_time  text DEFAULT '22:00',
  closed      boolean DEFAULT false
);

CREATE TABLE IF NOT EXISTS delivery_zones (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text NOT NULL,
  fee         numeric DEFAULT 0,
  active      boolean DEFAULT true,
  sort_order  int DEFAULT 0
);

CREATE TABLE IF NOT EXISTS gallery (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  image_url   text NOT NULL,
  alt_text    text,
  sort_order  int DEFAULT 0
);

CREATE TABLE IF NOT EXISTS settings (
  key         text PRIMARY KEY,
  value       text,
  updated_at  timestamptz DEFAULT now()
);

-- ── Blended-in features ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS testimonials (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text NOT NULL,
  location    text,
  rating      int  DEFAULT 5,
  text        text NOT NULL,
  active      boolean DEFAULT true,
  sort_order  int DEFAULT 0
);

-- Merch / "Nyam Shop" products
CREATE TABLE IF NOT EXISTS products (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name         text NOT NULL,
  description  text,
  price        numeric NOT NULL DEFAULT 0,
  image_url    text,
  available    boolean DEFAULT true,
  sort_order   int DEFAULT 0
);

-- ── Orders captured from the website ─────────────────────────
CREATE TABLE IF NOT EXISTS orders (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ref           text,                       -- short human reference e.g. NS-3F9K
  created_at    timestamptz DEFAULT now(),
  status        text DEFAULT 'new',         -- new | preparing | ready | completed | cancelled
  customer_name text NOT NULL,
  phone         text NOT NULL,
  fulfilment    text DEFAULT 'delivery',    -- delivery | pickup
  address       text,
  zone          text,
  delivery_fee  numeric DEFAULT 0,
  items         jsonb NOT NULL DEFAULT '[]',
  subtotal      numeric DEFAULT 0,
  total         numeric DEFAULT 0,
  notes         text
);
CREATE INDEX IF NOT EXISTS orders_created_idx ON orders (created_at DESC);

-- ── Catering / event bookings ────────────────────────────────
CREATE TABLE IF NOT EXISTS bookings (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ref         text,
  created_at  timestamptz DEFAULT now(),
  status      text DEFAULT 'new',           -- new | confirmed | done | cancelled
  name        text NOT NULL,
  phone       text NOT NULL,
  email       text,
  event_date  date,
  party_size  int,
  event_type  text,
  notes       text
);
CREATE INDEX IF NOT EXISTS bookings_created_idx ON bookings (created_at DESC);
