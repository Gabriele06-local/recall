import { logger } from '../config/logger.js';

interface RequestMetrics {
  path: string;
  method: string;
  statusCode: number;
  durationMs: number;
  timestamp: number;
}

const requestLog: RequestMetrics[] = [];
const MAX_LOG_SIZE = 10000;

export function recordRequest(metrics: RequestMetrics): void {
  requestLog.push(metrics);
  if (requestLog.length > MAX_LOG_SIZE) {
    requestLog.splice(0, requestLog.length - MAX_LOG_SIZE);
  }
}

export async function getMetrics() {
  const total = requestLog.length;
  const recent = requestLog.slice(-1000);

  const durations = recent.map((r) => r.durationMs);
  const avgDuration = durations.length > 0
    ? durations.reduce((a, b) => a + b, 0) / durations.length
    : 0;

  const statusCodes: Record<string, number> = {};
  const pathCounts: Record<string, number> = {};
  const methodCounts: Record<string, number> = {};

  for (const r of recent) {
    const sc = String(r.statusCode);
    statusCodes[sc] = (statusCodes[sc] || 0) + 1;

    const pathKey = `${r.method} ${r.path.split('?')[0]}`;
    pathCounts[pathKey] = (pathCounts[pathKey] || 0) + 1;

    methodCounts[r.method] = (methodCounts[r.method] || 0) + 1;
  }

  const sortedDurations = [...durations].sort((a, b) => a - b);
  const p50 = sortedDurations[Math.floor(sortedDurations.length * 0.5)] || 0;
  const p95 = sortedDurations[Math.floor(sortedDurations.length * 0.95)] || 0;
  const p99 = sortedDurations[Math.floor(sortedDurations.length * 0.99)] || 0;

  return {
    totalRequests: total,
    recentRequests: recent.length,
    averageDurationMs: Math.round(avgDuration * 100) / 100,
    percentiles: { p50: Math.round(p50), p95: Math.round(p95), p99: Math.round(p99) },
    statusCodes,
    pathCounts,
    methodCounts,
    uptime: process.uptime(),
    memory: process.memoryUsage(),
  };
}

export function logRequestMetrics(metrics: RequestMetrics): void {
  logger.info(
    {
      method: metrics.method,
      path: metrics.path,
      statusCode: metrics.statusCode,
      durationMs: metrics.durationMs,
    },
    'request completed',
  );
}
