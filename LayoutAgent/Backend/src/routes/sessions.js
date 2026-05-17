import { Router } from 'express';
import { db } from '../services/db.js';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const sessions = await db.session.findMany({
      orderBy: { updatedAt: 'desc' },
      include: {
        _count: { select: { messages: true, snapshots: true } },
      },
    });
    res.json(sessions);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const session = await db.session.findUnique({
      where: { id: req.params.id },
      include: {
        messages: { orderBy: { createdAt: 'asc' } },
        snapshots: { orderBy: { version: 'asc' } },
      },
    });
    if (!session) return res.status(404).json({ error: 'Session not found' });
    res.json(session);
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { name } = req.body;
    const session = await db.session.create({
      data: { name: name || 'Untitled Session' },
    });
    res.status(201).json(session);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await db.session.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

export default router;
