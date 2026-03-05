import winston from 'winston';
import { env } from '../configs/env.js';

const { combine, timestamp, json, errors, printf } = winston.format;

const devFormat = printf(({ level, message, timestamp: ts, correlationId, ...meta }) => {
  const metaStr = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
  const cid = correlationId ? ` [${correlationId}]` : '';
  return `${ts} ${level}: ${message}${cid}${metaStr}`;
});

export const logger = winston.createLogger({
  level: env.LOG_LEVEL,
  format: combine(
    errors({ stack: true }),
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }),
    env.NODE_ENV === 'production' ? json() : devFormat
  ),
  defaultMeta: { service: 'patient-tracker-backend' },
  transports: [
    new winston.transports.Console(),
    ...(env.NODE_ENV === 'production' && env.LOG_DIR
      ? [new winston.transports.File({ filename: `${env.LOG_DIR}/error.log`, level: 'error' })]
      : []),
  ],
});
