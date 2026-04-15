import { jest } from '@jest/globals';

// Mock logger to avoid console noise
jest.unstable_mockModule('../../src/utils/logger.js', () => ({
  default: {
    debug: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  },
}));

const { getCircuitState, getAllCircuitStates, withCircuitBreaker } = await import(
  '../../src/utils/circuitBreaker.js'
);

describe('circuitBreaker', () => {
  // Each test uses a unique circuit name to avoid cross-contamination
  let circuitId = 0;
  function uniqueName() {
    return `test-circuit-${++circuitId}`;
  }

  describe('getCircuitState', () => {
    test('returns closed for new circuit', () => {
      expect(getCircuitState(uniqueName())).toBe('closed');
    });
  });

  describe('getAllCircuitStates', () => {
    test('returns states for all known circuits', () => {
      const name = uniqueName();
      getCircuitState(name); // initialise
      const states = getAllCircuitStates();
      expect(states[name]).toBeDefined();
      expect(states[name].state).toBe('closed');
      expect(states[name].lastFailureTime).toBeNull();
      expect(states[name].recentFailures).toBe(0);
    });
  });

  describe('withCircuitBreaker', () => {
    test('returns result on success', async () => {
      const name = uniqueName();
      const result = await withCircuitBreaker(name, () => Promise.resolve('ok'));
      expect(result).toBe('ok');
      expect(getCircuitState(name)).toBe('closed');
    });

    test('propagates error on failure', async () => {
      const name = uniqueName();
      await expect(
        withCircuitBreaker(name, () => Promise.reject(new Error('fail')))
      ).rejects.toThrow('fail');
    });

    test('opens circuit after threshold failures', async () => {
      const name = uniqueName();
      for (let i = 0; i < 5; i++) {
        await withCircuitBreaker(name, () => Promise.reject(new Error('fail'))).catch(() => {});
      }
      expect(getCircuitState(name)).toBe('open');
    });

    test('rejects immediately when circuit is open', async () => {
      const name = uniqueName();
      // Trip the circuit
      for (let i = 0; i < 5; i++) {
        await withCircuitBreaker(name, () => Promise.reject(new Error('fail'))).catch(() => {});
      }
      await expect(
        withCircuitBreaker(name, () => Promise.resolve('should not run'))
      ).rejects.toThrow('temporarily unavailable');
    });

    test('thrown error from open circuit has status 503 and code CIRCUIT_OPEN', async () => {
      const name = uniqueName();
      for (let i = 0; i < 5; i++) {
        await withCircuitBreaker(name, () => Promise.reject(new Error('fail'))).catch(() => {});
      }
      try {
        await withCircuitBreaker(name, () => Promise.resolve('nope'));
        throw new Error('should not reach');
      } catch (err) {
        expect(err.status).toBe(503);
        expect(err.code).toBe('CIRCUIT_OPEN');
      }
    });

    test('transitions to half-open after timeout and closes on success', async () => {
      const name = uniqueName();
      // Trip the circuit
      for (let i = 0; i < 5; i++) {
        await withCircuitBreaker(name, () => Promise.reject(new Error('fail'))).catch(() => {});
      }
      expect(getCircuitState(name)).toBe('open');

      // Fast-forward the openedAt to simulate timeout expiry
      const states = getAllCircuitStates();
      // Access internal state by forcing getCircuitState to see elapsed time
      // We need to manipulate time — use a direct approach: override Date.now
      const realNow = Date.now;
      Date.now = () => realNow() + 31000; // 31 seconds later

      expect(getCircuitState(name)).toBe('half-open');

      // Successful call should close it
      const result = await withCircuitBreaker(name, () => Promise.resolve('recovered'));
      expect(result).toBe('recovered');
      expect(getCircuitState(name)).toBe('closed');

      Date.now = realNow;
    });

    test('re-opens on failure during half-open', async () => {
      const name = uniqueName();
      // Trip the circuit
      for (let i = 0; i < 5; i++) {
        await withCircuitBreaker(name, () => Promise.reject(new Error('fail'))).catch(() => {});
      }

      const realNow = Date.now;
      Date.now = () => realNow() + 31000;

      expect(getCircuitState(name)).toBe('half-open');

      // Failure during half-open should re-open
      await withCircuitBreaker(name, () => Promise.reject(new Error('still failing'))).catch(
        () => {}
      );

      // Reset Date.now so openedAt is recent again
      Date.now = realNow;
      // The circuit should be open again (openedAt was set with the mocked time, but state is 'open')
      // Since openedAt was set with the future time, we need real now to be < openedAt + 30s
      // which it is, so state stays open
      expect(getCircuitState(name)).toBe('open');

      Date.now = realNow;
    });
  });
});
