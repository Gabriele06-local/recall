import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { SystemEvent } from '@recall/shared';

const mockPrisma = {
  event: {
    create: vi.fn(),
    findMany: vi.fn(),
    count: vi.fn(),
  },
};

vi.mock('../src/config/database.js', () => ({
  prisma: mockPrisma,
}));

vi.mock('../src/config/logger.js', () => ({
  logger: { error: vi.fn(), info: vi.fn() },
}));

describe('EventService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('emitEvent', () => {
    it('emits an event successfully', async () => {
      const { emitEvent } = await import('../src/services/event.service.js');
      mockPrisma.event.create.mockResolvedValue({});

      await emitEvent('user-1', 'note_created', { noteId: 'note-1' }, 'note-1');

      expect(mockPrisma.event.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            userId: 'user-1',
            type: 'note_created',
            noteId: 'note-1',
          }),
        }),
      );
    });

    it('handles errors gracefully', async () => {
      const { emitEvent } = await import('../src/services/event.service.js');
      const { logger } = await import('../src/config/logger.js');
      mockPrisma.event.create.mockRejectedValue(new Error('DB error'));

      await emitEvent('user-1', 'note_created', {});

      expect(logger.error).toHaveBeenCalled();
    });
  });

  describe('getEvents', () => {
    it('returns events with total count', async () => {
      const { getEvents } = await import('../src/services/event.service.js');
      mockPrisma.event.findMany.mockResolvedValue([
        {
          id: 'event-1',
          type: 'note_created',
          payload: JSON.stringify({ noteId: 'note-1' }),
          noteId: 'note-1',
          createdAt: new Date('2024-01-01'),
        },
      ]);
      mockPrisma.event.count.mockResolvedValue(1);

      const result = await getEvents('user-1', 50, 0);

      expect(result.events).toHaveLength(1);
      expect(result.total).toBe(1);
      expect(result.events[0].type).toBe('note_created');
      expect(result.events[0].payload).toEqual({ noteId: 'note-1' });
    });

    it('returns empty array when no events', async () => {
      const { getEvents } = await import('../src/services/event.service.js');
      mockPrisma.event.findMany.mockResolvedValue([]);
      mockPrisma.event.count.mockResolvedValue(0);

      const result = await getEvents('user-1');
      expect(result.events).toHaveLength(0);
      expect(result.total).toBe(0);
    });
  });
});
