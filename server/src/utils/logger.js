// ===================================
// Structured JSON Logger
// ===================================

const NODE_ENV = process.env.NODE_ENV || 'development';

const LEVELS = { debug: 0, info: 1, warn: 2, error: 3 };
const MIN_LEVEL = NODE_ENV === 'production' ? LEVELS.info : LEVELS.debug;

function formatMessage(level, message, meta = {}) {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...meta
  };

  if (NODE_ENV === 'development') {
    const { requestId, ...rest } = meta;
    const prefix = requestId ? `[${requestId.slice(0, 8)}]` : '';
    const metaStr = Object.keys(rest).length > 0 ? ` ${JSON.stringify(rest)}` : '';
    return `${entry.timestamp} ${level.toUpperCase().padEnd(5)} ${prefix} ${message}${metaStr}`;
  }

  return JSON.stringify(entry);
}

function log(level, message, meta = {}) {
  if (LEVELS[level] < MIN_LEVEL) return;

  const output = formatMessage(level, message, meta);

  if (level === 'error') {
    console.error(output);
  } else if (level === 'warn') {
    console.warn(output);
  } else {
    console.log(output);
  }
}

const logger = {
  debug: (message, meta) => log('debug', message, meta),
  info: (message, meta) => log('info', message, meta),
  warn: (message, meta) => log('warn', message, meta),
  error: (message, meta) => log('error', message, meta),
};

export default logger;
