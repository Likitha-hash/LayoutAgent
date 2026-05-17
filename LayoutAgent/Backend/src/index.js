import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import './config/env.js';
import chatRouter from './routes/chat.js';
import { getGoogleApiKey, getGeminiModel } from './config/env.js';
import { pingGemini } from './services/llmService.js';
import sessionsRouter from './routes/sessions.js';
import snapshotsRouter from './routes/snapshots.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(helmet({ contentSecurityPolicy: false }));
app.use(compression());
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((s) => s.trim());

app.use(
  cors({
    origin: (origin, cb) => {
      // Allow non-browser requests (curl, server-to-server) and any localhost/127.0.0.1 in dev.
      if (!origin) return cb(null, true);
      if (allowedOrigins.includes(origin)) return cb(null, true);
      if (/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) return cb(null, true);
      cb(new Error(`CORS: origin ${origin} not allowed`));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '20mb' }));
app.use(morgan('dev'));

app.use('/api/chat', chatRouter);
app.use('/api/sessions', sessionsRouter);
app.use('/api/snapshots', snapshotsRouter);

app.get('/api/health', async (_req, res) => {
  const base = {
    status: 'ok',
    service: 'layout-agent',
    ts: new Date().toISOString(),
    geminiModel: getGeminiModel(),
  };
  if (!getGoogleApiKey()) {
    return res.status(503).json({
      ...base,
      status: 'degraded',
      gemini: 'missing_key',
      hint: 'Set GOOGLE_API_KEY in Backend/.env',
    });
  }
  try {
    await pingGemini();
    return res.json({ ...base, gemini: 'ok' });
  } catch (err) {
    return res.status(503).json({
      ...base,
      status: 'degraded',
      gemini: 'error',
      error: err.message,
    });
  }
});

app.get('/', (_req, res) => {
  res.type('html').send(`
    <!doctype html>
    <html><head><meta charset="utf-8"><title>LayoutAI API</title>
      <style>
        body{font:14px/1.6 system-ui,sans-serif;background:#0a0c14;color:#e2e8f0;margin:0;display:grid;place-items:center;min-height:100vh}
        .card{max-width:520px;padding:32px;background:#171b34;border:1px solid rgba(255,255,255,.08);border-radius:16px}
        h1{margin:0 0 8px;font-size:20px;color:#fff}
        p{margin:8px 0;color:#94a3b8}
        a{color:#94afff;text-decoration:none}
        a:hover{text-decoration:underline}
        code{background:#11142a;padding:2px 6px;border-radius:4px;color:#f4cf1b;font-size:12px}
        ul{padding-left:20px;color:#cbd5e1}
        li{margin:4px 0}
      </style>
    </head><body>
      <div class="card">
        <h1>LayoutAI Backend</h1>
        <p>This is the API server. The app UI lives on the Frontend.</p>
        <p><strong>Open the app:</strong> <a href="http://localhost:5173">http://localhost:5173</a></p>
        <p><strong>Endpoints:</strong></p>
        <ul>
          <li><code>GET /api/health</code></li>
          <li><code>POST /api/chat</code></li>
          <li><code>GET /api/sessions</code></li>
          <li><code>GET /api/snapshots/:sessionId</code></li>
        </ul>
      </div>
    </body></html>
  `);
});

app.use((req, res) => {
  res.status(404).json({ error: 'Not found', path: req.originalUrl });
});

app.use(errorHandler);

app.listen(PORT, async () => {
  console.log(`\n  LayoutAI Backend ready`);
  console.log(`  -> http://localhost:${PORT}`);
  console.log(`  -> health: http://localhost:${PORT}/api/health`);
  console.log(`  -> model: ${getGeminiModel()}`);
  if (!getGoogleApiKey()) {
    console.warn('  !! GOOGLE_API_KEY not set — chat will fail\n');
    return;
  }
  try {
    await pingGemini();
    console.log('  -> Gemini API key: OK\n');
  } catch (err) {
    console.warn(`  !! Gemini API key check failed: ${err.message}\n`);
  }
});
