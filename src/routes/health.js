import { Router } from 'express';
import { getDb } from '../lib/db.js';

const router = Router();

router.get('/health', async (_req, res) => {
  try {
    const db = getDb();
    await db.execute({ sql: 'SELECT 1', args: [] });
    res.json({ ok: true, db: 'ok' });
  } catch (err) {
    res.status(500).json({ ok: false, db: err.message });
  }
});

export default router;
