import express from 'express';
import 'express-async-errors';
import cors from 'cors';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { initDb } from './db.js';
import publicRoutes from './routes/public.js';
import adminRoutes from './routes/admin.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));

// API
app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api', publicRoutes);
app.use('/api/admin', adminRoutes);

// Uploaded images (persistent volume)
const UPLOAD_DIR = process.env.UPLOAD_DIR || join(process.cwd(), 'uploads');
app.use('/uploads', express.static(UPLOAD_DIR));

// Static site (web/ is copied next to the app in the Docker image;
// WEB_DIR overrides for local dev outside Docker)
const WEB_DIR = process.env.WEB_DIR || join(__dirname, '..', 'web');
app.use(express.static(WEB_DIR));

// JSON error handler — keeps a single failing query from taking down the server.
app.use((err, req, res, _next) => {
  console.error('[error]', req.method, req.path, '-', err.message);
  res.status(500).json({ error: 'Server error' });
});

const PORT = process.env.PORT || 3000;
initDb()
  .then(() => app.listen(PORT, () => console.log(`[server] listening on :${PORT}`)))
  .catch(err => { console.error('[server] failed to start:', err); process.exit(1); });
