import { jest } from '@jest/globals';
import auth from '../../src/middleware/auth.js';

function createMockReqRes(headers = {}) {
  const req = {
    headers,
    requestId: 'test-request-id',
    ip: '127.0.0.1',
  };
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
  return { req, res };
}

describe('auth middleware', () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  test('allows request with valid x-api-key', (done) => {
    process.env.API_SECRET_KEY = 'my-secret';
    process.env.NODE_ENV = 'production';

    const { req, res } = createMockReqRes({ 'x-api-key': 'my-secret' });
    auth(req, res, () => {
      done();
    });
  });

  test('allows request with valid Bearer token', (done) => {
    process.env.API_SECRET_KEY = 'my-secret';
    process.env.NODE_ENV = 'production';

    const { req, res } = createMockReqRes({ authorization: 'Bearer my-secret' });
    auth(req, res, () => {
      done();
    });
  });

  test('rejects missing key in production', () => {
    process.env.API_SECRET_KEY = 'my-secret';
    process.env.NODE_ENV = 'production';

    const { req, res } = createMockReqRes({});
    const next = jest.fn();
    auth(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.statusCode).toBe(401);
    expect(res.body.code).toBe('UNAUTHORIZED');
  });

  test('rejects wrong key in production', () => {
    process.env.API_SECRET_KEY = 'my-secret';
    process.env.NODE_ENV = 'production';

    const { req, res } = createMockReqRes({ 'x-api-key': 'wrong-key' });
    const next = jest.fn();
    auth(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.statusCode).toBe(401);
  });

  test('allows missing key in development mode', (done) => {
    process.env.API_SECRET_KEY = 'my-secret';
    process.env.NODE_ENV = 'development';

    const { req, res } = createMockReqRes({});
    auth(req, res, () => {
      done();
    });
  });

  test('still validates wrong key even in development', () => {
    process.env.API_SECRET_KEY = 'my-secret';
    process.env.NODE_ENV = 'development';

    const { req, res } = createMockReqRes({ 'x-api-key': 'wrong-key' });
    const next = jest.fn();
    auth(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.statusCode).toBe(401);
  });
});
