// src/middleware/hmacVerify.js
import crypto from 'node:crypto';

// IMPORTANT: capture rawBody inside express.json({ verify }) — otherwise
// the JSON parser consumes the stream before you can hash it.
export function captureRawBody(req, _res, buf) {
  req.rawBody = buf;  // Buffer
}

export function hmacVerify(req, res, next) {
  const sig = req.get('x-hub-signature-256');
  if (!sig || !sig.startsWith('sha256=')) return res.sendStatus(401);

  const expected = 'sha256=' + crypto
    .createHmac('sha256', process.env.META_APP_SECRET)
    .update(req.rawBody)
    .digest('hex');

  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.sendStatus(401);
  }
  next();
}




// src/routes/webhook.js (excerpt)
router.post('/webhook',
  express.json({ verify: captureRawBody }),
  hmacVerify,
  async (req, res) => {
    res.sendStatus(200);                      // ACK fast — never block on LLM
    try { await processEvent(req.body); }     // async work after ACK
    catch (e) { logError('webhook', e); }
  }
);