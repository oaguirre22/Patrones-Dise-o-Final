# AUDITORIA.md - Tech & Sells

Fecha de auditoria: 2026-06-01  
Alcance: revision del repositorio local completo, excluyendo dependencias generadas (`node_modules/`), herramientas locales (`.tools/`) y metadatos de Vercel (`.vercel/`).

## Criterio de evaluacion

- ✅ CUMPLE: el comportamiento existe en codigo y esta conectado al flujo principal.
- ⚠️ PARCIAL: existe una parte, una maqueta, una funcion auxiliar o una configuracion, pero no cubre todo el compromiso.
- ❌ NO CUMPLE: no hay implementacion real o no esta conectada al flujo.

Puntaje usado para porcentaje: ✅ = 1, ⚠️ = 0.5, ❌ = 0.

---

## 1. Requerimientos funcionales

| ID | Estado | Evidencia / razon |
|---|---|---|
| RF-01 Integracion WhatsApp e Instagram como canales de entrada | ⚠️ PARCIAL | WhatsApp e Instagram se distinguen en `src/routes/webhook.js` (`body.object` y `sendText/sendTextIG`). WhatsApp esta configurado. Instagram tiene codigo en `src/lib/instagram.js`, pero `META_IG_PAGE_ID` esta vacio en `.env` y depende de permisos/app review. |
| RF-02 Recepcion de eventos por webhook | ✅ CUMPLE | `src/routes/webhook.js` define `GET /webhook` para verificacion y `POST /webhook` para eventos. `src/app.js` monta estas rutas bajo `/api`. |
| RF-03 Validacion HMAC X-Hub-Signature-256 | ✅ CUMPLE | `src/middleware/hmacVerify.js` captura `rawBody`, recalcula HMAC SHA-256 con `META_APP_SECRET` y compara con `crypto.timingSafeEqual`. |
| RF-04 Gestion de sesiones por usuario | ⚠️ PARCIAL | `src/lib/session.js` implementa `upsertSession`, `getSession` y expiracion de 2 horas. El webhook llama `upsertSession` al final, pero no usa `getSession` para decidir el flujo conversacional ni para mapear `conversationId`. |
| RF-05 Clasificacion accionable/ambigua/sensible | ❌ NO CUMPLE | No hay clasificador backend. Solo existe heuristica visual de lead scoring en `public/admin/shared.js` (`leadIntelligence`) y reglas generales en el prompt. |
| RF-06 Solicitud de aclaraciones si texto ambiguo/incompleto | ⚠️ PARCIAL | El prompt en `src/prompts/system.es.txt` induce preguntas de seguimiento, pero no hay regla deterministica que detecte ambiguedad antes de llamar al LLM. |
| RF-07 Respuestas automaticas con IA Groq + Gemini fallback | ✅ CUMPLE | `src/lib/llm.js` llama Groq primero y cae a Gemini si Groq falla. Se verifico localmente con respuesta `provider: "groq"`. |
| RF-08 Guardrails: rate limit, limpieza de texto, politica contenido | ⚠️ PARCIAL | Rate limit existe en `src/middleware/rateLimit.js` (webhook 120/min, login 5/min). Hay politicas en `src/prompts/system.es.txt`. No hay limpieza/normalizacion backend ni politica de contenido programatica por mensaje. |
| RF-09 Escalamiento a agente humano / handoff | ⚠️ PARCIAL | La BD soporta `status='handover'`, `bot_enabled`, y el admin puede pausar bot en `src/routes/admin.js`. No hay escalamiento automatico por caso sensible o falla del bot. |
| RF-10 Plantillas aprobadas Meta fuera de ventana 24h | ❌ NO CUMPLE | `src/lib/whatsapp.js` tiene `sendTemplate` y `src/routes/admin.js` sincroniza templates, pero no hay deteccion de ventana 24h ni envio automatico de plantillas aprobadas. |
| RF-11 Historial de conversaciones entrada/salida | ✅ CUMPLE | Tabla `messages` en `db/schema.sql`; webhook inserta inbound/outbound en `src/routes/webhook.js`; admin manual inserta outbound en `src/routes/admin.js`. |
| RF-12 Idempotencia por messageId | ✅ CUMPLE | `webhook_events.event_id` es PK en `db/schema.sql`; `src/routes/webhook.js` inserta `${channel}:${wamid}` y corta procesamiento si ya existe. |
| RF-13 Logs estructurados eventos/errores | ⚠️ PARCIAL | `src/lib/logger.js` escribe en tabla `logs`; se loguean errores de procesamiento, respuestas y sync de templates. No se loguean HMAC invalidos ni duplicados. |
| RF-14 Panel conversaciones activas con metricas | ✅ CUMPLE | `public/admin/conversations.html` muestra metricas, filtros, tabla y grafico; usa `/api/admin/conversations` de `src/routes/admin.js`. |
| RF-15 Detalle completo de conversacion | ✅ CUMPLE | `public/admin/conversation.html` consume `/api/admin/conversations/:id`, muestra historial y permite responder/pausar bot. |
| RF-16 Panel de logs con filtros | ✅ CUMPLE | `public/admin/logs.html` filtra por nivel y busqueda; backend `src/routes/admin.js` expone `/logs?level=&since=&limit=`. |
| RF-17 Config credenciales/parametros desde panel | ⚠️ PARCIAL | `public/admin/config.html` permite guardar claves en tabla `config`, pero las credenciales reales de Meta/LLM/Turso se leen desde `process.env`; cambiar el panel no actualiza runtime env. |
| RF-18 Gestion templates WhatsApp ver/crear/sincronizar | ⚠️ PARCIAL | Ver y sincronizar existen (`public/admin/templates.html`, `src/routes/admin.js`). Boton "Nueva plantilla" esta deshabilitado; no hay crear/aprobar/usar automaticamente. |
| RF-19 Datos preparados para analisis futuro | ✅ CUMPLE | `users`, `messages`, `logs`, `sessions`, `templates` y `metadata` en `db/schema.sql`; pantallas `dashboard`, `intelligence` y `funnel` calculan señales. |
| RF-20 Clustering/buyer personas metadata/tags/lead score | ⚠️ PARCIAL | `users.metadata` existe y `public/admin/intelligence.html` calcula señales/score en frontend. No hay columnas persistentes `tags`/`lead_score` ni clustering real almacenado. |

