require('dotenv').config();

const express = require('express');
const { connectDB } = require('./models');
const { errorHandler } = require('./middlewares/errorHandler');
const logger = require('./utils/logger');

// ── Route imports ─────────────────────────────────────────────────────────────
const clientRoutes  = require('./routes/clientRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes   = require('./routes/orderRoutes');

const app = express();
const PORT       = process.env.PORT       || 3000;
const API_PREFIX = process.env.API_PREFIX || '/api/v1';

// ── Global middlewares ────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logger (lightweight — use morgan in production if preferred)
app.use((req, _res, next) => {
  logger.info(`→ ${req.method} ${req.originalUrl}`);
  next();
});

// ── Health-check ──────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', uptime: process.uptime(), timestamp: new Date().toISOString() });
});

// ── API routes ────────────────────────────────────────────────────────────────
app.use(`${API_PREFIX}/clients`,  clientRoutes);
app.use(`${API_PREFIX}/products`, productRoutes);
app.use(`${API_PREFIX}/orders`,   orderRoutes);

// ── 404 handler (must come after all routes) ──────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    status: 'error',
    code: 'NOT_FOUND',
    message: `Route ${req.method} ${req.originalUrl} not found.`,
  });
});

// ── Global error handler (must be last) ───────────────────────────────────────
app.use(errorHandler);

// ── Bootstrap ─────────────────────────────────────────────────────────────────
const start = async () => {
  await connectDB();
  app.listen(PORT, () => {
    logger.info(`🍽️  Restaurant POS API running on http://localhost:${PORT}`);
    logger.info(`📡  Base path: ${API_PREFIX}`);
    logger.info(`🌍  Environment: ${process.env.NODE_ENV || 'development'}`);
  });
};

start();

module.exports = app; // exported for testing
