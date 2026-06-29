const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const { sequelize } = require('./models');
const apiRoutes = require('./routes/api');
const scheduleHearingsScanner = require('./scripts/cron-job');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Request logging (development)
if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    console.log(`[API Request] ${req.method} ${req.url}`);
    next();
  });
}

// Mount API Routes
app.use('/api/v1', apiRoutes);

// Test endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Aethelgard Legal API server is online and operational.' });
});

// Database Sync & Server Start
async function startServer() {
  try {
    console.log('Verifying database connection...');
    await sequelize.authenticate();
    console.log('Database connection verified successfully.');

    // Sync database (keeping existing data, e.g. seeded data)
    await sequelize.sync();
    console.log('Database tables synchronized.');

    // Start Cron Alert Scheduler
    scheduleHearingsScanner();

    app.listen(PORT, () => {
      console.log(`===========================================================`);
      console.log(`Aethelgard Legal API running in [${process.env.NODE_ENV}] mode`);
      console.log(`Server Address: http://localhost:${PORT}`);
      console.log(`Health Check:   http://localhost:${PORT}/health`);
      console.log(`===========================================================`);
    });
  } catch (error) {
    console.error('CRITICAL: Failed to start API server:', error);
    process.exit(1);
  }
}

startServer();
