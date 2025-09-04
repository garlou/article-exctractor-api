import express from 'express';
const router = express.Router();
import config from '../config/index.js';
import logger from '../utils/logger.js';

/**
 * @route   GET /health
 * @desc    Health check endpoint
 * @access  Public
 */
router.get('/health', (req, res) => {
  const healthCheck = {
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: config.server.env,
    version: process.env.npm_package_version || '1.0.0',
    memory: {
      used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024 * 100) / 100,
      total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024 * 100) / 100
    }
  };

  logger.info('Health check requested', {
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });

  res.status(200).json(healthCheck);
});

/**
 * @route   GET /health/ready
 * @desc    Readiness check endpoint
 * @access  Public
 */
router.get('/health/ready', (req, res) => {
  // Add any readiness checks here (database connections, external services, etc.)
  const readinessCheck = {
    status: 'READY',
    timestamp: new Date().toISOString(),
    checks: {
      server: 'OK',
      // Add more checks as needed
    }
  };

  res.status(200).json(readinessCheck);
});

/**
 * @route   GET /health/live
 * @desc    Liveness check endpoint
 * @access  Public
 */
router.get('/health/live', (req, res) => {
  const livenessCheck = {
    status: 'ALIVE',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  };

  res.status(200).json(livenessCheck);
});

export default router;
