import { getDb } from './db.js';

const SENSITIVE_KEY = /token|secret|password|authorization|cookie|api[_-]?key|signature/i;

function redact(value, depth = 0) {
  if (value == null || depth > 4) return value;
  if (Array.isArray(value)) return value.map((item) => redact(item, depth + 1));
  if (typeof value !== 'object') return value;

  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [
      key,
      SENSITIVE_KEY.test(key) ? '[redacted]' : redact(item, depth + 1),
    ])
  );
}

export async function log(level, source, message, context = null) {
  const db = getDb();
  const safeContext = context ? JSON.stringify(redact(context)) : null;

  // Nunca loguear secretos: redactar campos sensibles.
  console[level === 'error' ? 'error' : 'log'](`[${level.toUpperCase()}] [${source}] ${message}`);

  try {
    await db.execute({
      sql: `INSERT INTO logs (level, source, message, context) VALUES (?, ?, ?, ?)`,
      args: [level, source, message, safeContext],
    });
  } catch (err) {
    console.error(`[LOGGER] No se pudo escribir en DB: ${err.message}`);
  }
}

export const logger = {
  debug: (source, msg, ctx) => log('debug', source, msg, ctx),
  info: (source, msg, ctx) => log('info', source, msg, ctx),
  warn: (source, msg, ctx) => log('warn', source, msg, ctx),
  error: (source, msg, ctx) => log('error', source, msg, ctx),
};
