import { Router } from 'express';
import multer from 'multer';
import { extname, join } from 'node:path';
import { mkdirSync } from 'node:fs';
import { query } from '../db.js';
import { login, requireAdmin } from '../auth.js';

const router = Router();

// ── Login (public) ───────────────────────────────────────────
router.post('/login', (req, res) => {
  const token = login((req.body || {}).password);
  if (!token) return res.status(401).json({ error: 'Incorrect password.' });
  res.json({ token });
});

// Everything below requires a valid admin token.
router.use(requireAdmin);

// ── Generic CRUD for simple resources ────────────────────────
// Each entry whitelists writable columns (prevents SQL/column injection)
// and defines the list ordering.
const RESOURCES = {
  categories:     { cols: ['name', 'color', 'sort_order'], order: 'sort_order, name' },
  menu_items:     { cols: ['category_id', 'name', 'description', 'price', 'image_url', 'available', 'featured', 'spice_level', 'sort_order'], order: 'sort_order, name' },
  specials:       { cols: ['title', 'description', 'price', 'image_url', 'active', 'start_date', 'end_date'], order: 'created_at DESC' },
  delivery_zones: { cols: ['name', 'fee', 'active', 'sort_order'], order: 'sort_order, name' },
  gallery:        { cols: ['image_url', 'alt_text', 'sort_order'], order: 'sort_order' },
  testimonials:   { cols: ['name', 'location', 'rating', 'text', 'active', 'sort_order'], order: 'sort_order, id' },
  products:       { cols: ['name', 'description', 'price', 'image_url', 'available', 'sort_order'], order: 'sort_order, name' },
};

const nullable = v => (v === '' ? null : v);

router.get('/:resource', async (req, res, next) => {
  const cfg = RESOURCES[req.params.resource];
  if (!cfg) return next();
  const { rows } = await query(`SELECT * FROM ${req.params.resource} ORDER BY ${cfg.order}`);
  res.json(rows);
});

router.post('/:resource', async (req, res, next) => {
  const cfg = RESOURCES[req.params.resource];
  if (!cfg) return next();
  const cols = cfg.cols.filter(c => req.body[c] !== undefined);
  if (!cols.length) return res.status(400).json({ error: 'No fields provided.' });
  const vals = cols.map(c => nullable(req.body[c]));
  const placeholders = cols.map((_, i) => `$${i + 1}`).join(', ');
  const { rows } = await query(
    `INSERT INTO ${req.params.resource} (${cols.join(', ')}) VALUES (${placeholders}) RETURNING *`,
    vals
  );
  res.status(201).json(rows[0]);
});

router.put('/:resource/:id', async (req, res, next) => {
  const cfg = RESOURCES[req.params.resource];
  if (!cfg) return next();
  const cols = cfg.cols.filter(c => req.body[c] !== undefined);
  if (!cols.length) return res.status(400).json({ error: 'No fields provided.' });
  const set = cols.map((c, i) => `${c} = $${i + 1}`).join(', ');
  const vals = cols.map(c => nullable(req.body[c]));
  vals.push(req.params.id);
  const { rows } = await query(
    `UPDATE ${req.params.resource} SET ${set} WHERE id = $${vals.length} RETURNING *`,
    vals
  );
  if (!rows[0]) return res.status(404).json({ error: 'Not found.' });
  res.json(rows[0]);
});

router.delete('/:resource/:id', async (req, res, next) => {
  if (!RESOURCES[req.params.resource]) return next();
  await query(`DELETE FROM ${req.params.resource} WHERE id = $1`, [req.params.id]);
  res.json({ ok: true });
});

// ── Announcement (singleton) ─────────────────────────────────
router.get('/x/announcement', async (_req, res) => {
  const { rows } = await query('SELECT * FROM announcement LIMIT 1');
  res.json(rows[0] || null);
});
router.put('/x/announcement', async (req, res) => {
  const { text, active } = req.body || {};
  const { rows: ex } = await query('SELECT id FROM announcement LIMIT 1');
  if (ex[0]) {
    await query('UPDATE announcement SET text=$1, active=$2, updated_at=now() WHERE id=$3', [text, !!active, ex[0].id]);
  } else {
    await query('INSERT INTO announcement (text, active) VALUES ($1,$2)', [text, !!active]);
  }
  res.json({ ok: true });
});

// ── Opening hours (bulk upsert) ──────────────────────────────
router.put('/x/hours', async (req, res) => {
  const days = Array.isArray(req.body) ? req.body : [];
  for (const d of days) {
    await query(
      `INSERT INTO opening_hours (day, day_order, open_time, close_time, closed)
       VALUES ($1,$2,$3,$4,$5)
       ON CONFLICT (day) DO UPDATE
         SET day_order=$2, open_time=$3, close_time=$4, closed=$5`,
      [d.day, d.day_order, d.open_time, d.close_time, !!d.closed]
    );
  }
  res.json({ ok: true });
});

// ── Settings (key/value upsert) ──────────────────────────────
router.put('/x/settings', async (req, res) => {
  const entries = Object.entries(req.body || {});
  for (const [key, value] of entries) {
    await query(
      `INSERT INTO settings (key, value) VALUES ($1,$2)
       ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=now()`,
      [key, String(value ?? '')]
    );
  }
  res.json({ ok: true });
});

// ── Orders ───────────────────────────────────────────────────
router.get('/x/orders', async (req, res) => {
  const status = req.query.status;
  const { rows } = status
    ? await query('SELECT * FROM orders WHERE status=$1 ORDER BY created_at DESC LIMIT 200', [status])
    : await query('SELECT * FROM orders ORDER BY created_at DESC LIMIT 200');
  res.json(rows);
});
router.patch('/x/orders/:id', async (req, res) => {
  const { status } = req.body || {};
  const { rows } = await query('UPDATE orders SET status=$1 WHERE id=$2 RETURNING *', [status, req.params.id]);
  if (!rows[0]) return res.status(404).json({ error: 'Not found.' });
  res.json(rows[0]);
});

// ── Bookings ─────────────────────────────────────────────────
router.get('/x/bookings', async (_req, res) => {
  const { rows } = await query('SELECT * FROM bookings ORDER BY created_at DESC LIMIT 200');
  res.json(rows);
});
router.patch('/x/bookings/:id', async (req, res) => {
  const { status } = req.body || {};
  const { rows } = await query('UPDATE bookings SET status=$1 WHERE id=$2 RETURNING *', [status, req.params.id]);
  if (!rows[0]) return res.status(404).json({ error: 'Not found.' });
  res.json(rows[0]);
});

// ── Image upload (stored on a persistent volume, served at /uploads) ──
const UPLOAD_DIR = process.env.UPLOAD_DIR || join(process.cwd(), 'uploads');
try { mkdirSync(UPLOAD_DIR, { recursive: true }); }
catch (e) { console.warn('[upload] could not create', UPLOAD_DIR, '-', e.message); }
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${Math.round(Math.random() * 1e6)}${extname(file.originalname)}`),
});
const upload = multer({ storage, limits: { fileSize: 8 * 1024 * 1024 } });

router.post('/x/upload', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded.' });
  res.json({ url: `/uploads/${req.file.filename}` });
});

export default router;
