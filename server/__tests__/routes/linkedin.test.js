import { jest } from '@jest/globals';

// Mock the search service before importing app
const mockExecuteSearch = jest.fn();

jest.unstable_mockModule('../../src/services/search.js', () => ({
  executeSearch: mockExecuteSearch,
}));

// We need to also mock serpapi and openai so they don't try to read env vars / files at import
jest.unstable_mockModule('../../src/services/serpapi.js', () => ({
  searchSerpAPI: jest.fn(),
}));

jest.unstable_mockModule('../../src/services/openai.js', () => ({
  generateIdealProfile: jest.fn(),
  compareCandidate: jest.fn(),
  setClient: jest.fn(),
}));

// Mock CORS middleware to allow all requests in tests
jest.unstable_mockModule('../../src/middleware/cors.js', () => ({
  default: () => (req, res, next) => next(),
}));

const { default: request } = await import('supertest');
const { default: app } = await import('../../src/app.js');

describe('POST /api/linkedin', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.NODE_ENV = 'development';
  });

  test('returns 400 for missing perfil', async () => {
    const res = await request(app)
      .post('/api/linkedin')
      .send({ lugar: 'Madrid' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.code).toBe('MISSING_PERFIL');
  });

  test('returns 400 for missing lugar', async () => {
    const res = await request(app)
      .post('/api/linkedin')
      .send({ perfil: 'Developer' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.code).toBe('MISSING_LUGAR');
  });

  test('returns search results on success', async () => {
    mockExecuteSearch.mockResolvedValue({
      success: true,
      profiles: [
        { nombre: 'Alice', lugar: 'Madrid', url: 'https://linkedin.com/in/alice', snippet: 'Dev', score: 70, cumple: [], no_cumple: [], resumen: '' },
      ],
      total: 1,
      analysis: null,
    });

    const res = await request(app)
      .post('/api/linkedin')
      .send({ perfil: 'Developer', lugar: 'Madrid' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.profiles).toHaveLength(1);
    expect(res.body.profiles[0].nombre).toBe('Alice');
  });

  test('returns 500 on internal error', async () => {
    mockExecuteSearch.mockRejectedValue(new Error('something broke'));

    const res = await request(app)
      .post('/api/linkedin')
      .send({ perfil: 'Developer', lugar: 'Madrid' });

    expect(res.status).toBe(500);
    expect(res.body.code).toBe('INTERNAL_ERROR');
  });

  test('returns 504 on timeout (AbortError)', async () => {
    const abortError = new Error('aborted');
    abortError.name = 'AbortError';
    mockExecuteSearch.mockRejectedValue(abortError);

    const res = await request(app)
      .post('/api/linkedin')
      .send({ perfil: 'Developer', lugar: 'Madrid' });

    expect(res.status).toBe(504);
    expect(res.body.code).toBe('TIMEOUT');
  });

  test('returns 503 on circuit open', async () => {
    const circuitError = new Error('Service serpapi is temporarily unavailable');
    circuitError.status = 503;
    circuitError.code = 'CIRCUIT_OPEN';
    mockExecuteSearch.mockRejectedValue(circuitError);

    const res = await request(app)
      .post('/api/linkedin')
      .send({ perfil: 'Developer', lugar: 'Madrid' });

    expect(res.status).toBe(503);
    expect(res.body.code).toBe('CIRCUIT_OPEN');
  });

  test('returns 503 on ENOTFOUND connection error', async () => {
    const connError = new Error('fetch failed');
    connError.cause = { code: 'ENOTFOUND' };
    mockExecuteSearch.mockRejectedValue(connError);

    const res = await request(app)
      .post('/api/linkedin')
      .send({ perfil: 'Developer', lugar: 'Madrid' });

    expect(res.status).toBe(503);
    expect(res.body.code).toBe('CONNECTION_ERROR');
    expect(res.body.error).toBe('Error de conexión');
  });
});

describe('GET /health', () => {
  test('returns health status', async () => {
    const res = await request(app).get('/health');

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.memory).toBeDefined();
    expect(res.body.circuits).toBeDefined();
  });
});

describe('404 handler', () => {
  test('returns 404 for unknown routes', async () => {
    const res = await request(app).get('/unknown');

    expect(res.status).toBe(404);
    expect(res.body.code).toBe('NOT_FOUND');
  });
});

