import { Router } from 'express';
import express from 'express';
import { waitUntil } from '@vercel/functions';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { captureRawBody, hmacVerify } from '../middleware/hmacVerify.js';
import { webhookLimiter } from '../middleware/rateLimit.js';
import { getDb } from '../lib/db.js';
import { logger } from '../lib/logger.js';
import { generateReply } from '../lib/llm.js';
import { sendText } from '../lib/whatsapp.js';
import { sendTextIG } from '../lib/instagram.js';
import { loadHistory, upsertSession } from '../lib/session.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

let _systemPrompt;
function getSystemPrompt() {
  if (_systemPrompt) return _systemPrompt;
  try {
    _systemPrompt = readFileSync(join(__dirname, '../prompts/system.es.txt'), 'utf8');
  } catch {
    _systemPrompt = 'Eres un asistente amable de Tech & Sells para planes de retiro. Responde siempre en espanol mexicano.';
  }
  return _systemPrompt;
}

function getMessageText(msg) {
  const text =
    msg?.text?.body ??
    msg?.image?.caption ??
    msg?.button?.text ??
    msg?.interactive?.button_reply?.title ??
    msg?.interactive?.list_reply?.title;

  return typeof text === 'string' && text.trim() ? text.trim() : '[media]';
}

function validateMessage(msg) {
  const missing = [];
  if (!msg?.id) missing.push('id');
  if (!msg?.from) missing.push('from');
  return missing;
}

async function getOrCreateOpenConversation(db, userId) {
  let result = await db.execute({
    sql: `SELECT id, bot_enabled
          FROM conversations
          WHERE user_id = ? AND status = 'open'
          ORDER BY opened_at DESC
          LIMIT 1`,
    args: [userId],
  });

  if (result.rows.length) return result.rows[0];

  await db.execute({
    sql: `INSERT INTO conversations (user_id) VALUES (?)`,
    args: [userId],
  });

  result = await db.execute({
    sql: `SELECT id, bot_enabled
          FROM conversations
          WHERE user_id = ? AND status = 'open'
          ORDER BY opened_at DESC
          LIMIT 1`,
    args: [userId],
  });

  return result.rows[0];
}

const router = Router();

router.get('/webhook', (req, res) => {
  const { 'hub.mode': mode, 'hub.verify_token': token, 'hub.challenge': challenge } = req.query;
  if (mode === 'subscribe' && token === process.env.META_VERIFY_TOKEN) {
    return res.status(200).send(challenge);
  }
  res.sendStatus(403);
});

router.post(
  '/webhook',
  webhookLimiter,
  express.json({ verify: captureRawBody }),
  hmacVerify,
  (req, res) => {
    res.sendStatus(200);

    const eventProcessing = processEvent(req.body).catch((err) => {
      logger.error('webhook', 'Error procesando evento', { message: err.message });
    });

    waitUntil(eventProcessing);
  }
);

async function processEvent(body) {
  const isWhatsApp = body?.object === 'whatsapp_business_account';
  const isInstagram = body?.object === 'instagram';

  if (!isWhatsApp && !isInstagram) {
    await logger.warn('webhook', 'Evento ignorado: objeto no soportado', {
      object: body?.object ?? null,
    });
    return;
  }

  const channel = isWhatsApp ? 'whatsapp' : 'instagram';
  const entries = body.entry ?? [];

  for (const entry of entries) {
    const changes = entry.changes ?? [];
    for (const change of changes) {
      const messages = change.value?.messages ?? [];
      for (const msg of messages) {
        await handleMessage(msg, change.value, channel);
      }
    }
  }
}

async function handleMessage(msg, value, channel) {
  const missing = validateMessage(msg);
  if (missing.length) {
    await logger.warn('webhook', 'Mensaje entrante descartado por campos faltantes', {
      channel,
      missing,
      messageType: msg?.type ?? null,
    });
    return;
  }

  const wamid = msg.id;
  const fromId = msg.from;
  const textBody = getMessageText(msg);
  const db = getDb();
  const eventId = `${channel}:${wamid}`;

  try {
    await db.execute({
      sql: `INSERT INTO webhook_events (event_id) VALUES (?)`,
      args: [eventId],
    });
  } catch {
    await logger.warn('webhook', 'Evento duplicado ignorado', { channel, eventId });
    return;
  }

  await db.execute({
    sql: `INSERT INTO users (channel, external_id, display_name, phone, last_seen_at)
          VALUES (?, ?, ?, ?, unixepoch())
          ON CONFLICT(channel, external_id) DO UPDATE SET last_seen_at = unixepoch()`,
    args: [channel, fromId, value?.contacts?.[0]?.profile?.name ?? null, fromId],
  });

  const userRow = await db.execute({
    sql: `SELECT id FROM users WHERE channel = ? AND external_id = ?`,
    args: [channel, fromId],
  });
  const userId = userRow.rows[0].id;

  const conv = await getOrCreateOpenConversation(db, userId);
  const convId = conv.id;

  await db.execute({
    sql: `INSERT OR IGNORE INTO messages (conversation_id, direction, role, wamid, body)
          VALUES (?, 'in', 'user', ?, ?)`,
    args: [convId, wamid, textBody],
  });

  if (!conv.bot_enabled) {
    await logger.info('webhook', 'Mensaje guardado con bot pausado', { channel, conversationId: convId });
    return;
  }

  const history = await loadHistory(convId, 10);
  const systemPrompt = getSystemPrompt();
  const t0 = Date.now();
  let reply;
  let latencyMs;

  try {
    reply = await generateReply({ systemPrompt, history, userMessage: textBody });
    latencyMs = Date.now() - t0;
  } catch (err) {
    latencyMs = Date.now() - t0;
    await logger.error('llm', 'Fallo al generar respuesta automatica', {
      channel,
      conversationId: convId,
      message: err.message,
    });
    reply = {
      text: 'Gracias por tu mensaje. En este momento estoy revisando tu caso y un asesor de Tech & Sells te respondera a la brevedad.',
      provider: 'fallback',
      tokensIn: 0,
      tokensOut: 0,
    };
  }

  await db.execute({
    sql: `INSERT INTO messages (conversation_id, direction, role, body, llm_provider, tokens_in, tokens_out, latency_ms)
          VALUES (?, 'out', 'assistant', ?, ?, ?, ?, ?)`,
    args: [convId, reply.text, reply.provider, reply.tokensIn, reply.tokensOut, latencyMs],
  });

  if (channel === 'whatsapp') {
    await sendText(fromId, reply.text);
  } else {
    await sendTextIG(fromId, reply.text);
  }

  await upsertSession(userId, { intent: 'conversacion', last_msg_at: Math.floor(Date.now() / 1000) });

  await logger.info('webhook', `Respondido a ${fromId} via ${channel}`, {
    conversationId: convId,
    latencyMs,
    provider: reply.provider,
  });
}

export default router;
