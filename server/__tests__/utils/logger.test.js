import { jest } from '@jest/globals';

// We need to test the logger module, but it reads NODE_ENV at module load time.
// We'll set NODE_ENV before importing.

describe('logger', () => {
  let logger;
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
    jest.restoreAllMocks();
  });

  test('logs debug messages in non-production', async () => {
    process.env.NODE_ENV = 'development';
    // Dynamic import to get fresh module
    const mod = await import('../../src/utils/logger.js');
    logger = mod.default;

    const spy = jest.spyOn(console, 'log').mockImplementation(() => {});
    logger.debug('test debug');
    expect(spy).toHaveBeenCalled();
    expect(spy.mock.calls[0][0]).toContain('test debug');
  });

  test('logs info messages', async () => {
    const mod = await import('../../src/utils/logger.js');
    logger = mod.default;

    const spy = jest.spyOn(console, 'log').mockImplementation(() => {});
    logger.info('test info');
    expect(spy).toHaveBeenCalled();
  });

  test('logs warn messages to console.warn', async () => {
    const mod = await import('../../src/utils/logger.js');
    logger = mod.default;

    const spy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    logger.warn('test warn');
    expect(spy).toHaveBeenCalled();
  });

  test('logs error messages to console.error', async () => {
    const mod = await import('../../src/utils/logger.js');
    logger = mod.default;

    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    logger.error('test error');
    expect(spy).toHaveBeenCalled();
  });

  test('includes requestId in development format', async () => {
    process.env.NODE_ENV = 'development';
    const mod = await import('../../src/utils/logger.js');
    logger = mod.default;

    const spy = jest.spyOn(console, 'log').mockImplementation(() => {});
    logger.info('meta test', { requestId: 'abcd1234-5678' });
    expect(spy).toHaveBeenCalled();
    // Development format includes [requestId prefix]
    expect(spy.mock.calls[0][0]).toContain('[abcd1234]');
  });

  test('includes extra meta in development format', async () => {
    process.env.NODE_ENV = 'development';
    const mod = await import('../../src/utils/logger.js');
    logger = mod.default;

    const spy = jest.spyOn(console, 'log').mockImplementation(() => {});
    logger.info('with meta', { requestId: 'abcd1234', foo: 'bar' });
    expect(spy).toHaveBeenCalled();
    expect(spy.mock.calls[0][0]).toContain('"foo":"bar"');
  });

  test('outputs JSON format in production mode', async () => {
    process.env.NODE_ENV = 'production';
    // Use a unique query param to bust the module cache
    const mod = await import('../../src/utils/logger.js?env=production');
    logger = mod.default;

    const spy = jest.spyOn(console, 'log').mockImplementation(() => {});
    logger.info('json test', { foo: 'bar' });
    expect(spy).toHaveBeenCalled();
    const output = spy.mock.calls[0][0];
    const parsed = JSON.parse(output);
    expect(parsed.level).toBe('info');
    expect(parsed.message).toBe('json test');
    expect(parsed.foo).toBe('bar');
  });

  test('suppresses debug messages in production mode', async () => {
    process.env.NODE_ENV = 'production';
    const mod = await import('../../src/utils/logger.js?env=production2');
    logger = mod.default;

    const spy = jest.spyOn(console, 'log').mockImplementation(() => {});
    logger.debug('should not appear');
    expect(spy).not.toHaveBeenCalled();
  });

  test('development format without requestId omits prefix brackets', async () => {
    process.env.NODE_ENV = 'development';
    const mod = await import('../../src/utils/logger.js?env=dev2');
    logger = mod.default;

    const spy = jest.spyOn(console, 'log').mockImplementation(() => {});
    logger.info('no request id');
    expect(spy).toHaveBeenCalled();
    // Should not contain bracket prefix
    expect(spy.mock.calls[0][0]).not.toMatch(/\[.{8}\]/);
  });

  test('development format without extra meta omits JSON suffix', async () => {
    process.env.NODE_ENV = 'development';
    const mod = await import('../../src/utils/logger.js?env=dev3');
    logger = mod.default;

    const spy = jest.spyOn(console, 'log').mockImplementation(() => {});
    logger.info('bare message');
    expect(spy).toHaveBeenCalled();
    // Should not contain any JSON objects
    expect(spy.mock.calls[0][0]).not.toContain('{');
  });
});