**Resultado RF:** 13.5 / 20 = **67.5%**

---

## 2. Requerimientos no funcionales

| ID | Estado | Evidencia / razon |
|---|---|---|
| RNF-01 Seguridad | ✅ CUMPLE | HMAC con `timingSafeEqual` en `src/middleware/hmacVerify.js`; Helmet en `src/app.js`; cookies firmadas httpOnly en `src/routes/admin.js`; campos sensibles tipo `password` en `public/admin/config.html`; no se imprimen secretos. |
| RNF-02 Privacidad | ✅ CUMPLE | `src/lib/logger.js` no imprime contexto sensible por defecto; webhook no loguea bodies completos, solo `latencyMs` y provider. |
| RNF-03 Escalabilidad | ✅ CUMPLE | Capas/modulos separados (`routes`, `middleware`, `lib`, `db`), fallback LLM en `src/lib/llm.js`, `waitUntil` post-ACK en `src/routes/webhook.js`. |
| RNF-04 Rendimiento | ⚠️ PARCIAL | ACK inmediato y rate limits existen. No hay garantia de respuesta al usuario <3s; el LLM y Graph API pueden tardar mas y no hay timeout/circuit breaker propio. |
| RNF-05 Mantenibilidad | ✅ CUMPLE | ESM (`package.json`), modulos por responsabilidad, prompt editable externo en `src/prompts/system.es.txt`. |

**Resultado RNF:** 4.5 / 5 = **90%**

---

## 3. Diagrama de secuencia

