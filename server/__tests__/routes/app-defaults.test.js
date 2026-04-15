import { jest } from '@jest/globals';

// Remove NODE_ENV to test the default fallback in app.js line 20
delete process.env.NODE_ENV;

// Mock dotenv so it doesn't restore NODE_ENV from .env file
jest.unstable_mockModule('dotenv', () => ({
  default: { config: jest.fn() },
  config: jest.fn(),
}));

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

jest.unstable_mockModule('../../src/middleware/cors.js', () => ({
  default: () => (req, res, next) => next(),
}));

const { default: request } = await import('supertest');
const { default: app } = await import('../../src/app.js');

describe('App with default NODE_ENV', () => {
  test('health endpoint returns development as default environment', async () => {
    const res = await request(app).get('/health');

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.environment).toBe('development');
  });
});
