import crypto from 'node:crypto';
import { logger } from '../lib/logger.js';

// Captura el body crudo ANTES de que express.json() lo consuma.
// Se usa como el callback `verify` de express.json().
export function captureRawBody(req, _res, buf) {
  req.rawBody = buf;
}

export function hmacVerify(req, res, next) {
  const sig = req.get('x-hub-signature-256');
  if (!sig || !sig.startsWith('sha256=')) {
    void logger.warn('security', 'Webhook rechazado: firma HMAC ausente o invalida', {
      ip: req.ip,
      path: req.originalUrl,
      reason: 'missing_or_malformed_signature',
    });
    return res.sendStatus(401);
  }

  const expected = 'sha256=' + crypto
    .createHmac('sha256', process.env.META_APP_SECRET ?? '')
    .update(req.rawBody ?? Buffer.alloc(0))
    .digest('hex');

  // timingSafeEqual requiere buffers del mismo largo
  const aBuf = Buffer.from(sig);
  const bBuf = Buffer.from(expected);
  if (aBuf.length !== bBuf.length || !crypto.timingSafeEqual(aBuf, bBuf)) {
    void logger.warn('security', 'Webhook rechazado: firma HMAC no coincide', {
      ip: req.ip,
      path: req.originalUrl,
      reason: 'signature_mismatch',
    });
    return res.sendStatus(401);
  }
  next();
}
