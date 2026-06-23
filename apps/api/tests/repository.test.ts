import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockPrisma = {
  note: {
    findMany: vi.fn(),
    findFirst: vi.fn(),
    count: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    deleteMany: vi.fn(),
  },
  noteTag: {
    findMany: vi.fn(),
    deleteMany: vi.fn(),
    create: vi.fn(),
  },
  tag: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    upsert: vi.fn(),
  },
  $queryRaw: vi.fn(),
  $disconnect: vi.fn(),
};

vi.mock('../src/config/database.js', () => ({
  prisma: mockPrisma,
}));

const repo = await import('../src/repositories/note.repository.js');

const now = new Date('2024-01-01');
const baseNote = {
  id: 'note-1',
  userId: 'user-1',
  user_id: 'user-1',
  content: 'test note',
  type: 'text',
  url: null,
  title: null,
  favicon: null,
  preview: null,
  createdAt: now,
  updatedAt: now,
  created_at: now,
  updated_at: now,
};

const baseTag = { id: 'tag-1', name: 'test', color: null };

describe('NoteRepository', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('findMany', () => {
    it('returns notes with pagination', async () => {
      mockPrisma.note.findMany.mockResolvedValue([
        {
          ...baseNote,
          tags: [{ tag: baseTag }],
        },
      ]);
      mockPrisma.note.count.mockResolvedValue(1);

      const result = await repo.findMany({ userId: 'user-1', page: 1, limit: 50 });

      expect(result.notes).toHaveLength(1);
      expect(result.total).toBe(1);
      expect(result.notes[0].content).toBe('test note');
      expect(result.notes[0].tags[0].name).toBe('test');
    });

    it('filters by tags', async () => {
      mockPrisma.note.findMany.mockResolvedValue([]);
      mockPrisma.note.count.mockResolvedValue(0);

      await repo.findMany({ userId: 'user-1', tags: ['work'] });

      expect(mockPrisma.note.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            tags: expect.objectContaining({
              some: expect.objectContaining({
                tag: { name: { in: ['work'] } },
              }),
            }),
          }),
        }),
      );
    });
  });

  describe('findById', () => {
    it('returns note when found', async () => {
      mockPrisma.note.findFirst.mockResolvedValue({
        ...baseNote,
        tags: [{ tag: baseTag }],
      });

      const result = await repo.findById('note-1', 'user-1');
      expect(result).not.toBeNull();
      expect(result!.id).toBe('note-1');
    });

    it('returns null when not found', async () => {
      mockPrisma.note.findFirst.mockResolvedValue(null);

      const result = await repo.findById('nonexistent', 'user-1');
      expect(result).toBeNull();
    });
  });

  describe('searchNotes', () => {
    it('performs full-text search', async () => {
      mockPrisma.$queryRaw
        .mockResolvedValueOnce([baseNote])
        .mockResolvedValueOnce([{ count: 1n }]);
      mockPrisma.noteTag.findMany.mockResolvedValue([
        { noteId: 'note-1', tag: baseTag },
      ]);

      const result = await repo.searchNotes('user-1', 'test', 1, 50);
      expect(result.notes).toHaveLength(1);
      expect(result.total).toBe(1);
    });

    it('handles empty results', async () => {
      mockPrisma.$queryRaw
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([{ count: 0n }]);

      const result = await repo.searchNotes('user-1', 'nonexistent', 1, 50);
      expect(result.notes).toHaveLength(0);
      expect(result.total).toBe(0);
    });
  });

  describe('create', () => {
    it('creates a note with tags', async () => {
      mockPrisma.tag.upsert.mockResolvedValue(baseTag);
      mockPrisma.note.create.mockResolvedValue({
        ...baseNote,
        content: 'new note',
        tags: [{ tag: baseTag }],
      });

      const result = await repo.create('user-1', {
        content: 'new note',
        type: 'text',
        tagNames: ['test'],
      });

      expect(result.content).toBe('new note');
      expect(mockPrisma.tag.upsert).toHaveBeenCalledWith(
        expect.objectContaining({ where: { name: 'test' } }),
      );
    });

    it('creates a note without tags', async () => {
      mockPrisma.note.create.mockResolvedValue({
        ...baseNote,
        content: 'new note',
        tags: [],
      });

      const result = await repo.create('user-1', {
        content: 'new note',
        type: 'text',
        tagNames: [],
      });

      expect(result.content).toBe('new note');
    });
  });

  describe('update', () => {
    it('updates note content', async () => {
      mockPrisma.note.findFirst.mockResolvedValue(baseNote);
      mockPrisma.noteTag.deleteMany.mockResolvedValue({ count: 0 });
      mockPrisma.note.update.mockResolvedValue({
        ...baseNote,
        content: 'updated',
        tags: [],
      });

      const result = await repo.update('note-1', 'user-1', { content: 'updated' });
      expect(result!.content).toBe('updated');
    });

    it('updates note tags', async () => {
      mockPrisma.note.findFirst.mockResolvedValue(baseNote);
      mockPrisma.tag.upsert.mockResolvedValue(baseTag);
      mockPrisma.note.update.mockResolvedValue({
        ...baseNote,
        tags: [{ tag: baseTag }],
      });

      const result = await repo.update('note-1', 'user-1', { tagNames: ['test'] });
      expect(result!.tags[0].name).toBe('test');
    });

    it('returns null when note not found', async () => {
      mockPrisma.note.findFirst.mockResolvedValue(null);

      const result = await repo.update('nonexistent', 'user-1', { content: 'updated' });
      expect(result).toBeNull();
    });
  });

  describe('remove', () => {
    it('deletes a note', async () => {
      mockPrisma.note.deleteMany.mockResolvedValue({ count: 1 });

      const result = await repo.remove('note-1', 'user-1');
      expect(result).toBe(true);
    });
  });

  describe('findTags', () => {
    it('returns user tags', async () => {
      mockPrisma.tag.findMany.mockResolvedValue([baseTag]);

      const result = await repo.findTags('user-1');
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('test');
    });
  });
});
