import type { Response } from 'express';

export interface SuccessPayload<T> {
  success: true;
  message: string;
  data: T;
  meta?: object;
  correlationId: string;
}

export interface ErrorPayload {
  success: false;
  errorCode: string;
  message: string;
  details?: unknown;
  correlationId: string;
}

export function sendSuccess<T>(
  res: Response,
  data: T,
  options: { message?: string; meta?: object; correlationId: string; status?: number }
): void {
  const payload: SuccessPayload<T> = {
    success: true,
    message: options.message ?? 'OK',
    data,
    ...(options.meta && { meta: options.meta }),
    correlationId: options.correlationId,
  };
  res.status(options.status ?? 200).json(payload);
}

export function sendError(
  res: Response,
  options: {
    errorCode: string;
    message: string;
    details?: unknown;
    correlationId: string;
    status?: number;
  }
): void {
  const payload: ErrorPayload = {
    success: false,
    errorCode: options.errorCode,
    message: options.message,
    ...(options.details !== undefined && { details: options.details }),
    correlationId: options.correlationId,
  };
  res.status(options.status ?? 500).json(payload);
}
