import Fastify from 'fastify';
import cors from '@fastify/cors';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { registerRoutes } from './routes.js';
import { registerErrorHandler } from './middleware/error-handler.js';
import { registerObservability } from './middleware/observability.js';

async function main() {
  const app = Fastify({
    logger: false,
  });

  await app.register(cors, { origin: true });

  registerErrorHandler(app);
  registerObservability(app);
  registerRoutes(app);

  await connectDatabase();

  try {
    await app.listen({ port: env.PORT, host: env.HOST });
    logger.info({ port: env.PORT }, 'Server started');
  } catch (err) {
    logger.error({ err }, 'Failed to start server');
    await disconnectDatabase();
    process.exit(1);
  }

  const signals = ['SIGINT', 'SIGTERM'];
  for (const signal of signals) {
    process.on(signal, async () => {
      logger.info(`Received ${signal}, shutting down`);
      await app.close();
      await disconnectDatabase();
      process.exit(0);
    });
  }
}

main();
