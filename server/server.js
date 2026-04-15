// ===================================
// LinkedIn Scraping API + IA Comparativa
// Entry Point
// Autor: Samael Hernández
// ===================================

import app from './src/app.js';
import logger from './src/utils/logger.js';

const PORT = process.env.PORT || 5700;
const NODE_ENV = process.env.NODE_ENV || 'development';

const server = app.listen(PORT, () => {
  logger.info('Server started', { port: PORT, environment: NODE_ENV, version: '4.0.0' });

  if (NODE_ENV === 'development') {
    console.log('\n' + '='.repeat(50));
    console.log('  LinkedIn Scraping API + IA (v4.0 Modular)');
    console.log('='.repeat(50));
    console.log(`  URL:      http://localhost:${PORT}`);
    console.log(`  Endpoint: POST /api/linkedin`);
    console.log(`  Health:   GET /health`);
    console.log(`  Modo:     ${NODE_ENV}`);
    console.log(`  OpenAI:   GPT-4o-mini (parallel)`);
    console.log('='.repeat(50) + '\n');
  }
});

process.on('SIGTERM', () => server.close(() => process.exit(0)));
process.on('SIGINT', () => server.close(() => process.exit(0)));
