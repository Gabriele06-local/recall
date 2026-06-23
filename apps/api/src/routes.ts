import type { FastifyInstance } from 'fastify';
import * as noteController from './controllers/note.controller.js';
import * as recallController from './controllers/recall.controller.js';

export function registerRoutes(app: FastifyInstance): void {
  app.get('/api/health', async () => ({ status: 'ok', timestamp: new Date().toISOString() }));

  app.post('/api/notes', noteController.createNote);
  app.get('/api/notes', noteController.getTimeline);
  app.get('/api/notes/search', noteController.searchNotes);
  app.get('/api/notes/:id', noteController.getNote);
  app.patch('/api/notes/:id', noteController.updateNote);
  app.delete('/api/notes/:id', noteController.deleteNote);

  app.get('/api/tags', noteController.getTags);

  app.get('/api/recall/daily', recallController.getDailyRecall);
  app.get('/api/recall/graph', recallController.getMemoryGraph);

  app.get('/api/events', recallController.getEventLog);

  app.get('/api/metrics', recallController.getMetricsEndpoint);
}
