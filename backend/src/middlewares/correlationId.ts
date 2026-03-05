import type { Request, Response, NextFunction } from 'express';
import { randomUUID } from 'crypto';

const HEADER = 'x-correlation-id';

export function correlationIdMiddleware(req: Request, _res: Response, next: NextFunction): void {
  const id = (req.headers[HEADER] as string) ?? randomUUID();
  req.correlationId = id;
  next();
}
