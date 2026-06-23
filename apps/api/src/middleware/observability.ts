import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { recordRequest, logRequestMetrics } from '../services/metrics.service.js';

export function registerObservability(app: FastifyInstance): void {
  app.addHook('onResponse', (request: FastifyRequest, reply: FastifyReply, done) => {
    const durationMs = reply.elapsedTime;
    const metrics = {
      path: request.url,
      method: request.method,
      statusCode: reply.statusCode,
      durationMs: Math.round(durationMs * 100) / 100,
      timestamp: Date.now(),
    };
    recordRequest(metrics);
    logRequestMetrics(metrics);
    done();
  });
}
