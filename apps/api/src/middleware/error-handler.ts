import type { FastifyInstance } from 'fastify';
import { handleError } from '../utils/errors.js';
import { logger } from '../config/logger.js';

export function registerErrorHandler(app: FastifyInstance): void {
  app.setErrorHandler((error, request, reply) => {
    logger.error(
      { err: error, method: request.method, url: request.url },
      'Request error',
    );
    handleError(reply, error);
  });
}