| Paso | Estado | Evidencia / razon |
|---|---|---|
| 1-3 Usuario -> Meta -> Webhook inbound con messageId/userId/canal/texto/timestamp | ✅ CUMPLE | `src/routes/webhook.js` recibe `msg.id`, `msg.from`, canal y texto/caption. El timestamp de Meta no se persiste; se usa `unixepoch()` de BD. |
| 4-5 Recalcular HMAC y comparar header | ✅ CUMPLE | `src/middleware/hmacVerify.js`. |
| 6 Validar campos minimos | ❌ NO CUMPLE | No hay validacion explicita de `messageId`, `userId`, `texto`, `canal`; si falta `msg.id` o `msg.from`, puede llegar a inserts con valores invalidos. |
| 7-8 Firma invalida o campos faltantes -> registrar intento -> 403 | ⚠️ PARCIAL | Firma invalida se rechaza con `401` en `src/middleware/hmacVerify.js`; no se registra en `logs`; campos faltantes no se validan. |
| 9 Evento valido -> 200 OK inmediato | ✅ CUMPLE | `src/routes/webhook.js` hace `res.sendStatus(200)` antes de procesar. |
| 10 Guardar inbound con timestamp | ⚠️ PARCIAL | Guarda inbound en `messages`; timestamp viene de `DEFAULT unixepoch()`, no del timestamp de Meta. |
| 11 Si messageId existe -> registrar duplicado -> no procesar | ⚠️ PARCIAL | No procesa duplicados por `webhook_events`, pero no registra duplicado en `logs`. |
| 12-13 Obtener/crear sesion por userId -> conversationId | ⚠️ PARCIAL | Crea/obtiene conversacion en `src/routes/webhook.js`; `sessions` se actualiza despues de responder, no se usa para obtener `conversationId`. |
| 14-15 Encolar job | ❌ NO CUMPLE | No hay cola persistente ni worker real. Se usa una promesa post-ACK con `waitUntil`. |
| 16-19 Worker carga contexto | ⚠️ PARCIAL | No hay worker separado; el procesamiento se hace inline despues del ACK. Si carga ultimos N mensajes via `src/lib/session.js`. |
| 20-22 Rate limit por userId, normalizar texto, politica contenido | ⚠️ PARCIAL | Rate limit global por IP/ruta. Normalizacion existe solo en frontend (`public/admin/shared.js`, `sandbox.html`); politica es prompt, no guardrail backend. |
| 23-26 Si rate limit excedido -> guardar outbound aviso | ❌ NO CUMPLE | `express-rate-limit` devuelve error HTTP; no guarda mensaje outbound ni envia aviso al usuario. |
| 27-30 Si texto ambiguo -> guardar aclaracion y enviar pregunta | ⚠️ PARCIAL | Puede pasar por prompt/LLM, pero no hay rama de codigo ni persistencia especifica para "ambigua". |
| 31-37 Modo normal IA OK/falla | ⚠️ PARCIAL | IA OK guarda outbound y envia. Si IA falla, solo loguea error; no envia mensaje temporal al usuario. |
| 38-45 Modo incremental/chunks | ❌ NO CUMPLE | No existe modo incremental ni chunks. |
| 46 WhatsApp + ultima interaccion >24h -> plantilla aprobada | ❌ NO CUMPLE | No se calcula ventana de 24h ni se llama `sendTemplate` automaticamente. |
| 47-49 Enviar mensaje normal por canal | ✅ CUMPLE | `sendText` y `sendTextIG` existen y se usan en webhook/admin. |

**Resultado diagrama:** 8 / 17 = **47.1%**

---

## 4. Casos de uso

