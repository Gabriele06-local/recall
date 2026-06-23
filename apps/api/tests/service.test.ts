import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { Note } from '@recall/shared';

vi.mock('../src/repositories/note.repository.js', () => ({
  findMany: vi.fn(),
  findById: vi.fn(),
  searchNotes: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
  findTags: vi.fn(),
}));

vi.mock('../src/utils/link.js', () => ({
  fetchLinkMetadata: vi.fn(),
}));

vi.mock('../src/services/event.service.js', () => ({
  emitEvent: vi.fn(),
}));

const noteRepo = await import('../src/repositories/note.repository.js');
const { fetchLinkMetadata } = await import('../src/utils/link.js');

const mockNote: Note = {
  id: 'note-1',
  userId: 'user-1',
  content: 'test note',
  type: 'text',
  url: null,
  title: null,
  favicon: null,
  preview: null,
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
  tags: [],
};

describe('NoteService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getTimeline', () => {
    it('returns notes from repository', async () => {
      const { getTimeline } = await import('../src/services/note.service.js');
      vi.mocked(noteRepo.findMany).mockResolvedValue({ notes: [mockNote], total: 1 });

      const result = await getTimeline('user-1', { page: 1, limit: 50 });

      expect(noteRepo.findMany).toHaveBeenCalledWith({ userId: 'user-1', page: 1, limit: 50 });
      expect(result.notes).toHaveLength(1);
      expect(result.total).toBe(1);
    });
  });

  describe('getNoteById', () => {
    it('returns note when found', async () => {
      const { getNoteById } = await import('../src/services/note.service.js');
      vi.mocked(noteRepo.findById).mockResolvedValue(mockNote);

      const result = await getNoteById('user-1', 'note-1');
      expect(result.id).toBe('note-1');
    });

    it('throws when not found', async () => {
      const { getNoteById } = await import('../src/services/note.service.js');
      vi.mocked(noteRepo.findById).mockResolvedValue(null);

      await expect(getNoteById('user-1', 'nonexistent')).rejects.toThrow('Note not found');
    });
  });

  describe('search', () => {
    it('searches notes via repository', async () => {
      const { search } = await import('../src/services/note.service.js');
      vi.mocked(noteRepo.searchNotes).mockResolvedValue({ notes: [mockNote], total: 1 });

      const result = await search('user-1', 'test', 1, 50);
      expect(noteRepo.searchNotes).toHaveBeenCalledWith('user-1', 'test', 1, 50);
      expect(result.notes).toHaveLength(1);
    });
  });

  describe('createNote', () => {
    it('creates a text note', async () => {
      const { createNote } = await import('../src/services/note.service.js');
      vi.mocked(noteRepo.create).mockResolvedValue(mockNote);

      const result = await createNote('user-1', { content: 'test note' });
      expect(result.content).toBe('test note');
    });

    it('creates a link note and fetches metadata', async () => {
      const { createNote } = await import('../src/services/note.service.js');
      vi.mocked(fetchLinkMetadata).mockResolvedValue({
        title: 'Example',
        favicon: 'https://example.com/favicon.ico',
        preview: 'Example site',
      });
      vi.mocked(noteRepo.create).mockResolvedValue({
        ...mockNote,
        type: 'link',
        url: 'https://example.com',
        title: 'Example',
        favicon: 'https://example.com/favicon.ico',
        preview: 'Example site',
      });

      const result = await createNote('user-1', { content: 'https://example.com' });
      expect(result.type).toBe('link');
      expect(fetchLinkMetadata).toHaveBeenCalled();
    });
  });

  describe('updateNote', () => {
    it('updates note when found', async () => {
      const { updateNote } = await import('../src/services/note.service.js');
      vi.mocked(noteRepo.update).mockResolvedValue({ ...mockNote, content: 'updated' });

      const result = await updateNote('user-1', 'note-1', { content: 'updated' });
      expect(result.content).toBe('updated');
    });

    it('throws when not found', async () => {
      const { updateNote } = await import('../src/services/note.service.js');
      vi.mocked(noteRepo.update).mockResolvedValue(null);

      await expect(updateNote('user-1', 'nonexistent', { content: 'updated' })).rejects.toThrow('Note not found');
    });
  });

  describe('deleteNote', () => {
    it('deletes note successfully', async () => {
      const { deleteNote } = await import('../src/services/note.service.js');
      vi.mocked(noteRepo.findById).mockResolvedValue(mockNote);
      vi.mocked(noteRepo.remove).mockResolvedValue(true);

      await expect(deleteNote('user-1', 'note-1')).resolves.toBeUndefined();
    });

    it('throws when note not found', async () => {
      const { deleteNote } = await import('../src/services/note.service.js');
      vi.mocked(noteRepo.findById).mockResolvedValue(null);

      await expect(deleteNote('user-1', 'nonexistent')).rejects.toThrow('Note not found');
    });
  });

  describe('getTags', () => {
    it('returns tags for user', async () => {
      const { getTags } = await import('../src/services/note.service.js');
      vi.mocked(noteRepo.findTags).mockResolvedValue([{ id: 'tag-1', name: 'test', color: null }]);

      const result = await getTags('user-1');
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('test');
    });
  });
});
