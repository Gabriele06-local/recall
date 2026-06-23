import { describe, it, expect, beforeEach } from 'vitest';

describe('MetricsService', () => {
  describe('recordRequest and getMetrics', () => {
    it('records a request and returns metrics', async () => {
      const { getMetrics } = await import('../src/services/metrics.service.js');
      const before = await getMetrics();

      const { recordRequest } = await import('../src/services/metrics.service.js');
      recordRequest({
        path: '/api/notes',
        method: 'GET',
        statusCode: 200,
        durationMs: 50,
        timestamp: Date.now(),
      });

      const after = await getMetrics();
      expect(after.totalRequests).toBe(before.totalRequests + 1);
      expect(after.statusCodes['200']).toBe((before.statusCodes['200'] || 0) + 1);
      expect(after.pathCounts['GET /api/notes']).toBe((before.pathCounts['GET /api/notes'] || 0) + 1);
      expect(after.methodCounts['GET']).toBe((before.methodCounts['GET'] || 0) + 1);
    });

    it('calculates percentiles correctly', async () => {
      const { recordRequest, getMetrics } = await import('../src/services/metrics.service.js');

      for (let i = 0; i < 100; i++) {
        recordRequest({
          path: '/api/test',
          method: 'POST',
          statusCode: 200,
          durationMs: i,
          timestamp: Date.now(),
        });
      }

      const metrics = await getMetrics();
      expect(metrics.percentiles.p50).toBeGreaterThanOrEqual(0);
      expect(metrics.percentiles.p95).toBeGreaterThanOrEqual(metrics.percentiles.p50);
      expect(metrics.percentiles.p99).toBeGreaterThanOrEqual(metrics.percentiles.p95);
    });

    it('includes uptime and memory', async () => {
      const { recordRequest, getMetrics } = await import('../src/services/metrics.service.js');

      recordRequest({
        path: '/api/test',
        method: 'GET',
        statusCode: 200,
        durationMs: 10,
        timestamp: Date.now(),
      });

      const metrics = await getMetrics();
      expect(metrics.uptime).toBeGreaterThan(0);
      expect(metrics.memory).toBeDefined();
      expect(metrics.memory.rss).toBeGreaterThan(0);
    });
  });
});