| Caso de uso | Estado | Evidencia / razon |
|---|---|---|
| Recibir evento de mensaje con HMAC, idempotencia, sesion y guardrails | ⚠️ PARCIAL | Webhook, HMAC, idempotencia y conversacion existen; validacion estructura, logs invalidos y guardrails completos no. |
| Clasificar solicitud accionable vs ambigua | ❌ NO CUMPLE | No hay clasificador backend. |
| Solicitar aclaracion si ambigua | ⚠️ PARCIAL | Depende del prompt de IA, no de una rama de negocio. |
| Generar respuesta automatica + guardar historial | ✅ CUMPLE | `src/lib/llm.js` + inserts en `src/routes/webhook.js`. |
| Enviar respuesta al canal | ✅ CUMPLE | `src/lib/whatsapp.js`, `src/lib/instagram.js`. |
| Escalar a agente humano | ⚠️ PARCIAL | Estado `handover` y pausa bot existen; no hay escalamiento automatico. |
| Enviar plantilla fuera de 24h | ❌ NO CUMPLE | Funcion auxiliar existe, flujo no. |
| Configurar canales/credenciales | ⚠️ PARCIAL | Panel guarda claves en `config`, pero runtime usa variables de entorno. |
| Gestionar plantillas WhatsApp | ⚠️ PARCIAL | Ver/sync si; crear/aprobar/usar no. |
| Configurar politicas y limites | ⚠️ PARCIAL | Pantallas `config.html` y `chatbot.html` guardan configs, pero backend no aplica la mayoria. |
| Monitorear operacion | ✅ CUMPLE | `logs.html`, `dashboard.html`, `conversations.html`, tabla `logs`. |

**Resultado casos de uso:** 6 / 11 = **54.5%**

---

## 5. Arquitectura en capas

| Capa | Estado | Evidencia / razon |
|---|---|---|
| Presentacion: Webhook/API/controladores | ✅ CUMPLE | `src/routes/*.js`, `api/index.js`, `public/**/*.html`. |
| Negocio: procesamiento, reglas, flujo conversacional | ⚠️ PARCIAL | Parte del negocio esta en `src/routes/webhook.js` y parte en prompt/frontend. Falta servicio dedicado de clasificacion/handoff/plantillas. |
| Persistencia: repositorios/sesiones/historial | ⚠️ PARCIAL | `src/lib/db.js` y `src/lib/session.js` existen, pero rutas ejecutan SQL directo; no hay repositorios por entidad. |
| Datos: BD | ✅ CUMPLE | `db/schema.sql`, Turso/libSQL mediante `@libsql/client`. |

**Resultado arquitectura:** 3 / 4 = **75%**

---

## 6. Pantallas del mockup

| Pantalla | Estado | Evidencia / razon |
|---|---|---|
| 1 Chat del usuario WhatsApp/Instagram | ⚠️ PARCIAL | El chat real vive en WhatsApp/Instagram externo. El codigo responde por API, pero no implementa indicador de escritura ni aviso visible de falla al usuario. `public/admin/sandbox.html` simula chat, no es el cliente real. |
| 2 Panel de conversaciones | ✅ CUMPLE | `public/admin/conversations.html`: sidebar, metricas, tabla, badges, filtro, navegacion a detalle. |
| 3 Detalle de conversacion | ✅ CUMPLE | `public/admin/conversation.html`: perfil, avatar, historial con burbujas, etiqueta IA/Operador, timestamps y contexto/lead signals. |
| 4 Logs y monitoreo | ⚠️ PARCIAL | `public/admin/logs.html` tiene busqueda, filtros por nivel y colores. No tiene chips especificos "rate limit"/"duplicados" ni registra intentos HMAC invalidos. |
| 5 Configuracion sistema | ⚠️ PARCIAL | `public/admin/config.html` y `chatbot.html` muestran/guardan configs, pero App Secret/Verify Token reales no se leen desde tabla `config`; no hay switches backend para incremental/plantilla +24h/politica. |
| 6 Gestion plantillas WhatsApp | ⚠️ PARCIAL | `public/admin/templates.html` lista/sincroniza; boton "Nueva plantilla" esta deshabilitado; no hay uso automatico de aprobadas fuera de 24h. |

**Resultado pantallas:** 4 / 6 = **66.7%**

---

## 7. Base de datos

