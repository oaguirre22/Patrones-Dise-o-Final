# Tech & Sells

Chatbot omnicanal (WhatsApp + Instagram) para una empresa mexicana de planes de retiro.
Bot con IA, panel de administración y despliegue en Vercel + Turso.

## Stack
- **Runtime**: Node 20, ESM
- **Backend**: Express 4, desplegado como Vercel Function
- **BD**: Turso (libSQL) — SQLite compatible, serverless
- **LLM**: Groq `llama-3.3-70b-versatile` (primario) → Gemini 2.5 Flash (fallback)
- **Frontend**: HTML + Pico CSS v2 classless, sin framework ni build step

## Setup en 10 minutos

### 1. Clonar e instalar
```bash
git clone <repo>
cd tech-and-sells
npm install
```

### 2. Variables de entorno
```bash
cp .env.example .env
```
Edita `.env` con tus credenciales:

| Variable | Dónde obtenerla |
|---|---|
| `META_VERIFY_TOKEN` | Inventado por ti; lo pegas en Meta Dashboard |
| `META_APP_SECRET` | Meta → App Settings → Basic → App Secret |
| `META_ACCESS_TOKEN` | Meta → WhatsApp → API Setup → Temporary token |
| `META_PHONE_NUMBER_ID` | Meta → WhatsApp → API Setup |
| `META_WABA_ID` | Meta → WhatsApp → API Setup |
| `GROQ_API_KEY` | console.groq.com |
| `GEMINI_API_KEY` | aistudio.google.com |
| `TURSO_DATABASE_URL` | `turso db show <db-name> --url` |
| `TURSO_AUTH_TOKEN` | `turso db tokens create <db-name>` |
| `ADMIN_PASSWORD` | Inventado por ti |
| `COOKIE_SECRET` | String aleatorio largo |

### 3. Migrar base de datos
```bash
npm run migrate   # Crea todas las tablas (idempotente)
npm run seed      # Datos de demo (opcional)
```

### 4. Servidor de desarrollo
```bash
npm run dev
# → http://localhost:3000/api/health  debe retornar {"ok":true,"db":"ok"}
```

### 5. Tunel para Meta
```bash
ngrok http 3000
```
Copia la URL `https://<id>.ngrok-free.app` y configura en Meta:
- **Callback URL**: `https://<id>.ngrok-free.app/api/webhook`
- **Verify Token**: el valor de `META_VERIFY_TOKEN` en tu `.env`
- **Campos**: suscribir a `messages`

### 6. Panel de administración
Abre `http://localhost:3000` → inicia sesión con `ADMIN_PASSWORD`.

## Despliegue en Vercel

```bash
vercel --prod
```

Agrega todas las variables de `.env` en **Vercel → Project Settings → Environment Variables**.

## Acceptance checks

```bash
# A. Health
curl localhost:3000/api/health
# → {"ok":true,"db":"ok"}

# B. Webhook handshake
curl "localhost:3000/api/webhook?hub.mode=subscribe&hub.verify_token=<TU_TOKEN>&hub.challenge=test"
# → test

# C. Body tampereado → 401
curl -X POST localhost:3000/api/webhook \
  -H "X-Hub-Signature-256: sha256=invalido" \
  -H "Content-Type: application/json" \
  -d '{}' -o /dev/null -w "%{http_code}"
# → 401

# D. Migración idempotente
npm run migrate && npm run migrate
# → Migración completada OK (dos veces, sin error)
```

## Estructura del proyecto

```
api/index.js          ← Vercel Function entry
src/
  app.js              ← Express factory
  server.js           ← Local dev
  routes/
    webhook.js        ← GET handshake + POST event handler
    admin.js          ← /api/admin/* REST endpoints
    health.js
  middleware/
    hmacVerify.js     ← HMAC-SHA256 con raw body
    rateLimit.js
    auth.js           ← Cookie auth
  lib/
    db.js             ← libSQL client
    llm.js            ← Groq + Gemini fallback
    whatsapp.js       ← Graph API helpers
    instagram.js
    session.js
    logger.js
  prompts/
    system.es.txt     ← Persona Sofía
db/
  schema.sql
  migrate.js
  seed.js
public/
  index.html          ← Login
  admin/
    conversations.html
    conversation.html
    logs.html
    config.html
    templates.html
    shared.js
  css/custom.css
```

## Notas importantes
- El webhook responde HTTP 200 inmediatamente; el procesamiento LLM es **asíncrono**.
- HMAC usa el **raw body** (Buffer), capturado antes de `express.json()`.
- Cada `wamid` es idempotente: si Meta reintenta, no se genera respuesta duplicada.
- Todas las respuestas al usuario son en **español mexicano**.
- En Vercel, usar `TURSO_DATABASE_URL` (libSQL remoto) — **nunca** `better-sqlite3`.
