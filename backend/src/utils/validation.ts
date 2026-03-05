import type { Request, Response, NextFunction } from 'express';
import type { ZodError, ZodSchema } from 'zod';
import { sendError } from './response.js';

function formatZodErrors(error: ZodError): Record<string, string[]> {
  const acc: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const path = issue.path.join('.') || '_';
    if (!acc[path]) acc[path] = [];
    acc[path].push(issue.message);
  }
  return acc;
}

export function validateBody<T>(schema: ZodSchema<T>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (result.success) {
      req.body = result.data;
      next();
      return;
    }
    const correlationId = req.correlationId ?? 'unknown';
    sendError(res, {
      errorCode: 'VALIDATION_ERROR',
      message: 'Request body validation failed',
      details: formatZodErrors(result.error),
      correlationId,
      status: 400,
    });
  };
}

export function validateQuery<T>(schema: ZodSchema<T>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.query);
    if (result.success) {
      req.query = result.data as Request['query'];
      next();
      return;
    }
    const correlationId = req.correlationId ?? 'unknown';
    sendError(res, {
      errorCode: 'VALIDATION_ERROR',
      message: 'Query parameter validation failed',
      details: formatZodErrors(result.error),
      correlationId,
      status: 400,
    });
  };
}
