// ===================================
// Circuit Breaker Implementation
// ===================================

import logger from './logger.js';

const FAILURE_THRESHOLD = 5;
const FAILURE_WINDOW_MS = 60_000;
const OPEN_DURATION_MS = 30_000;

const circuits = {};

function getCircuit(name) {
  if (!circuits[name]) {
    circuits[name] = {
      state: 'closed',       // closed | open | half-open
      failures: [],          // timestamps of recent failures
      lastFailureTime: null,
      openedAt: null,
    };
  }
  return circuits[name];
}

function cleanOldFailures(circuit) {
  const cutoff = Date.now() - FAILURE_WINDOW_MS;
  circuit.failures = circuit.failures.filter(t => t > cutoff);
}

export function getCircuitState(name) {
  const circuit = getCircuit(name);

  if (circuit.state === 'open') {
    if (Date.now() - circuit.openedAt >= OPEN_DURATION_MS) {
      circuit.state = 'half-open';
      logger.info(`Circuit ${name} transitioning to half-open`);
    }
  }

  return circuit.state;
}

export function getAllCircuitStates() {
  const states = {};
  for (const name of Object.keys(circuits)) {
    states[name] = {
      state: getCircuitState(name),
      lastFailureTime: circuits[name].lastFailureTime
        ? new Date(circuits[name].lastFailureTime).toISOString()
        : null,
      recentFailures: circuits[name].failures.length,
    };
  }
  return states;
}

export async function withCircuitBreaker(name, fn) {
  const circuit = getCircuit(name);
  const state = getCircuitState(name);

  if (state === 'open') {
    logger.warn(`Circuit ${name} is OPEN — rejecting request`);
    const err = new Error(`Service ${name} is temporarily unavailable`);
    err.status = 503;
    err.code = 'CIRCUIT_OPEN';
    throw err;
  }

  try {
    const result = await fn();

    // Success: close the circuit
    if (circuit.state === 'half-open') {
      logger.info(`Circuit ${name} closing after successful half-open probe`);
    }
    circuit.state = 'closed';
    circuit.failures = [];

    return result;
  } catch (error) {
    circuit.failures.push(Date.now());
    circuit.lastFailureTime = Date.now();
    cleanOldFailures(circuit);

    if (circuit.failures.length >= FAILURE_THRESHOLD) {
      circuit.state = 'open';
      circuit.openedAt = Date.now();
      logger.error(`Circuit ${name} OPENED after ${FAILURE_THRESHOLD} failures`);
    } else if (circuit.state === 'half-open') {
      circuit.state = 'open';
      circuit.openedAt = Date.now();
      logger.warn(`Circuit ${name} re-opened after half-open failure`);
    }

    throw error;
  }
}
