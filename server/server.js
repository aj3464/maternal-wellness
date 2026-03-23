require('dotenv').config();
const { validateEnv } = require('./config/env');
validateEnv();

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const { connectDB } = require('./config/db');
const { errorHandler } = require('./middleware/errorHandler');

// Routes
const authRoutes   = require('./routes/auth');
const userRoutes   = require('./routes/user');
const weightRoutes  = require('./routes/weight');
const journalRoutes = require('./routes/journal');
const aiRoutes           = require('./routes/ai');
const appointmentRoutes  = require('./routes/appointments');

const app = express();

// ── Security middleware ───────────────────────────────────────────────────────
app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);

// ── Body parsing ──────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// ── API routes ────────────────────────────────────────────────────────────────
app.use('/api/auth',   authRoutes);
app.use('/api/user',   userRoutes);
app.use('/api/weight',  weightRoutes);
app.use('/api/journal', journalRoutes);
app.use('/api/ai',           aiRoutes);
app.use('/api/appointments', appointmentRoutes);

// ── 404 handler ───────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: { code: 'NOT_FOUND', message: `Route ${req.method} ${req.path} not found` },
  });
});

// ── Global error handler ──────────────────────────────────────────────────────
app.use(errorHandler);

// ── Start server ──────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

async function start() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`🚀  Server running on http://localhost:${PORT}`);
    console.log(`    Health: http://localhost:${PORT}/health`);
  });
}

start();

module.exports = app; // exported for tests
