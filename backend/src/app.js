import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import analyzeRoutes from './routes/analyze.js';
import profileRoutes from './routes/profile.js';
import tempImageRoutes from './routes/tempImage.js';
import { geminiStatus } from './services/gemini.js';

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');

const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin(origin, cb) {
      // allow tools like curl/Postman (no origin) and listed frontends
      cb(null, !origin || allowedOrigins.includes(origin));
    },
  }),
);
app.use(express.json({ limit: '200kb' }));

const limiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many requests. Please wait a minute and try again.' },
});

app.get('/', (_req, res) => res.json({ name: 'ScamGuard AI API', status: 'running', docs: '/api/health' }));
app.get('/api/health', (_req, res) => res.json({ ok: true, gemini: geminiStatus(), allowedOrigins }));
app.use('/api/analyze', limiter, analyzeRoutes);
app.use('/api/profile', limiter, profileRoutes);
app.post('/api/temp-image', limiter); // limit uploads, not the GETs made by search engines
app.use('/api/temp-image', tempImageRoutes);

app.use((_req, res) => res.status(404).json({ error: 'Route not found' }));

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  let status = err.status || 500;
  let message = err.message || 'Something went wrong';
  if (err.code === 'LIMIT_FILE_SIZE') {
    status = 413;
    message = 'Image is too large (max 8 MB)';
  }
  if (status >= 500) console.error('[error]', err);
  res.status(status).json({ error: message });
});

export default app;
