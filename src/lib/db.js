import { createClient } from '@libsql/client';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));

let _db = null;

export function getDb() {
  if (_db) return _db;

  if (process.env.VERCEL && !process.env.TURSO_DATABASE_URL) {
    throw new Error('TURSO_DATABASE_URL is required on Vercel');
  }

  const url = process.env.TURSO_DATABASE_URL || 'file:local.db';
  const authToken = process.env.TURSO_AUTH_TOKEN || undefined;
  const client = createClient(authToken ? { url, authToken } : { url });
  const ready = initializeSchema(client);

  _db = new Proxy(client, {
    get(target, property) {
      if (property === 'execute') {
        return async (...args) => {
          await ready;
          return target.execute(...args);
        };
      }

      const value = target[property];
      return typeof value === 'function' ? value.bind(target) : value;
    },
  });

  return _db;
}

async function initializeSchema(client) {
  const schemaPath = join(__dirname, '../../db/schema.sql');
  const sql = readFileSync(schemaPath, 'utf8');
  const statements = sql
    .split(';')
    .map((statement) => statement.trim())
    .filter(Boolean);

  for (const statement of statements) {
    await client.execute({ sql: statement, args: [] });
  }
}
