import { prisma } from '../config/database.js';
import { logger } from '../config/logger.js';

export type EventType = 'note_created' | 'note_updated' | 'note_deleted';

export async function emitEvent(
  userId: string,
  type: EventType,
  payload: Record<string, unknown>,
  noteId?: string,
): Promise<void> {
  try {
    await prisma.event.create({
      data: {
        userId,
        type,
        payload: JSON.stringify(payload),
        noteId,
      },
    });
  } catch (err) {
    logger.error({ err, type }, 'Failed to emit event');
  }
}

export async function getEvents(
  userId: string,
  limit: number = 50,
  offset: number = 0,
) {
  const [events, total] = await Promise.all([
    prisma.event.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    }),
    prisma.event.count({ where: { userId } }),
  ]);

  return {
    events: events.map((e) => ({
      id: e.id,
      type: e.type,
      payload: JSON.parse(e.payload),
      noteId: e.noteId,
      createdAt: e.createdAt.toISOString(),
    })),
    total,
  };
}
