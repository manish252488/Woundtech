import type { Request, Response } from 'express';
import { Router } from 'express';
import { sendSuccess } from '../../../utils/response.js';

const v2Router = Router();

// v2 placeholder – future ready
v2Router.get('/', (req: Request, res: Response) => {
  sendSuccess(
    res,
    { version: '2.0.0', status: 'scaffold' },
    {
      message: 'API v2 (placeholder)',
      correlationId: req.correlationId ?? 'unknown',
    }
  );
});

export { v2Router };
