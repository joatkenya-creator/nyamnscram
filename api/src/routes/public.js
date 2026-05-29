import { Router } from 'express';
import { query } from '../db.js';
import { notifyTelegram, formatOrder, formatBooking } from '../telegram.js';

const router = Router();

// short order reference like NS-7F3K
function makeRef(prefix) {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < 4; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return `${prefix}-${s}`;
}

// ── Public read endpoints ────────────────────────────────────
router.get('/menu', async (_req, res) => {
  const [{ rows: categories }, { rows: items }] = await Promise.all([
    query('SELECT * FROM categories ORDER BY sort_order, name'),
    query('SELECT * FROM menu_items WHERE available = true ORDER BY sort_order, name'),
  ]);
  res.json({ categories, items });
});

router.get('/specials', async (_req, res) => {
  const { rows } = await query(
    `SELECT * FROM specials
     WHERE active = true
       AND (start_date IS NULL OR start_date <= CURRENT_DATE)
       AND (end_date   IS NULL OR end_date   >= CURRENT_DATE)
     ORDER BY created_at DESC`
  );
  res.json(rows);
});

router.get('/announcement', async (_req, res) => {
  const { rows } = await query('SELECT * FROM announcement WHERE active = true LIMIT 1');
  res.json(rows[0] || null);
});

router.get('/hours', async (_req, res) => {
  const { rows } = await query('SELECT * FROM opening_hours ORDER BY day_order');
  res.json(rows);
});

router.get('/zones', async (_req, res) => {
  const { rows } = await query('SELECT * FROM delivery_zones WHERE active = true ORDER BY sort_order, name');
  res.json(rows);
});

router.get('/gallery', async (_req, res) => {
  const { rows } = await query('SELECT * FROM gallery ORDER BY sort_order');
  res.json(rows);
});

router.get('/testimonials', async (_req, res) => {
  const { rows } = await query('SELECT * FROM testimonials WHERE active = true ORDER BY sort_order, id');
  res.json(rows);
});

router.get('/products', async (_req, res) => {
  const { rows } = await query('SELECT * FROM products WHERE available = true ORDER BY sort_order, name');
  res.json(rows);
});

router.get('/settings', async (_req, res) => {
  const { rows } = await query('SELECT key, value FROM settings');
  res.json(Object.fromEntries(rows.map(r => [r.key, r.value])));
});

// ── Order capture ────────────────────────────────────────────
router.post('/orders', async (req, res) => {
  try {
    const b = req.body || {};
    const items = Array.isArray(b.items) ? b.items : [];
    if (!b.customer_name || !b.phone || items.length === 0) {
      return res.status(400).json({ error: 'Name, phone and at least one item are required.' });
    }

    // Recompute totals server-side from the prices we hold — never trust the client.
    const names = items.map(i => String(i.name));
    const { rows: priced } = await query(
      `SELECT name, price FROM menu_items WHERE name = ANY($1)
       UNION ALL SELECT name, price FROM products WHERE name = ANY($1)`,
      [names]
    );
    const priceMap = Object.fromEntries(priced.map(r => [r.name, Number(r.price)]));

    const cleanItems = items.map(i => {
      const price = priceMap[i.name] ?? (Number(i.price) || 0); // fall back to client price for ad-hoc items
      const qty = Math.max(1, parseInt(i.qty) || 1);
      return { name: String(i.name), price, qty };
    });
    const subtotal = cleanItems.reduce((s, i) => s + i.price * i.qty, 0);

    const fulfilment = b.fulfilment === 'pickup' ? 'pickup' : 'delivery';
    let deliveryFee = 0;
    let zoneName = null;
    if (fulfilment === 'delivery' && b.zone) {
      const { rows: z } = await query('SELECT name, fee FROM delivery_zones WHERE name = $1 AND active = true', [b.zone]);
      if (z[0]) { deliveryFee = Number(z[0].fee); zoneName = z[0].name; }
    }
    const total = subtotal + deliveryFee;
    const ref = makeRef('NS');

    const { rows } = await query(
      `INSERT INTO orders (ref, customer_name, phone, fulfilment, address, zone, delivery_fee, items, subtotal, total, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
      [ref, b.customer_name, b.phone, fulfilment, b.address || null, zoneName,
       deliveryFee, JSON.stringify(cleanItems), subtotal, total, b.notes || null]
    );
    const order = rows[0];

    notifyTelegram(formatOrder(order)); // fire-and-forget
    res.status(201).json({ ok: true, ref: order.ref, id: order.id, subtotal, delivery_fee: deliveryFee, total });
  } catch (err) {
    console.error('[orders] error:', err);
    res.status(500).json({ error: 'Could not place order. Please try again or WhatsApp us.' });
  }
});

// ── Booking / catering capture ───────────────────────────────
router.post('/bookings', async (req, res) => {
  try {
    const b = req.body || {};
    if (!b.name || !b.phone) {
      return res.status(400).json({ error: 'Name and phone are required.' });
    }
    const ref = makeRef('BK');
    const { rows } = await query(
      `INSERT INTO bookings (ref, name, phone, email, event_date, party_size, event_type, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [ref, b.name, b.phone, b.email || null, b.event_date || null,
       b.party_size ? parseInt(b.party_size) : null, b.event_type || null, b.notes || null]
    );
    const booking = rows[0];
    notifyTelegram(formatBooking(booking));
    res.status(201).json({ ok: true, ref: booking.ref, id: booking.id });
  } catch (err) {
    console.error('[bookings] error:', err);
    res.status(500).json({ error: 'Could not submit booking. Please try again.' });
  }
});

export default router;
