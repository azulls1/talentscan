// ===================================
// LinkedIn Search Route
// ===================================

import { Router } from 'express';
import { validateInput, sanitize } from '../validators/input.js';
import { executeSearch } from '../services/search.js';
import logger from '../utils/logger.js';

const router = Router();

router.post('/linkedin', async (req, res) => {
  const validation = validateInput(req.body);
  if (!validation.valid) {
    return res.status(400).json({
      success: false,
      error: validation.error,
      code: validation.code,
    });
  }

  const perfil = sanitize(req.body.perfil);
  const lugar = sanitize(req.body.lugar);

  try {
    const result = await executeSearch(perfil, lugar, req.requestId);
    return res.json(result);
  } catch (error) {
    if (error.name === 'AbortError') {
      return res.status(504).json({
        success: false,
        error: 'Timeout. Intenta de nuevo.',
        code: 'TIMEOUT',
      });
    }

    if (error.code && error.status) {
      return res.status(error.status).json({
        success: false,
        error: error.message,
        code: error.code,
      });
    }

    if (error.cause?.code === 'ENOTFOUND') {
      return res.status(503).json({
        success: false,
        error: 'Error de conexión',
        code: 'CONNECTION_ERROR',
      });
    }

    logger.error('Unhandled error in LinkedIn route', {
      requestId: req.requestId,
      error: error.message,
      stack: error.stack,
    });

    return res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
      code: 'INTERNAL_ERROR',
    });
  }
});

export default router;
