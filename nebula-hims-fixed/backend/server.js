// 24L-0603 Hafiz Muhammad Zain Sharif
// 24L-0558 Abdullah Bin Usman
// 24L-0521 Hira Waseem
// 24L-0522 Adeena Fatima

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());

// ─── Health Check ──────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({ message: 'Nebula HIMS API is running ✅', status: 'OK', version: '1.0.0' });
});

// ─── Public Routes (no auth required) ─────────────────────────────────────────
app.use('/api/auth', require('./routes/auth'));

// ─── Protected Routes ─────────────────────────────────────────────────────────
// Note: Add authMiddleware here once JWT is enforced on all clients:
// const { authMiddleware } = require('./middleware/auth');
// app.use('/api/patients', authMiddleware, require('./routes/patients'));
// For now, routes are open to allow frontend development without token setup:

app.use('/api/patients',      require('./routes/patients'));
app.use('/api/employees',     require('./routes/employees'));
app.use('/api/departments',   require('./routes/departments'));
app.use('/api/appointments',  require('./routes/appointments'));
app.use('/api/admissions',    require('./routes/admissions'));
app.use('/api/beds',          require('./routes/beds'));
app.use('/api/medicines',     require('./routes/medicines'));
app.use('/api/pharmacy',      require('./routes/pharmacy'));
app.use('/api/prescriptions', require('./routes/prescriptions'));
app.use('/api/consultations', require('./routes/consultations'));
app.use('/api/vitals',        require('./routes/vitals'));
app.use('/api/q',             require('./routes/queries'));

// ─── 404 Handler ──────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.path}` });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('[Error]', err.message);
  res.status(500).json({ error: err.message });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`[Server] Nebula HIMS API running → http://localhost:${PORT}`);
});
