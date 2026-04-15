// ===================================
// Express App Setup
// Autor: Samael Hernández
// ===================================

import express from 'express';
import dotenv from 'dotenv';

dotenv.config();

import securityMiddleware from './middleware/security.js';
import createCors from './middleware/cors.js';
import apiLimiter from './middleware/rateLimiter.js';
import requestLogger from './middleware/requestLogger.js';
import auth from './middleware/auth.js';
import linkedinRoutes from './routes/linkedin.js';
import { getAllCircuitStates } from './utils/circuitBreaker.js';
import logger from './utils/logger.js';

const NODE_ENV = process.env.NODE_ENV || 'development';

const app = express();

// Global middlewares
app.use(securityMiddleware);
app.use(createCors());
app.use(requestLogger);
app.use(express.json({ limit: '10kb' }));

// API routes with rate limiting and auth
app.use('/api/', apiLimiter);
app.use('/api/', auth);
app.use('/api/', linkedinRoutes);

// Enhanced health endpoint
app.get('/health', (req, res) => {
  const memUsage = process.memoryUsage();
  res.json({
    status: 'ok',
    environment: NODE_ENV,
    uptime: process.uptime(),
    version: '4.0.0',
    circuits: getAllCircuitStates(),
    memory: {
      rss: Math.round(memUsage.rss / 1024 / 1024) + 'MB',
      heapUsed: Math.round(memUsage.heapUsed / 1024 / 1024) + 'MB',
      heapTotal: Math.round(memUsage.heapTotal / 1024 / 1024) + 'MB',
    },
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint no encontrado',
    code: 'NOT_FOUND',
  });
});

// Global error handler
app.use((err, req, res, _next) => {
  if (err.message === 'No permitido por política de CORS') {
    return res.status(403).json({
      success: false,
      error: 'Acceso CORS denegado',
      code: 'CORS_ERROR',
    });
  }

  logger.error('Unhandled express error', {
    requestId: req.requestId,
    error: err.message,
  });

  res.status(500).json({
    success: false,
    error: 'Error interno',
    code: 'INTERNAL_ERROR',
  });
});

export default app;
