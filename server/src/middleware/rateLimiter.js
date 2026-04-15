// ===================================
// Rate Limiter Configuration
// ===================================

import rateLimit from 'express-rate-limit';

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      error: 'Demasiadas búsquedas. Espera 15 minutos.',
      code: 'RATE_LIMIT',
    });
  },
});

export default apiLimiter;
