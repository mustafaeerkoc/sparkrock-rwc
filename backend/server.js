const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const basicAuth = require('express-basic-auth');
const winston = require('winston');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Configure logger
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console()
  ]
});

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

// Basic authentication
if (process.env.NODE_ENV === 'production') {
  app.use(basicAuth({
    users: { 
      [process.env.BASIC_AUTH_USER || 'admin']: process.env.BASIC_AUTH_PASSWORD || 'password123'
    },
    challenge: true,
    realm: 'Analytics Dashboard'
  }));
}

app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Analytics endpoints
app.get('/api/analytics/overview', (req, res) => {
  logger.info('Analytics overview requested');
  
  // Simulate some CPU intensive work
  const start = Date.now();
  let sum = 0;
  for (let i = 0; i < 100000; i++) {
    sum += Math.random();
  }
  
  const mockData = {
    totalUsers: 15432,
    activeUsers: 8901,
    revenue: 234567.89,
    conversionRate: 3.45,
    cpuWorkTime: Date.now() - start,
    timestamp: new Date().toISOString()
  };
  
  res.json(mockData);
});

app.get('/api/analytics/metrics', (req, res) => {
  logger.info('Analytics metrics requested');
  
  const mockMetrics = {
    pageViews: Array.from({length: 7}, (_, i) => ({
      date: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      views: Math.floor(Math.random() * 10000) + 5000
    })).reverse(),
    userGrowth: Array.from({length: 12}, (_, i) => ({
      month: new Date(2023, i, 1).toLocaleString('default', { month: 'short' }),
      users: Math.floor(Math.random() * 5000) + 10000
    })),
    deviceBreakdown: {
      desktop: 65,
      mobile: 30,
      tablet: 5
    }
  };
  
  res.json(mockMetrics);
});

// CPU stress test endpoint (for testing monitoring)
app.post('/api/stress-test', (req, res) => {
  logger.warn('CPU stress test initiated');
  
  const duration = req.body.duration || 10000; // 10 seconds default
  const start = Date.now();
  
  // CPU intensive task
  setTimeout(() => {
    let result = 0;
    while (Date.now() - start < duration) {
      result += Math.sqrt(Math.random());
    }
    
    res.json({ 
      message: 'Stress test completed', 
      duration: Date.now() - start,
      result: result 
    });
  }, 100);
});

// Error handling middleware
app.use((err, req, res, next) => {
  logger.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  logger.info(`Analytics Dashboard API running on port ${PORT}`);
  logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;
