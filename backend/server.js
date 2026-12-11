const dotenv = require('dotenv');
dotenv.config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const mongoose = require('mongoose');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorMiddleware');
const ErrorResponse = require('./utils/errorResponse');
const AuctionItem = require('./models/AuctionItem');
const startKeepAlive = require('./utils/keepAlive');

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

/**
 * Liveness + database readiness, for Render's health check, the keep-alive
 * pings and uptime monitors. It runs a real database ping, which also counts
 * as activity on the free Atlas cluster. Registered before the rate limiter
 * so monitors are never throttled.
 */
app.get('/api/health', async (req, res) => {
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  let db = states[mongoose.connection.readyState] || 'unknown';
  if (db === 'connected') {
    try {
      await mongoose.connection.db.admin().ping();
    } catch {
      db = 'unreachable';
    }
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

/**
 * CORS: comma-separated ALLOWED_ORIGINS (defaults to the Vite dev server).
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
let keepAliveTimer;

const start = () => {
  server = app.listen(PORT, () => {
    console.log(`[SERVER] Listening on port ${PORT} (${process.env.NODE_ENV || 'development'})`);
    keepAliveTimer = startKeepAlive();
  });

  connectDB().then(() => {
    // Close expired auctions (and create their commission records) on a timer,
    // so state is correct even when nobody is loading pages.
    const settle = () =>
      AuctionItem.updateExpiredItems().catch((err) => console.error('[SETTLEMENT]', err.message));
    settle();
    settlementTimer = setInterval(settle, 60 * 1000);
    settlementTimer.unref();
  });
};

const shutdown = (signal) => {
  console.log(`[SERVER] ${signal} received, shutting down.`);
  clearInterval(settlementTimer);
  clearInterval(keepAliveTimer);
  const done = () => mongoose.connection.close(false).finally(() => process.exit(0));
  if (server) server.close(done);
  else done();
  setTimeout(() => process.exit(1), 10000).unref();
};
['SIGINT', 'SIGTERM'].forEach((sig) => process.on(sig, () => shutdown(sig)));
process.on('unhandledRejection', (err) => console.error('[UNHANDLED]', err));

start();

module.exports = app;
