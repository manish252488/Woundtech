import type { Request, Response } from 'express';
import { Router } from 'express';
import { prisma } from '@patient-tracker/db';
import { sendSuccess, sendError } from '../utils/response.js';

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  sendSuccess(
    res,
    { status: 'ok', timestamp: new Date().toISOString() },
    {
      message: 'OK',
      correlationId: _req.correlationId ?? 'unknown',
    }
  );
});

router.get('/live', async (req: Request, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    sendSuccess(
      res,
      { status: 'ok' },
      {
        message: 'Live',
        correlationId: req.correlationId ?? 'unknown',
      }
    );
  } catch {
    sendError(res, {
      errorCode: 'SERVICE_UNAVAILABLE',
      message: 'Database unavailable',
      correlationId: req.correlationId ?? 'unknown',
      status: 503,
    });
  }
});

export const healthRoutes = router;
