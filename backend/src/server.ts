import 'dotenv/config';
import { env } from './configs/env.js';
import { app } from './app.js';
import { logger } from './utils/logger.js';
import { prisma } from '@patient-tracker/db';

const server = app.listen(env.PORT, () => {
  logger.info(`Server listening on port ${env.PORT}`, { env: env.NODE_ENV });
});

function gracefulShutdown(signal: string): void {
  logger.info(`${signal} received, closing server`);
  server.close(() => {
    logger.info('HTTP server closed');
    prisma
      .$disconnect()
      .then(() => {
        logger.info('Database disconnected');
        process.exit(0);
      })
      .catch((err) => {
        logger.error('Error disconnecting database', { error: err });
        process.exit(1);
      });
  });

  const forceExit = setTimeout(() => {
    logger.warn('Forcing exit after timeout');
    process.exit(1);
  }, 10000);
  forceExit.unref();
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
