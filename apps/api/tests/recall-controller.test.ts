import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import Fastify, { type FastifyInstance } from 'fastify';
import { registerRoutes } from '../src/routes.js';
import { registerErrorHandler } from '../src/middleware/error-handler.js';
import * as recallService from '../src/services/recall.service.js';
import * as eventService from '../src/services/event.service.js';
import * as metricsService from '../src/services/metrics.service.js';

vi.mock('../src/config/database.js', () => ({
  prisma: {},
  connectDatabase: vi.fn(),
  disconnectDatabase: vi.fn(),
}));

let app: FastifyInstance;

beforeAll(async () => {
  app = Fastify();
  registerErrorHandler(app);
  registerRoutes(app);
  await app.ready();
});

afterAll(async () => {
  await app.close();
});

describe('GET /api/recall/daily', () => {
  it('returns daily recall notes', async () => {
    vi.spyOn(recallService, 'getDailyRecall').mockResolvedValue([]);

    const res = await app.inject({ method: 'GET', url: '/api/recall/daily?count=3' });
    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.payload);
    expect(body.data).toEqual([]);
  });
});

describe('GET /api/recall/graph', () => {
  it('returns memory graph data', async () => {
    vi.spyOn(recallService, 'getMemoryGraph').mockResolvedValue({
      nodes: [],
      edges: [],
    });

    const res = await app.inject({ method: 'GET', url: '/api/recall/graph' });
    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.payload);
    expect(body.data.nodes).toEqual([]);
    expect(body.data.edges).toEqual([]);
  });
});

describe('GET /api/events', () => {
  it('returns event log', async () => {
    vi.spyOn(eventService, 'getEvents').mockResolvedValue({
      events: [],
      total: 0,
    });

    const res = await app.inject({ method: 'GET', url: '/api/events' });
    expect(res.statusCode).toBe(200);
  });
});

describe('GET /api/metrics', () => {
  it('returns system metrics', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/metrics' });
    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.payload);
    expect(body.data.uptime).toBeGreaterThan(0);
  });
});
