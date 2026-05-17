import { Router } from 'express';
import { db } from '../services/db.js';
import { callLayoutAgent } from '../services/llmService.js';
import { validateLayout, sanitizeLayout } from '../utils/layoutValidator.js';

const router = Router();

router.post('/', async (req, res, next) => {
  try {
    const { message, layout, sessionId, history = [] } = req.body;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'message is required and must be a string' });
    }
    if (!layout) {
      return res.status(400).json({ error: 'layout is required' });
    }

    validateLayout(layout);

    let session = null;
    if (sessionId) {
      session = await db.session.findUnique({ where: { id: sessionId } });
    }
    if (!session) {
      session = await db.session.create({
        data: { name: message.slice(0, 60) || 'Untitled Session' },
      });
    }

    await db.message.create({
      data: { sessionId: session.id, role: 'user', content: message },
    });

    const recentMessages = await db.message.findMany({
      where: { sessionId: session.id },
      orderBy: { createdAt: 'asc' },
      take: 16,
    });
    const historyForLLM = recentMessages.slice(-8).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    const result = await callLayoutAgent(layout, historyForLLM, message);

    validateLayout(result.updatedLayout);
    const cleanLayout = sanitizeLayout(result.updatedLayout);

    const latestSnapshot = await db.layoutSnapshot.findFirst({
      where: { sessionId: session.id },
      orderBy: { version: 'desc' },
    });
    const nextVersion = (latestSnapshot?.version ?? 0) + 1;

    const snapshot = await db.layoutSnapshot.create({
      data: {
        sessionId: session.id,
        layoutJson: JSON.stringify(cleanLayout),
        description: result.explanation,
        version: nextVersion,
      },
    });

    await db.message.create({
      data: {
        sessionId: session.id,
        role: 'assistant',
        content: result.explanation,
        snapshotId: snapshot.id,
      },
    });

    await db.session.update({
      where: { id: session.id },
      data: { updatedAt: new Date() },
    });

    res.json({
      sessionId: session.id,
      explanation: result.explanation,
      updatedLayout: cleanLayout,
      changedNodeIds: result.changedNodeIds || [],
      operationType: result.operationType || 'unknown',
      snapshotId: snapshot.id,
      version: nextVersion,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
