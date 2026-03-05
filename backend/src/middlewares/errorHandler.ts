import type { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger.js';
import { sendError } from '../utils/response.js';
import { env } from '../configs/env.js';

export function errorHandlerMiddleware(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  const correlationId = req.correlationId ?? 'unknown';
  logger.error('Unhandled error', {
    error: err.message,
    stack: err.stack,
    correlationId,
    path: req.path,
    method: req.method,
  });

  const status =
    'statusCode' in err && typeof (err as { statusCode?: number }).statusCode === 'number'
      ? (err as { statusCode: number }).statusCode
      : 500;

  sendError(res, {
    errorCode: status === 500 ? 'INTERNAL_ERROR' : 'ERROR',
    message:
      env.NODE_ENV === 'production' && status === 500 ? 'Internal server error' : err.message,
    ...(env.NODE_ENV !== 'production' && { details: err.stack }),
    correlationId,
    status,
  });
}
