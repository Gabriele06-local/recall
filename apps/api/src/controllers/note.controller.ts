import type { FastifyRequest, FastifyReply } from 'fastify';
import { validateCreateNote, validateUpdateNote } from '@recall/shared';
import * as noteService from '../services/note.service.js';
import { badRequest } from '../utils/errors.js';

const DEFAULT_USER_ID = '00000000-0000-0000-0000-000000000001';

function getUserId(_req: FastifyRequest): string {
  return DEFAULT_USER_ID;
}

export async function createNote(
  request: FastifyRequest<{ Body: { content: string; tags?: string[] } }>,
  reply: FastifyReply,
): Promise<void> {
  const validation = validateCreateNote(request.body);
  if (!validation.valid) {
    throw badRequest('Validation failed', validation.errors);
  }

  const note = await noteService.createNote(getUserId(request), request.body);
  reply.status(201).send({ data: note });
}

export async function getTimeline(
  request: FastifyRequest<{
    Querystring: { page?: string; limit?: string; tags?: string };
  }>,
  reply: FastifyReply,
): Promise<void> {
  const page = request.query.page ? parseInt(request.query.page, 10) : 1;
  const limit = request.query.limit ? parseInt(request.query.limit, 10) : 50;
  const tags = request.query.tags ? request.query.tags.split(',') : undefined;

  const result = await noteService.getTimeline(getUserId(request), { page, limit, tags });
  reply.send({ data: result });
}

export async function getNote(
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply,
): Promise<void> {
  const note = await noteService.getNoteById(getUserId(request), request.params.id);
  reply.send({ data: note });
}

export async function searchNotes(
  request: FastifyRequest<{
    Querystring: { q: string; page?: string; limit?: string };
  }>,
  reply: FastifyReply,
): Promise<void> {
  const q = request.query.q;
  if (!q || q.trim().length === 0) {
    throw badRequest('Search query is required');
  }

  const page = request.query.page ? parseInt(request.query.page, 10) : 1;
  const limit = request.query.limit ? parseInt(request.query.limit, 10) : 50;

  const result = await noteService.search(getUserId(request), q, page, limit);
  reply.send({
    data: {
      notes: result.notes,
      total: result.total,
      query: q,
    },
  });
}

export async function updateNote(
  request: FastifyRequest<{
    Params: { id: string };
    Body: { content?: string; tags?: string[] };
  }>,
  reply: FastifyReply,
): Promise<void> {
  const validation = validateUpdateNote(request.body);
  if (!validation.valid) {
    throw badRequest('Validation failed', validation.errors);
  }

  const note = await noteService.updateNote(getUserId(request), request.params.id, request.body);
  reply.send({ data: note });
}

export async function deleteNote(
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply,
): Promise<void> {
  await noteService.deleteNote(getUserId(request), request.params.id);
  reply.status(204).send();
}

export async function getTags(
  _request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const tags = await noteService.getTags(DEFAULT_USER_ID);
  reply.send({ data: tags });
}
