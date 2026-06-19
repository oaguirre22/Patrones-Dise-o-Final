export function requireAuth(req, res, next) {
  if (req.signedCookies?.ts_session === 'authenticated') return next();
  res.status(401).json({ error: 'No autenticado' });
}
