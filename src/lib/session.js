import { getDb } from './db.js';

const SESSION_TTL = 60 * 60 * 2; // 2 horas en segundos

/**
 * Carga el historial de mensajes de una conversación.
 * @returns {Array<{role: string, content: string}>}
 */
export async function loadHistory(conversationId, limit = 10) {
  const db = getDb();
  const result = await db.execute({
    sql: `SELECT role, body FROM messages
          WHERE conversation_id = ?
          ORDER BY created_at DESC
          LIMIT ?`,
    args: [conversationId, limit],
  });
  // Invertir para orden cronológico
  return result.rows.reverse().map(r => ({ role: r.role, content: r.body }));
}

/**
 * Upsert del estado de sesión de un usuario.
 */
export async function upsertSession(userId, state) {
  const db = getDb();
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_TTL;
  await db.execute({
    sql: `INSERT INTO sessions (user_id, state, expires_at)
          VALUES (?, ?, ?)
          ON CONFLICT(user_id) DO UPDATE SET state = excluded.state, expires_at = excluded.expires_at`,
    args: [userId, JSON.stringify(state), expiresAt],
  });
}

/**
 * Obtiene el estado de sesión activo de un usuario, o null si expiró.
 */
export async function getSession(userId) {
  const db = getDb();
  const result = await db.execute({
    sql: `SELECT state FROM sessions WHERE user_id = ? AND expires_at > unixepoch()`,
    args: [userId],
  });
  if (!result.rows.length) return null;
  try { return JSON.parse(result.rows[0].state); } catch { return null; }
}
