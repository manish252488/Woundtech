import type { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger.js';

export function requestLoggerMiddleware(req: Request, res: Response, next: NextFunction): void {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info('request', {
      level: 'http',
      method: req.method,
      path: req.path,
      status: res.statusCode,
      duration,
      correlationId: req.correlationId,
    });
  });
  next();
}
