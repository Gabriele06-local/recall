import type { FastifyRequest, FastifyReply } from 'fastify';
import * as recallService from '../services/recall.service.js';
import * as eventService from '../services/event.service.js';
import { getMetrics } from '../services/metrics.service.js';

const DEFAULT_USER_ID = '00000000-0000-0000-0000-000000000001';

function getUserId(_req: FastifyRequest): string {
  return DEFAULT_USER_ID;
}

export async function getDailyRecall(
  request: FastifyRequest<{ Querystring: { count?: string } }>,
  reply: FastifyReply,
): Promise<void> {
  const count = request.query.count ? parseInt(request.query.count, 10) : 3;
  const notes = await recallService.getDailyRecall(getUserId(request), count);
  reply.send({ data: notes });
}

export async function getMemoryGraph(
  _request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const graph = await recallService.getMemoryGraph(getUserId(_request));
  reply.send({ data: graph });
}

export async function getEventLog(
  request: FastifyRequest<{ Querystring: { limit?: string; offset?: string } }>,
  reply: FastifyReply,
): Promise<void> {
  const limit = request.query.limit ? parseInt(request.query.limit, 10) : 50;
  const offset = request.query.offset ? parseInt(request.query.offset, 10) : 0;
  const result = await eventService.getEvents(getUserId(request), limit, offset);
  reply.send({ data: result });
}

export async function getMetricsEndpoint(
  _request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const metrics = await getMetrics();
  reply.send({ data: metrics });
}
