import { jest } from '@jest/globals';

const mockExecuteSearch = jest.fn();

jest.unstable_mockModule('../../src/services/search.js', () => ({
  executeSearch: mockExecuteSearch,
}));

jest.unstable_mockModule('../../src/services/serpapi.js', () => ({
  searchSerpAPI: jest.fn(),
}));

jest.unstable_mockModule('../../src/services/openai.js', () => ({
  generateIdealProfile: jest.fn(),
  compareCandidate: jest.fn(),
  setClient: jest.fn(),
}));

// Mock CORS to conditionally throw based on a custom header
jest.unstable_mockModule('../../src/middleware/cors.js', () => ({
  default: () => (req, res, next) => {
    if (req.headers['x-test-cors-error'] === 'true') {
      return next(new Error('No permitido por política de CORS'));
    }
    if (req.headers['x-test-generic-error'] === 'true') {
      return next(new Error('Some unexpected middleware error'));
    }
    next();
  },
}));

const { default: request } = await import('supertest');
const { default: app } = await import('../../src/app.js');

describe('App global error handler', () => {
  test('returns 403 for CORS policy errors', async () => {
    const res = await request(app)
      .get('/health')
      .set('x-test-cors-error', 'true');

    expect(res.status).toBe(403);
    expect(res.body.code).toBe('CORS_ERROR');
    expect(res.body.error).toBe('Acceso CORS denegado');
    expect(res.body.success).toBe(false);
  });

  test('returns 500 for generic unhandled errors', async () => {
    const res = await request(app)
      .get('/health')
      .set('x-test-generic-error', 'true');

    expect(res.status).toBe(500);
    expect(res.body.code).toBe('INTERNAL_ERROR');
    expect(res.body.error).toBe('Error interno');
    expect(res.body.success).toBe(false);
  });
});
