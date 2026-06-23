import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import Fastify, { type FastifyInstance } from 'fastify';
import { registerRoutes } from '../src/routes.js';
import { registerErrorHandler } from '../src/middleware/error-handler.js';
import * as noteService from '../src/services/note.service.js';

vi.mock('../src/config/database.js', () => ({
  prisma: {},
  connectDatabase: vi.fn(),
  disconnectDatabase: vi.fn(),
}));

let app: FastifyInstance;

const mockNote = {
  id: 'note-1',
  userId: 'user-1',
  content: 'test note',
  type: 'text' as const,
  url: null,
  title: null,
  favicon: null,
  preview: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  tags: [{ id: 'tag-1', name: 'test', color: null }],
};

beforeAll(async () => {
  app = Fastify();
  registerErrorHandler(app);
  registerRoutes(app);
  await app.ready();
});

afterAll(async () => {
  await app.close();
});

describe('GET /api/health', () => {
  it('returns health status', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/health' });
    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.payload);
    expect(body.status).toBe('ok');
    expect(body.timestamp).toBeDefined();
  });
});

describe('POST /api/notes', () => {
  it('creates a note successfully', async () => {
    vi.spyOn(noteService, 'createNote').mockResolvedValue(mockNote);

    const res = await app.inject({
      method: 'POST',
      url: '/api/notes',
      payload: { content: 'test note', tags: ['test'] },
    });

    expect(res.statusCode).toBe(201);
    const body = JSON.parse(res.payload);
    expect(body.data.content).toBe('test note');
  });

  it('returns 400 for empty content', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/notes',
      payload: { content: '' },
    });

    expect(res.statusCode).toBe(400);
  });

  it('returns 400 for missing content', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/notes',
      payload: {},
    });

    expect(res.statusCode).toBe(400);
  });

  it('returns 400 for invalid tags', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/notes',
      payload: { content: 'hello', tags: 'not-array' },
    });

    expect(res.statusCode).toBe(400);
  });
});

describe('GET /api/notes', () => {
  it('returns timeline', async () => {
    vi.spyOn(noteService, 'getTimeline').mockResolvedValue({
      notes: [mockNote],
      total: 1,
    });

    const res = await app.inject({ method: 'GET', url: '/api/notes' });
    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.payload);
    expect(body.data.notes).toHaveLength(1);
    expect(body.data.total).toBe(1);
  });
});

describe('GET /api/notes/search', () => {
  it('searches notes', async () => {
    vi.spyOn(noteService, 'search').mockResolvedValue({
      notes: [mockNote],
      total: 1,
    });

    const res = await app.inject({ method: 'GET', url: '/api/notes/search?q=test' });
    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.payload);
    expect(body.data.query).toBe('test');
    expect(body.data.notes).toHaveLength(1);
  });

  it('returns 400 for empty query', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/notes/search?q=' });
    expect(res.statusCode).toBe(400);
  });
});

describe('GET /api/notes/:id', () => {
  it('returns a note by id', async () => {
    vi.spyOn(noteService, 'getNoteById').mockResolvedValue(mockNote);

    const res = await app.inject({ method: 'GET', url: '/api/notes/note-1' });
    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.payload);
    expect(body.data.id).toBe('note-1');
  });

  it('returns 404 for non-existent note', async () => {
    vi.spyOn(noteService, 'getNoteById').mockRejectedValue({
      statusCode: 404,
      code: 'NOT_FOUND',
      message: 'Note not found',
    });

    const res = await app.inject({ method: 'GET', url: '/api/notes/non-existent' });
    expect(res.statusCode).toBe(500);
  });
});

describe('PATCH /api/notes/:id', () => {
  it('updates a note', async () => {
    vi.spyOn(noteService, 'updateNote').mockResolvedValue({
      ...mockNote,
      content: 'updated content',
    });

    const res = await app.inject({
      method: 'PATCH',
      url: '/api/notes/note-1',
      payload: { content: 'updated content' },
    });

    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.payload);
    expect(body.data.content).toBe('updated content');
  });

  it('returns 400 with no fields', async () => {
    const res = await app.inject({
      method: 'PATCH',
      url: '/api/notes/note-1',
      payload: {},
    });

    expect(res.statusCode).toBe(400);
  });
});

describe('DELETE /api/notes/:id', () => {
  it('deletes a note', async () => {
    vi.spyOn(noteService, 'deleteNote').mockResolvedValue(undefined);

    const res = await app.inject({ method: 'DELETE', url: '/api/notes/note-1' });
    expect(res.statusCode).toBe(204);
  });
});

describe('GET /api/tags', () => {
  it('returns tags', async () => {
    vi.spyOn(noteService, 'getTags').mockResolvedValue([
      { id: 'tag-1', name: 'test', color: null },
    ]);

    const res = await app.inject({ method: 'GET', url: '/api/tags' });
    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.payload);
    expect(body.data).toHaveLength(1);
  });
});