| Tabla / requisito | Estado | Evidencia / razon |
|---|---|---|
| `users` con channel, external_id UNIQUE, display_name, phone, timestamps, metadata | ✅ CUMPLE | `db/schema.sql`. `metadata` es `TEXT`; no hay validacion JSON estricta. |
| `conversations` con user_id FK, status CHECK, bot_enabled, opened_at, closed_at | ✅ CUMPLE | `db/schema.sql`. |
| `messages` con FK, direction, role, wamid UNIQUE, body, media, llm metrics | ✅ CUMPLE | `db/schema.sql`. |
| `sessions` con user_id PK, state JSON, expires_at | ✅ CUMPLE | `db/schema.sql`; `state` como `TEXT`. |
| `logs` con level CHECK, source, message, context, created_at | ✅ CUMPLE | `db/schema.sql`. |
| `templates` con name UNIQUE, language, category, status, body, variables_count | ✅ CUMPLE | `db/schema.sql`. |
| `config` key/value | ✅ CUMPLE | `db/schema.sql`. |
| `webhook_events` event_id PK | ✅ CUMPLE | `db/schema.sql`. |
| Indices | ✅ CUMPLE | Indices explicitos en users/conversations/messages/logs y autoindices por PK/UNIQUE. |

**Resultado BD:** 8 / 8 tablas = **100%**

---

## 8. Flujo del cliente / prompt de negocio

| Compromiso | Estado | Evidencia / razon |
|---|---|---|
| Bot como asesora de retiro para mexicanos | ✅ CUMPLE | `src/prompts/system.es.txt` define a Sofia, asesora virtual de Tech & Sells. |
| Rango 25-55, ingreso >$12,000, ticket $3,500 | ⚠️ PARCIAL | El prompt pide edad/AFORE/objetivo, pero no fija ingreso >12k ni ticket $3,500. Heuristicas de frontend si detectan ingreso/presupuesto en `public/admin/shared.js`. |
| Conversacion natural, nutrir, terminar en pregunta | ✅ CUMPLE | `src/prompts/system.es.txt` y pantallas `sandbox/chatbot` lo refuerzan. |
| Cotizacion preliminar | ⚠️ PARCIAL | Existe simulador/cotizacion en `public/admin/sandbox.html` y `ppr-quote.html`; el webhook real no genera PDF ni cotizacion estructurada automaticamente. |
| Agenda y derivacion a asesor humano | ⚠️ PARCIAL | Prompt propone llamada; panel detecta señales. No cambia automaticamente a `handover`. |
| Seguimiento post-agendamiento video/recordatorio | ❌ NO CUMPLE | Solo aparece como texto sugerido en `templates.html`; no hay flujo ni scheduler. |
| Ley 73 | ⚠️ PARCIAL | Seed/demo y heuristicas mencionan Ley 73; el prompt principal no tiene reglas especificas robustas de Ley 73. |

**Resultado flujo cliente:** 4 / 7 = **57.1%**

---

## 9. Metodologia Scrum

| Evidencia Scrum | Estado | Evidencia / razon |
|---|---|---|
| Sprint planning | ⚠️ PARCIAL | `Plan de accion.md` tiene plan por dias y asignacion de trabajo. |
| Daily standup | ❌ NO CUMPLE | No hay actas, notas o checklist diario. |
| Sprint review | ❌ NO CUMPLE | No hay documento de review/demo formal. |
| Sprint retrospective | ❌ NO CUMPLE | No hay retrospectiva. |
| Backlog visible | ⚠️ PARCIAL | `Plan de accion.md`, `Recomendaciones.md` y `AUDITORIA.md` funcionan como backlog parcial, pero no hay backlog priorizado con estado por item. |

**Resultado Scrum:** 1 / 5 = **20%**

---

## 10. Inventario archivo por archivo

