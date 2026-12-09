import { Router } from 'express';
import multer from 'multer';
import crypto from 'node:crypto';
import { httpError } from '../utils/httpError.js';

// Google Lens / Bing / Yandex / TinEye can only search an image by public URL
// (Google rejects direct uploads coming from other websites). So we keep the photo
// in memory for a few minutes and give the search engine a link to it.
// Works on a normal server (Render, Railway, local). Not on serverless (Vercel) because memory is not shared.

const router = Router();
const TTL_MS = 15 * 60 * 1000;
const MAX_ITEMS = 100;
const store = new Map();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) =>
    ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)
      ? cb(null, true)
      : cb(httpError(415, 'Use a JPG, PNG or WEBP image for reverse search')),
});

function purge() {
  const now = Date.now();
  for (const [id, item] of store) if (item.expires < now) store.delete(id);
  while (store.size > MAX_ITEMS) store.delete(store.keys().next().value);
}

router.post('/', upload.single('image'), (req, res) => {
  if (!req.file) throw httpError(400, 'No image received');
  purge();
  const id = crypto.randomBytes(16).toString('hex');
  const ext = req.file.mimetype.split('/')[1].replace('jpeg', 'jpg');
  store.set(id, { buffer: req.file.buffer, type: req.file.mimetype, expires: Date.now() + TTL_MS });

  const base = (process.env.PUBLIC_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
  const isLocal = /localhost|127\.0\.0\.1|0\.0\.0\.0/.test(base);
  res.json({ url: `${base}/api/temp-image/${id}.${ext}`, expiresInMinutes: TTL_MS / 60000, publiclyReachable: !isLocal });
});

router.get('/:file', (req, res) => {
  const item = store.get(req.params.file.split('.')[0]);
  if (!item || item.expires < Date.now()) throw httpError(404, 'Image expired');
  res.set({ 'Content-Type': item.type, 'Cache-Control': 'public, max-age=900' }).send(item.buffer);
});

export default router;
