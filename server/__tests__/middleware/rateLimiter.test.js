import { jest } from '@jest/globals';

// Mock express-rate-limit before importing
const mockHandler = jest.fn();
const mockRateLimitReturn = (req, res, next) => next();
const mockRateLimit = jest.fn(() => mockRateLimitReturn);

jest.unstable_mockModule('express-rate-limit', () => ({
  default: mockRateLimit,
}));

const { default: apiLimiter } = await import('../../src/middleware/rateLimiter.js');

describe('rateLimiter middleware', () => {
  test('exports the rate limit middleware instance', () => {
    expect(apiLimiter).toBe(mockRateLimitReturn);
  });

  test('configures rate limit with 15-minute window', () => {
    const config = mockRateLimit.mock.calls[0][0];
    expect(config.windowMs).toBe(15 * 60 * 1000);
  });

  test('configures rate limit with max 50 requests', () => {
    const config = mockRateLimit.mock.calls[0][0];
    expect(config.max).toBe(50);
  });

  test('enables standard headers', () => {
    const config = mockRateLimit.mock.calls[0][0];
    expect(config.standardHeaders).toBe(true);
  });

  test('disables legacy headers', () => {
    const config = mockRateLimit.mock.calls[0][0];
    expect(config.legacyHeaders).toBe(false);
  });

  test('handler returns 429 with correct error body', () => {
    const config = mockRateLimit.mock.calls[0][0];
    const handler = config.handler;

    const req = {};
    const res = {
      statusCode: null,
      body: null,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(data) {
        this.body = data;
        return this;
      },
    };

    handler(req, res);

    expect(res.statusCode).toBe(429);
    expect(res.body).toEqual({
      success: false,
      error: 'Demasiadas búsquedas. Espera 15 minutos.',
      code: 'RATE_LIMIT',
    });
  });

  test('calls rateLimit exactly once during module initialization', () => {
    expect(mockRateLimit).toHaveBeenCalledTimes(1);
  });

  test('middleware calls next() when invoked', (done) => {
    const req = {};
    const res = {};
    apiLimiter(req, res, () => {
      done();
    });
  });
});
