# Plan de accion - Tech & Sells

## Estado actual

La aplicacion ya esta desplegada en Vercel, conectada a Turso y con panel administrativo funcional.

URL de produccion:

```text
https://final-patrones.vercel.app
```

## Componentes principales

- Backend Express en Vercel Functions.
- Webhook Meta en `/api/webhook`.
- Health check en `/api/health`.
- Base de datos Turso/libSQL.
- Panel admin en `/`.
- Conversaciones, detalle, logs, configuracion, templates, dashboard e inteligencia.
- IA con Groq primario y Gemini como respaldo.

## Variables necesarias

```text
META_VERIFY_TOKEN
META_APP_SECRET
META_ACCESS_TOKEN
META_PHONE_NUMBER_ID
META_WABA_ID
META_IG_PAGE_ID
GROQ_API_KEY
GEMINI_API_KEY
TURSO_DATABASE_URL
TURSO_AUTH_TOKEN
ADMIN_PASSWORD
COOKIE_SECRET
NODE_ENV
```

## Checklist de entrega

- [x] Instalar dependencias.
- [x] Configurar `.env`.
- [x] Crear base Turso.
- [x] Ejecutar migraciones.
- [x] Ejecutar seed demo.
- [x] Desplegar en Vercel.
- [x] Configurar variables de entorno en Vercel.
- [x] Verificar `/api/health`.
- [x] Verificar handshake del webhook.
- [x] Verificar login admin.
- [x] Verificar conversaciones seed.
- [x] Verificar Groq.
- [x] Verificar fallback Gemini.
- [ ] Activar suscripcion `messages` en Meta Webhooks si se quiere demo con WhatsApp real.

## Pruebas utiles

```bash
npm run migrate
npm run seed
```

```bash
curl https://final-patrones.vercel.app/api/health
```

Webhook Meta:

```text
Callback URL: https://final-patrones.vercel.app/api/webhook
Verify Token: techsells2026
```

## Riesgos pendientes

- El token temporal de Meta puede expirar.
- La suscripcion `messages` en Meta es necesaria para recibir mensajes reales.
- Instagram requiere permisos y configuracion adicional.
- El flujo de plantillas fuera de ventana 24h esta preparado parcialmente, pero no automatizado.
