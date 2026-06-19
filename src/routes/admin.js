import { Router } from 'express';
import { getDb } from '../lib/db.js';
import { requireAuth } from '../middleware/auth.js';
import { adminLoginLimiter } from '../middleware/rateLimit.js';
import { sendText } from '../lib/whatsapp.js';
import { sendTextIG } from '../lib/instagram.js';
import { logger } from '../lib/logger.js';

const router = Router();

// ---------- AUTH ----------

router.post('/login', adminLoginLimiter, async (req, res) => {
  const { password } = req.body ?? {};
  if (!password || password !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Contraseña incorrecta' });
  }
  res.cookie('ts_session', 'authenticated', {
    signed: true,
    httpOnly: true,
    maxAge: 8 * 60 * 60 * 1000,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
  });
  res.json({ ok: true });
});

router.post('/logout', (req, res) => {
  res.clearCookie('ts_session');
  res.json({ ok: true });
});

// A partir de aquí, todas las rutas requieren sesión
router.use(requireAuth);

// ---------- CONVERSACIONES ----------

router.get('/conversations', async (req, res) => {
  const db = getDb();
  const { status = '', limit = 50, offset = 0 } = req.query;
  const where = status ? `WHERE c.status = ?` : '';
  const args = status ? [status, Number(limit), Number(offset)] : [Number(limit), Number(offset)];

  const result = await db.execute({
    sql: `SELECT c.id, c.status, c.bot_enabled, c.opened_at, c.closed_at,
                 u.display_name, u.phone, u.channel, u.external_id,
                 (SELECT COUNT(*) FROM messages m WHERE m.conversation_id = c.id) as msg_count
          FROM conversations c
          JOIN users u ON u.id = c.user_id
          ${where}
          ORDER BY c.opened_at DESC
          LIMIT ? OFFSET ?`,
    args,
  });
  res.json(result.rows);
});

router.get('/conversations/:id', async (req, res) => {
  const db = getDb();
  const { id } = req.params;

  const convResult = await db.execute({
    sql: `SELECT c.*, u.display_name, u.phone, u.channel, u.external_id
          FROM conversations c JOIN users u ON u.id = c.user_id
          WHERE c.id = ?`,
    args: [id],
  });
  if (!convResult.rows.length) return res.status(404).json({ error: 'Conversación no encontrada' });

  const msgsResult = await db.execute({
    sql: `SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC LIMIT 50`,
    args: [id],
  });

  res.json({ conversation: convResult.rows[0], messages: msgsResult.rows });
});

router.post('/conversations/:id/toggle-bot', async (req, res) => {
  const db = getDb();
  const { id } = req.params;
  await db.execute({
    sql: `UPDATE conversations SET bot_enabled = CASE WHEN bot_enabled = 1 THEN 0 ELSE 1 END WHERE id = ?`,
    args: [id],
  });
  const result = await db.execute({
    sql: `SELECT bot_enabled FROM conversations WHERE id = ?`,
    args: [id],
  });
  res.json({ bot_enabled: result.rows[0]?.bot_enabled });
});

router.post('/conversations/:id/send', async (req, res) => {
  const db = getDb();
  const { id } = req.params;
  const { body } = req.body ?? {};
  if (!body) return res.status(400).json({ error: 'body requerido' });

  const convResult = await db.execute({
    sql: `SELECT c.id, u.external_id, u.channel FROM conversations c JOIN users u ON u.id = c.user_id WHERE c.id = ?`,
    args: [id],
  });
  if (!convResult.rows.length) return res.status(404).json({ error: 'Conversación no encontrada' });

  const conv = convResult.rows[0];

  if (conv.channel === 'whatsapp') {
    await sendText(conv.external_id, body);
  } else if (conv.channel === 'instagram') {
    await sendTextIG(conv.external_id, body);
  }

  await db.execute({
    sql: `INSERT INTO messages (conversation_id, direction, role, body) VALUES (?, 'out', 'assistant', ?)`,
    args: [id, body],
  });

  logger.info('admin', `Mensaje manual enviado a conversación ${id}`);
  res.json({ ok: true });
});

// ---------- LOGS ----------

router.get('/logs', async (req, res) => {
  const db = getDb();
  const { level = '', since = 0, limit = 100 } = req.query;
  const conditions = [];
  const args = [];

  if (level) { conditions.push('level = ?'); args.push(level); }
  if (since)  { conditions.push('created_at >= ?'); args.push(Number(since)); }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  args.push(Number(limit));

  const result = await db.execute({
    sql: `SELECT * FROM logs ${where} ORDER BY created_at DESC LIMIT ?`,
    args,
  });
  res.json(result.rows);
});

// ---------- CONFIG ----------

router.get('/config', async (req, res) => {
  const db = getDb();
  const result = await db.execute({ sql: `SELECT * FROM config`, args: [] });
  res.json(result.rows);
});

router.post('/config', async (req, res) => {
  const db = getDb();
  const { key, value } = req.body ?? {};
  if (!key || value === undefined) return res.status(400).json({ error: 'key y value requeridos' });

  await db.execute({
    sql: `INSERT INTO config (key, value, updated_at) VALUES (?, ?, unixepoch())
          ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = unixepoch()`,
    args: [key, String(value)],
  });
  res.json({ ok: true });
});

// ---------- TEMPLATES ----------

router.get('/templates', async (req, res) => {
  const db = getDb();
  const result = await db.execute({ sql: `SELECT * FROM templates ORDER BY name ASC`, args: [] });
  res.json(result.rows);
});

router.post('/templates/sync', async (req, res) => {
  const wabaId = process.env.META_WABA_ID;
  const token = process.env.META_ACCESS_TOKEN;
  if (!wabaId || !token) return res.status(500).json({ error: 'META_WABA_ID o META_ACCESS_TOKEN no configurados' });

  const apiRes = await fetch(
    `https://graph.facebook.com/v21.0/${wabaId}/message_templates?limit=100`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  if (!apiRes.ok) {
    const text = await apiRes.text();
    return res.status(502).json({ error: `Meta API error: ${text}` });
  }
  const { data = [] } = await apiRes.json();
  const db = getDb();

  for (const tpl of data) {
    const body = tpl.components?.find(c => c.type === 'BODY')?.text ?? '';
    const vars = (body.match(/\{\{[0-9]+\}\}/g) ?? []).length;
    await db.execute({
      sql: `INSERT INTO templates (name, language, category, status, body, variables_count, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, unixepoch())
            ON CONFLICT(name) DO UPDATE SET
              language=excluded.language, category=excluded.category,
              status=excluded.status, body=excluded.body,
              variables_count=excluded.variables_count, updated_at=unixepoch()`,
      args: [tpl.name, tpl.language, tpl.category, tpl.status, body, vars],
    });
  }

  logger.info('admin', `Templates sincronizados: ${data.length}`);
  res.json({ synced: data.length });
});

export default router;
