import { isUrl } from '@recall/shared';
import * as noteRepo from '../repositories/note.repository.js';
import { fetchLinkMetadata } from '../utils/link.js';
import type { LinkMetadata } from '../utils/link.js';
import { notFound } from '../utils/errors.js';
import { emitEvent } from './event.service.js';
import type { Note } from '@recall/shared';

export async function getTimeline(
  userId: string,
  params: { page?: number; limit?: number; tags?: string[] },
): Promise<{ notes: Note[]; total: number }> {
  return noteRepo.findMany({ userId, ...params });
}

export async function getNoteById(userId: string, id: string): Promise<Note> {
  const note = await noteRepo.findById(id, userId);
  if (!note) throw notFound('Note');
  return note;
}

export async function search(
  userId: string,
  query: string,
  page?: number,
  limit?: number,
): Promise<{ notes: Note[]; total: number }> {
  return noteRepo.searchNotes(userId, query, page, limit);
}

export async function createNote(
  userId: string,
  data: { content: string; tags?: string[] },
): Promise<Note> {
  const content = data.content.trim();
  const urlDetected = isUrl(content);

  let linkMeta: LinkMetadata = { title: null, favicon: null, preview: null };
  let type: 'text' | 'link' = 'text';
  let url: string | null = null;

  if (urlDetected) {
    type = 'link';
    url = content;
    linkMeta = await fetchLinkMetadata(content);
  }

  const note = await noteRepo.create(userId, {
    content,
    type,
    url,
    title: linkMeta.title,
    favicon: linkMeta.favicon,
    preview: linkMeta.preview,
    tagNames: data.tags ?? [],
  });

  await emitEvent(userId, 'note_created', { noteId: note.id, content: note.content }, note.id);
  return note;
}

export async function updateNote(
  userId: string,
  id: string,
  data: { content?: string; tags?: string[] },
): Promise<Note> {
  const note = await noteRepo.update(id, userId, {
    content: data.content?.trim(),
    tagNames: data.tags,
  });
  if (!note) throw notFound('Note');

  await emitEvent(userId, 'note_updated', { noteId: note.id, content: note.content }, note.id);
  return note;
}

export async function deleteNote(userId: string, id: string): Promise<void> {
  const note = await noteRepo.findById(id, userId);
  if (!note) throw notFound('Note');

  await noteRepo.remove(id, userId);
  await emitEvent(userId, 'note_deleted', { noteId: id }, id);
}

export async function getTags(userId: string) {
  return noteRepo.findTags(userId);
}