| Archivo / carpeta | Estado | Observacion |
|---|---|---|
| `package.json` | ✅ | ESM, Node >=20, scripts dev/migrate/seed, dependencias necesarias. |
| `package-lock.json` | ✅ | Lockfile presente. |
| `vercel.json` | ✅ | Rewrites a `api/index`, `maxDuration: 60`. |
| `.vercelignore` | ✅ | Excluye `.env`, `.tools`, `.vercel`, `node_modules`, `local.db`. |
| `.gitignore` | ✅ | Excluye secretos, DB local, dependencias y herramientas. |
| `.env.example` | ⚠️ | Tiene variables clave; no documenta que `META_IG_PAGE_ID` es opcional/solo Instagram. |
| `api/index.js` | ✅ | Entry serverless correcto, exporta app Express. |
| `src/app.js` | ✅ | Helmet, cookie parser, trust proxy para Vercel, rutas y estaticos. |
| `src/server.js` | ✅ | Servidor local dev. |
| `src/routes/health.js` | ✅ | Health check con `SELECT 1`. |
| `src/routes/webhook.js` | ⚠️ | Webhook principal funciona; faltan validacion minimos, logs invalidos, cola real, +24h/templates. |
| `src/routes/admin.js` | ⚠️ | Admin CRUD basico funciona; no crea templates ni cierra conversaciones; config no altera env runtime. |
| `src/middleware/hmacVerify.js` | ⚠️ | HMAC correcto; devuelve 401 y no loguea intentos invalidos. |
| `src/middleware/rateLimit.js` | ✅ | 120/min webhook, 5/min login. |
| `src/middleware/auth.js` | ✅ | Protege admin por cookie firmada. |
| `src/lib/db.js` | ✅ | Cliente libSQL/Turso, inicializa schema, exige Turso en Vercel. |
| `src/lib/llm.js` | ✅ | Groq primario y Gemini fallback. |
| `src/lib/whatsapp.js` | ⚠️ | Envia texto y templates; templates no conectados al flujo +24h. |
| `src/lib/instagram.js` | ⚠️ | Cliente IG existe; requiere `META_IG_PAGE_ID` y permisos reales. |
| `src/lib/session.js` | ⚠️ | Sesiones con TTL; poco usadas en flujo conversacional. |
| `src/lib/logger.js` | ⚠️ | Logs estructurados; comentario dice redactar secretos, pero no hay sanitizador generico de context. |
| `src/prompts/system.es.txt` | ⚠️ | Buen prompt base; no cubre todos los detalles de ingreso/ticket/Ley 73/post-agenda. |
| `db/schema.sql` | ✅ | 8 tablas requeridas y checks/indices principales. |
| `db/migrate.js` | ✅ | Migra schema idempotente. |
| `db/seed.js` | ⚠️ | Crea demos; puede duplicar conversaciones si se ejecuta muchas veces porque `conversations` no tiene UNIQUE por usuario/status. |
| `public/index.html` | ✅ | Login admin. |
| `public/css/custom.css` | ✅ | Estilos completos del panel. |
| `public/admin/shared.js` | ✅ | Helpers UI, scoring heuristico, PPR quote functions. |
| `public/admin/dashboard.html` | ✅ | Dashboard vendedor con metricas/cola/insights. |
| `public/admin/conversations.html` | ✅ | Lista de conversaciones. |
| `public/admin/conversation.html` | ✅ | Detalle, mensajes, respuesta manual, toggle bot. |
| `public/admin/logs.html` | ⚠️ | Logs visuales; filtros no cubren rate limit/duplicados como chips dedicados. |
| `public/admin/config.html` | ⚠️ | Config visual; no altera variables reales de entorno en runtime. |
| `public/admin/templates.html` | ⚠️ | Sync/lista templates; crear deshabilitado, +24h no automatico. |
| `public/admin/chatbot.html` | ⚠️ | Maqueta/config de chatbot; backend no aplica todas las opciones. |
| `public/admin/funnel.html` | ⚠️ | Analitica visual heuristica; no persiste funnel real. |
| `public/admin/intelligence.html` | ⚠️ | Buyer persona/ML como heuristica frontend; no clustering persistido. |
| `public/admin/sandbox.html` | ✅ | Simulador PPR local al navegador. |
| `public/admin/ppr-quote.html` | ✅ | Cotizacion imprimible desde localStorage. |
| `README.md` | ⚠️ | Setup util, pero afirma algunas capacidades como deploy/Turso; no distingue faltantes de Meta messages/App Review. |
| `Plan de accion.md` | ⚠️ | Plan tecnico/Scrum parcial. |
| `Recomendaciones.md` | ✅ | Riesgos reales de Meta/Instagram. |
| `prompt.md`, `Database Schema.md`, `HMAC validation.md`, `Recommended Repo Structure.md`, `VISUAL_UPGRADE.md` | ✅ | Documentacion de soporte. |
| `cercel.json.md` | ⚠️ | Archivo con nombre typo; no afecta ejecucion. |
| `local.db` | ⚠️ | Artefacto local; ignorado en deploy. |

