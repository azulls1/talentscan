import { jest } from '@jest/globals';

// Import the real security middleware (helmet) without mocking
const { default: securityMiddleware } = await import('../../src/middleware/security.js');

describe('security middleware (helmet)', () => {
  test('exports a function (middleware)', () => {
    expect(typeof securityMiddleware).toBe('function');
  });

  test('calls next() when invoked as middleware', (done) => {
    const req = { headers: {} };
    const res = {
      setHeader: jest.fn(),
      removeHeader: jest.fn(),
      getHeader: jest.fn(),
    };
    securityMiddleware(req, res, (err) => {
      expect(err).toBeUndefined();
      done();
    });
  });

  test('sets security headers on response', (done) => {
    const headers = {};
    const req = { headers: {} };
    const res = {
      setHeader: jest.fn((name, value) => { headers[name] = value; }),
      removeHeader: jest.fn(),
      getHeader: jest.fn((name) => headers[name]),
    };
    securityMiddleware(req, res, () => {
      // Helmet sets various security headers; verify at least one was set
      expect(res.setHeader).toHaveBeenCalled();
      done();
    });
  });
});
