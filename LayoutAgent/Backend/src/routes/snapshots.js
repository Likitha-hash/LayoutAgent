import { Router } from 'express';
import { db } from '../services/db.js';

const router = Router();

router.get('/:sessionId', async (req, res, next) => {
  try {
    const snapshots = await db.layoutSnapshot.findMany({
      where: { sessionId: req.params.sessionId },
      orderBy: { version: 'asc' },
    });
    res.json(
      snapshots.map((s) => ({
        id: s.id,
        sessionId: s.sessionId,
        version: s.version,
        description: s.description,
        createdAt: s.createdAt,
        hasLayout: true,
      }))
    );
  } catch (err) {
    next(err);
  }
});

router.get('/:sessionId/:snapshotId', async (req, res, next) => {
  try {
    const snapshot = await db.layoutSnapshot.findFirst({
      where: { id: req.params.snapshotId, sessionId: req.params.sessionId },
    });
    if (!snapshot) return res.status(404).json({ error: 'Snapshot not found' });
    res.json({
      id: snapshot.id,
      sessionId: snapshot.sessionId,
      version: snapshot.version,
      description: snapshot.description,
      createdAt: snapshot.createdAt,
      layout: JSON.parse(snapshot.layoutJson),
    });
  } catch (err) {
    next(err);
  }
});

export default router;