---

## 11. Porcentaje de cumplimiento total

| Categoria | Puntaje |
|---|---:|
| Requerimientos funcionales | 13.5 / 20 |
| Requerimientos no funcionales | 4.5 / 5 |
| Diagrama de secuencia | 8 / 17 |
| Casos de uso | 6 / 11 |
| Arquitectura en capas | 3 / 4 |
| Pantallas mockup | 4 / 6 |
| Base de datos | 8 / 8 |
| Flujo cliente | 4 / 7 |
| Scrum | 1 / 5 |

**Total auditado:** 52 / 83 = **62.7%**

Lectura ejecutiva: la base tecnica principal esta operativa para demo WhatsApp/admin/Turso/IA, pero varios compromisos documentales describen una plataforma mas avanzada que todavia no existe en backend.

---

## 12. Gaps criticos priorizados

1. **Meta Webhooks `messages` no confirmado en Dashboard**
   - Impacto: sin suscripcion real, Meta no enviara mensajes entrantes aunque el endpoint verifique.
   - Evidencia: es configuracion externa, no existe en repo.

2. **No hay clasificador backend accionable/ambigua/sensible**
   - Impacto: RF-05, RF-06, handoff y guardrails dependen de prompt/heuristicas visuales.
   - Archivos relacionados: falta servicio nuevo en `src/lib` o `src/services`.

3. **No hay flujo automatico de plantillas fuera de ventana 24h**
   - Impacto: RF-10 y pasos 46-49 del diagrama no se cumplen.
   - Evidencia: `sendTemplate` existe en `src/lib/whatsapp.js`, pero no se llama en `src/routes/webhook.js`.

4. **No se registran HMAC invalidos ni duplicados**
   - Impacto: monitoreo y auditoria de seguridad incompletos.
   - Evidencia: `src/middleware/hmacVerify.js` retorna 401 sin logger; duplicados en `src/routes/webhook.js` hacen `return` silencioso.

5. **No hay cola/worker real**
   - Impacto: el diagrama promete `enqueue job` y worker; el codigo usa `waitUntil` con promesa en el mismo handler.
   - Evidencia: no existen archivos `queue`, `worker`, jobs ni tabla de jobs.

6. **Config panel no aplica variables runtime sensibles**
   - Impacto: el admin parece editar credenciales, pero backend usa `process.env`.
   - Evidencia: `public/admin/config.html` guarda en `/api/admin/config`; `src/lib/whatsapp.js`, `src/lib/llm.js`, `src/routes/webhook.js` leen env.

7. **Instagram esta listo en codigo pero no listo en producto**
   - Impacto: RF-01 solo cumple para WhatsApp en produccion actual.
   - Evidencia: `META_IG_PAGE_ID` vacio y `Recomendaciones.md` advierte Advanced Access.

8. **Scrum incompleto**
   - Impacto: requisito metodologico no sustentado.
   - Evidencia: hay plan, pero no daily/review/retro/backlog formal.

9. **Seed no es completamente idempotente para conversaciones**
   - Impacto: repetir `npm run seed` puede ensuciar datos demo.
   - Evidencia: `db/seed.js` usa `INSERT OR IGNORE INTO conversations` sin UNIQUE en `conversations`.

10. **Prompt de negocio incompleto vs compromiso comercial**
    - Impacto: el bot no garantiza ingreso >12k, ticket $3,500, post-agenda ni Ley 73 robusto.
    - Evidencia: `src/prompts/system.es.txt`.
