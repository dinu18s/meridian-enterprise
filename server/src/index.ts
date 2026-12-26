import { createApp } from './app';
import { env } from './config/env';
import { prisma } from './config/prisma';
import { startEmbeddedPg, stopEmbeddedPg } from './db/embeddedPg';
import { logger } from './utils/logger';

async function bootstrap() {
  try {
    if (env.useEmbeddedPg) {
      await startEmbeddedPg();
    }

    await prisma.$connect();
    logger.info('Connected to PostgreSQL via Prisma ORM.');

    const app = createApp();
    const server = app.listen(env.port, () => {
      logger.info(`Meridian API server running on http://localhost:${env.port}`);
    });

    const shutdown = async () => {
      logger.info('Shutting down Meridian server gracefully...');
      server.close(async () => {
        await prisma.$disconnect();
        await stopEmbeddedPg();
        process.exit(0);
      });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (error) {
    logger.error('Failed to start Meridian server', error);
    process.exit(1);
  }
}

bootstrap();
