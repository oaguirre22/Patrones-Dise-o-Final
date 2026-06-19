# Prompt operativo del proyecto Tech & Sells

## Objetivo

Construir y desplegar un chatbot omnicanal para Tech & Sells, enfocado en planes de retiro, PPR y asesoria de pension Ley 73 para prospectos en Mexico.

## Stack

- Runtime: Node.js 20 con ESM.
- Backend: Express desplegado en Vercel Functions.
- Base de datos: Turso/libSQL.
- IA: Groq como proveedor primario y Gemini como respaldo.
- Frontend: HTML, CSS y JavaScript sin framework.
- Integracion Meta: WhatsApp Cloud API y soporte preparado para Instagram.

## Reglas tecnicas

- El webhook debe responder ACK inmediato antes de ejecutar llamadas a IA.
- La validacion HMAC debe usar el raw body de Meta.
- La idempotencia se basa en el identificador del mensaje entrante.
- El historial debe guardarse en base de datos antes y despues de responder.
- Las variables sensibles se configuran por `.env` y en Vercel Environment Variables.
- En produccion debe usarse Turso; no se debe depender de `local.db`.

## Variables requeridas

```env
META_VERIFY_TOKEN=
META_APP_SECRET=
META_ACCESS_TOKEN=
META_PHONE_NUMBER_ID=
META_WABA_ID=
META_IG_PAGE_ID=
GROQ_API_KEY=
GEMINI_API_KEY=
TURSO_DATABASE_URL=
TURSO_AUTH_TOKEN=
ADMIN_PASSWORD=
COOKIE_SECRET=
NODE_ENV=production
```

## Flujo esperado

1. Meta envia evento a `/api/webhook`.
2. El backend valida HMAC.
3. El backend confirma con HTTP 200.
4. Se procesa el mensaje entrante.
5. Se crea o actualiza usuario, conversacion y sesion.
6. Se consulta historial reciente.
7. Se genera respuesta con IA.
8. Se guarda respuesta en base de datos.
9. Se envia la respuesta por WhatsApp o Instagram.
10. Se registra el evento en logs.

## Criterios de aceptacion

- `GET /api/health` responde `{"ok":true,"db":"ok"}`.
- `GET /api/webhook` valida `hub.challenge` con el token correcto.
- `POST /api/webhook` rechaza firmas invalidas.
- El panel admin permite login, ver conversaciones, ver mensajes, responder manualmente, revisar logs, editar configuracion y sincronizar plantillas.
- La app esta desplegada en Vercel y conectada a Turso.
