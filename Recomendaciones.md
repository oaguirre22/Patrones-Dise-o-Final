# Recomendaciones finales

## Produccion

- Usar Turso en Vercel mediante `TURSO_DATABASE_URL` y `TURSO_AUTH_TOKEN`.
- Mantener `local.db` solo para desarrollo local.
- No subir `.env`, `.vercel`, `.tools`, `node_modules` ni bases locales.
- Renovar el token temporal de Meta si deja de responder el envio de mensajes.
- Para un entorno real, cambiar el token temporal por un token permanente o de sistema.

## Meta

- Configurar el callback:

```text
https://final-patrones.vercel.app/api/webhook
```

- Usar el verify token:

```text
techsells2026
```

- Para recibir mensajes reales, activar la suscripcion al campo `messages` en Webhooks.
- Con numero de prueba, agregar el numero personal como destinatario/tester.
- Instagram requiere configuracion y permisos adicionales; para demo se puede presentar WhatsApp como canal principal.

## IA

- Mantener Groq como proveedor primario.
- Mantener Gemini como respaldo.
- No enviar datos personales reales durante pruebas si no es necesario.
- Revisar cuotas de proveedores antes de una demostracion con mucho trafico.

## Base de datos

- Ejecutar:

```bash
npm run migrate
```

- Ejecutar `npm run seed` solo cuando se necesiten datos demo.
- Si se repite el seed muchas veces, revisar que no se dupliquen conversaciones de prueba.

## Seguridad

- No compartir `.env`.
- No imprimir tokens en consola ni en logs.
- Mantener HMAC activo para eventos de Meta.
- Mantener cookies firmadas y `httpOnly` en admin.

## Demo sugerida

1. Abrir `https://final-patrones.vercel.app`.
2. Iniciar sesion en admin.
3. Mostrar dashboard y conversaciones seed.
4. Abrir detalle de conversacion.
5. Mostrar logs.
6. Mostrar sincronizacion de plantillas.
7. Mostrar `/api/health`.
8. Si Meta esta configurado, mandar "hola" desde WhatsApp al numero de prueba.
