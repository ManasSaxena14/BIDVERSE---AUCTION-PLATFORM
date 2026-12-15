const dotenv = require('dotenv');
dotenv.config();

const express = require('express');
const compression = require('compression');
const cors = require('cors');
const helmet = require('helmet');
const mongoose = require('mongoose');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorMiddleware');
const ErrorResponse = require('./utils/errorResponse');
const AuctionItem = require('./models/AuctionItem');

if (!process.env.JWT_SECRET) {
  console.error('[CONFIG] JWT_SECRET is not set. Refusing to start without it.');
  process.exit(1);
}

const app = express();
const isProd = process.env.NODE_ENV === 'production';

// Behind Render/Vercel/nginx the client IP arrives via X-Forwarded-For;
// without this every user shares one rate-limit bucket.
app.set('trust proxy', 1);

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

// Render's free plan counts outgoing data each month, and JSON lists shrink to
// about a quarter of their size when compressed.
app.use(compression());

/**
 * Liveness only, for Render's health check and for the site, which calls it on
 * opening to wake the server and to learn when it is up. Any site may read the
 * reply: it holds nothing private. Render calls it every few seconds
 * while the server is awake, and the database is hosted elsewhere, so it must
 * not touch the database: that traffic counts against the free monthly data.
 */
app.get('/api/live', (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.set('Access-Control-Allow-Origin', '*');
  res.json({
    success: true,
    status: 'ok',
    uptime: Math.round(process.uptime()),
    // Render sets this to the deployed commit; the monthly redeploy job reads it
    commit: process.env.RENDER_GIT_COMMIT || null
  });
});

/**
 * Database readiness, for checking a deployment by hand or from a monitor.
 * It runs a real ping, then reuses a good answer for a minute, so a health
 * checker still pointed here cannot keep the database busy. Registered
 * before the rate limiter so it is never throttled.
 */
const PING_REUSE_MS = 60 * 1000;
let lastPing = { at: 0, ok: false };
app.get('/api/health', async (req, res) => {
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  let db = states[mongoose.connection.readyState] || 'unknown';
  if (db === 'connected') {
    if (Date.now() - lastPing.at > PING_REUSE_MS || !lastPing.ok) {
      try {
        await mongoose.connection.db.admin().ping();
        lastPing = { at: Date.now(), ok: true };
      } catch {
        lastPing = { at: Date.now(), ok: false };
      }
    }
    if (!lastPing.ok) db = 'unreachable';
  }
  res.set('Cache-Control', 'no-store');
  res.status(db === 'connected' ? 200 : 503).json({
    success: db === 'connected',
    status: db === 'connected' ? 'ok' : 'degraded',
    database: db,
    uptime: Math.round(process.uptime())
  });
});

/**
 * CORS: comma-separated ALLOWED_ORIGINS (defaults to the Vite dev server).
 * Registered before the rate limiter, so the site can read a "too many
 * requests" reply instead of seeing an unexplained network error.
 */
const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://localhost:3000')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new ErrorResponse('CORS violation: Access Denied', 403));
    },
    credentials: true,
    optionsSuccessStatus: 200
  })
);

/**
 * Rate limiting. A single-page app legitimately makes many reads per page, so
 * the global ceiling is generous; only credential and write endpoints are tight.
 */
const makeLimiter = (max, message) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message }
  });

const globalLimit = Number(process.env.RATE_LIMIT_MAX) || (isProd ? 600 : 5000);
app.use('/api/', makeLimiter(globalLimit, 'Too many requests, please try again later.'));

const authLimiter = makeLimiter(isProd ? 30 : 300, 'Too many authentication attempts, please try again later.');
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/signup', authLimiter);

const writeLimiter = makeLimiter(isProd ? 120 : 1000, 'Too many bid submissions, slow down.');
app.use('/api/bids', (req, res, next) => (req.method === 'GET' ? next() : writeLimiter(req, res, next)));
app.use('/api/chat', makeLimiter(isProd ? 40 : 400, 'Chat limit reached, please try again later.'));

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

/**
 * Routes
 */
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/items', require('./routes/itemRoutes'));
app.use('/api/bids', require('./routes/bidRoutes'));
app.use('/api/superadmin', require('./routes/superadminRoutes'));
app.use('/api/commissions', require('./routes/commissionRoutes'));
app.use('/api/reviews', require('./routes/reviewRoutes'));
app.use('/api/chat', require('./routes/chatRoutes'));

app.get('/', (req, res) => {
  res.json({ message: 'BidVerse API', version: '1.0.0', status: 'Operational' });
});

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Resource link terminated: Route not found' });
});

app.use(errorHandler);

/**
 * Boot, fastest first: open the port immediately so the platform can route
 * traffic, and connect to the database in parallel. Queries issued before the
 * connection is ready wait for it (Mongoose buffers them), and /api/health
 * reports "connecting" until then. Settlement starts once the database is up.
 */
const PORT = process.env.PORT || 6001;
let server;
let settlementTimer;

const start = () => {
  server = app.listen(PORT, () => {
    console.log(`[SERVER] Listening on port ${PORT} (${process.env.NODE_ENV || 'development'})`);
  });

  connectDB().then(() => {
    // Close expired auctions (and create their commission records) on a timer,
    // so state is correct even when nobody is loading pages. Every page and
    // bid that reads auctions closes expired ones first, so this is only a
    // backstop and can be slow; each run is a query to the remote database.
    const settle = () =>
      AuctionItem.updateExpiredItems().catch((err) => console.error('[SETTLEMENT]', err.message));
    settle();
    settlementTimer = setInterval(settle, 10 * 60 * 1000);
    settlementTimer.unref();
  });
};

const shutdown = (signal) => {
  console.log(`[SERVER] ${signal} received, shutting down.`);
  clearInterval(settlementTimer);
  const done = () => mongoose.connection.close(false).finally(() => process.exit(0));
  if (server) server.close(done);
  else done();
  setTimeout(() => process.exit(1), 10000).unref();
};
['SIGINT', 'SIGTERM'].forEach((sig) => process.on(sig, () => shutdown(sig)));
process.on('unhandledRejection', (err) => console.error('[UNHANDLED]', err));

start();

module.exports = app;
