// ===================================
// API Key Authentication Middleware
// ===================================

import crypto from 'crypto';
import logger from '../utils/logger.js';

export default function auth(req, res, next) {
  const NODE_ENV = process.env.NODE_ENV || 'development';
  const API_SECRET_KEY = process.env.API_SECRET_KEY;

  // Extract key from x-api-key header or Authorization: Bearer <key>
  let providedKey = req.headers['x-api-key'];
  if (!providedKey) {
    const authHeader = req.headers['authorization'];
    if (authHeader && authHeader.startsWith('Bearer ')) {
      providedKey = authHeader.slice(7);
    }
  }

  // In development, auth is optional
  if (NODE_ENV === 'development' && !providedKey) {
    return next();
  }

  // In production (or if a key was provided), validate it
  // Use timing-safe comparison to prevent timing attacks
  const isValidKey = providedKey && API_SECRET_KEY &&
    providedKey.length === API_SECRET_KEY.length &&
    crypto.timingSafeEqual(Buffer.from(providedKey), Buffer.from(API_SECRET_KEY));

  if (!providedKey || !isValidKey) {
    logger.warn('Authentication failed', {
      requestId: req.requestId,
      reason: !providedKey ? 'missing_key' : 'invalid_key',
      ip: req.ip,
    });
    return res.status(401).json({
      success: false,
      error: 'Unauthorized: invalid or missing API key',
      code: 'UNAUTHORIZED',
    });
  }

  next();
}
