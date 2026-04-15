// ===================================
// CORS Configuration
// ===================================

import cors from 'cors';

export default function createCors() {
  const NODE_ENV = process.env.NODE_ENV || 'development';
  const ALLOWED_ORIGINS = process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',').map(o => o.trim())
    : ['http://localhost:5710'];

  return cors({
    origin: function (origin, callback) {
      if (!origin && NODE_ENV === 'development') return callback(null, true);
      if (ALLOWED_ORIGINS.includes(origin)) return callback(null, true);
      callback(new Error('No permitido por política de CORS'));
    },
    credentials: true,
    optionsSuccessStatus: 200,
  });
}
