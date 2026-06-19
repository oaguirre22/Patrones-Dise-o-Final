import 'dotenv/config';
import { getDb } from '../src/lib/db.js';

const db = getDb();

async function upsertUser({ channel, externalId, displayName, phone, metadata = null }) {
  await db.execute({
    sql: `INSERT INTO users (channel, external_id, display_name, phone, metadata, last_seen_at)
          VALUES (?, ?, ?, ?, ?, unixepoch())
          ON CONFLICT(channel, external_id) DO UPDATE SET
            display_name = excluded.display_name,
            phone = excluded.phone,
            metadata = excluded.metadata,
            last_seen_at = unixepoch()`,
    args: [channel, externalId, displayName, phone, metadata ? JSON.stringify(metadata) : null],
  });

  const result = await db.execute({
    sql: `SELECT id FROM users WHERE channel = ? AND external_id = ?`,
    args: [channel, externalId],
  });

  return result.rows[0].id;
}

async function getOrCreateConversation(userId, { status = 'open', botEnabled = 1 } = {}) {
  let result = await db.execute({
    sql: `SELECT id FROM conversations
          WHERE user_id = ? AND status = ?
          ORDER BY opened_at DESC
          LIMIT 1`,
    args: [userId, status],
  });

  if (result.rows.length) {
    await db.execute({
      sql: `UPDATE conversations SET bot_enabled = ? WHERE id = ?`,
      args: [botEnabled, result.rows[0].id],
    });
    return result.rows[0].id;
  }

  await db.execute({
    sql: `INSERT INTO conversations (user_id, status, bot_enabled) VALUES (?, ?, ?)`,
    args: [userId, status, botEnabled],
  });

  result = await db.execute({
    sql: `SELECT id FROM conversations
          WHERE user_id = ? AND status = ?
          ORDER BY opened_at DESC
          LIMIT 1`,
    args: [userId, status],
  });

  return result.rows[0].id;
}

async function insertMessages(conversationId, messages) {
  for (const message of messages) {
    await db.execute({
      sql: `INSERT OR IGNORE INTO messages (conversation_id, direction, role, wamid, body)
            VALUES (?, ?, ?, ?, ?)`,
      args: [conversationId, message.direction, message.role, message.wamid, message.body],
    });
  }
}

const mariaId = await upsertUser({
  channel: 'whatsapp',
  externalId: '5215511223344',
  displayName: 'Maria Garcia',
  phone: '+52 55 1122 3344',
  metadata: { lead_score: 72, tags: ['ahorro_retiro', 'prospecto_calificado'] },
});
const mariaConvId = await getOrCreateConversation(mariaId, { status: 'open', botEnabled: 1 });
await insertMessages(mariaConvId, [
  { direction: 'in', role: 'user', body: 'Hola, me interesa saber mas sobre los planes de retiro', wamid: 'wamid.demo1' },
  { direction: 'out', role: 'assistant', body: 'Hola Maria. Con gusto te explico nuestros planes. Para orientarte mejor, cuantos anos tienes y cuanto te gustaria ahorrar al mes?', wamid: 'wamid.demo2' },
  { direction: 'in', role: 'user', body: 'Tengo 32 anos y podria empezar con unos 3500 al mes', wamid: 'wamid.demo3' },
  { direction: 'out', role: 'assistant', body: 'Perfecto. A los 32 el tiempo juega mucho a tu favor. Con ese presupuesto si vale la pena revisar una estrategia de retiro. Te gustaria agendar una llamada de 15 minutos con un asesor?', wamid: 'wamid.demo4' },
]);

const robertoId = await upsertUser({
  channel: 'whatsapp',
  externalId: '5215599887766',
  displayName: 'Roberto Hernandez',
  phone: '+52 55 9988 7766',
  metadata: { lead_score: 86, tags: ['ley_73', 'agenda_probable'] },
});
const robertoConvId = await getOrCreateConversation(robertoId, { status: 'open', botEnabled: 1 });
await insertMessages(robertoConvId, [
  { direction: 'in', role: 'user', body: 'Buenas tardes, cotice en el IMSS antes de 1997 y quiero saber si aplico para Ley 73', wamid: 'wamid.demo5' },
  { direction: 'out', role: 'assistant', body: 'Hola Roberto. Si cotizaste antes del 1 de julio de 1997, podria valer la pena revisar Ley 73. Sabes aproximadamente cuantas semanas cotizadas tienes?', wamid: 'wamid.demo6' },
  { direction: 'in', role: 'user', body: 'Tengo como 800 semanas, tengo 58 anos y gano unos 18 mil al mes', wamid: 'wamid.demo7' },
  { direction: 'out', role: 'assistant', body: 'Con 800 semanas y tu edad, si conviene revisarlo con mas detalle. Un asesor puede ayudarte a estimar escenarios. Te gustaria una llamada de 15 minutos?', wamid: 'wamid.demo8' },
  { direction: 'in', role: 'user', body: 'Si, el jueves en la manana me funciona', wamid: 'wamid.demo9' },
  { direction: 'out', role: 'assistant', body: 'Perfecto, Roberto. Dejo la solicitud para jueves por la manana. Me confirmas tu nombre completo y el mejor numero para que el asesor te contacte?', wamid: 'wamid.demo10' },
]);

const anaId = await upsertUser({
  channel: 'instagram',
  externalId: 'ig.ana.lopez.demo',
  displayName: 'Ana Lopez',
  phone: null,
  metadata: { lead_score: 64, tags: ['instagram', 'joven_profesionista'] },
});
const anaConvId = await getOrCreateConversation(anaId, { status: 'handover', botEnabled: 0 });
await insertMessages(anaConvId, [
  { direction: 'in', role: 'user', body: 'Hola! Vi su publicacion sobre ahorro para el retiro y me llamo la atencion', wamid: 'wamid.demo11' },
  { direction: 'out', role: 'assistant', body: 'Hola Ana. Que gusto que te interese. Estos planes ayudan a construir patrimonio desde joven. Cuantos anos tienes?', wamid: 'wamid.demo12' },
  { direction: 'in', role: 'user', body: 'Tengo 27, apenas empece a trabajar formal hace un ano, gano como 15 mil', wamid: 'wamid.demo13' },
  { direction: 'out', role: 'assistant', body: 'A los 27 tienes una ventaja enorme: tiempo. Podrias empezar de forma gradual y ajustar conforme crezca tu ingreso. Te gustaria ver una cotizacion preliminar?', wamid: 'wamid.demo14' },
]);

const configRows = [
  ['bot_enabled_global', '1'],
  ['business_name', 'Tech & Sells'],
  ['default_language', 'es_MX'],
  ['handoff_enabled', '1'],
];

for (const [key, value] of configRows) {
  await db.execute({
    sql: `INSERT INTO config (key, value, updated_at)
          VALUES (?, ?, unixepoch())
          ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = unixepoch()`,
    args: [key, value],
  });
}

console.log('Seed completado OK: datos demo idempotentes listos');
process.exit(0);
