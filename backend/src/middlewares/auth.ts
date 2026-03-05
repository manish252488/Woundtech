import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { sendError } from '../utils/response.js';
import { env } from '../configs/env.js';

const AUTHORIZATION_HEADER = 'authorization';
const BEARER_PREFIX = 'Bearer ';

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const correlationId = req.correlationId ?? 'unknown';
  const raw = req.headers[AUTHORIZATION_HEADER];
  const token =
    typeof raw === 'string' && raw.startsWith(BEARER_PREFIX)
      ? raw.slice(BEARER_PREFIX.length)
      : null;

  if (!token) {
    sendError(res, {
      errorCode: 'UNAUTHORIZED',
      message: 'Missing or invalid authorization token',
      correlationId,
      status: 401,
    });
    return;
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as { clinicianId: string };
    if (!decoded.clinicianId) {
      sendError(res, {
        errorCode: 'UNAUTHORIZED',
        message: 'Invalid token payload',
        correlationId,
        status: 401,
      });
      return;
    }
    req.clinicianId = decoded.clinicianId;
    next();
  } catch {
    sendError(res, {
      errorCode: 'UNAUTHORIZED',
      message: 'Invalid or expired token',
      correlationId,
      status: 401,
    });
  }
}
