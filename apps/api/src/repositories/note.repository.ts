import { prisma } from '../config/database.js';
import type { Note, Tag } from '@recall/shared';
import { Prisma } from '@prisma/client';

const noteInclude = {
  tags: {
    include: {
      tag: true,
    },
  },
};

type PrismaNoteWithTags = Prisma.NoteGetPayload<{ include: typeof noteInclude }>;

function mapNote(n: PrismaNoteWithTags): Note {
  return {
    id: n.id,
    userId: n.userId,
    content: n.content,
    type: n.type as 'text' | 'link',
    url: n.url,
    title: n.title,
    favicon: n.favicon,
    preview: n.preview,
    createdAt: n.createdAt.toISOString(),
    updatedAt: n.updatedAt.toISOString(),
    tags: n.tags.map((nt) => ({
      id: nt.tag.id,
      name: nt.tag.name,
      color: nt.tag.color,
    })),
  };
}

export interface FindManyParams {
  userId: string;
  page?: number;
  limit?: number;
  tags?: string[];
  cursor?: string;
}

export async function findMany(params: FindManyParams): Promise<{ notes: Note[]; total: number }> {
  const { userId, page = 1, limit = 50, tags } = params;
  const skip = (page - 1) * limit;

  const where: Prisma.NoteWhereInput = { userId };
  if (tags && tags.length > 0) {
    where.tags = {
      some: {
        tag: {
          name: { in: tags },
        },
      },
    };
  }

  const [notes, total] = await Promise.all([
    prisma.note.findMany({
      where,
      include: noteInclude,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.note.count({ where }),
  ]);

  return { notes: notes.map(mapNote), total };
}

export async function findById(id: string, userId: string): Promise<Note | null> {
  const note = await prisma.note.findFirst({
    where: { id, userId },
    include: noteInclude,
  });
  return note ? mapNote(note) : null;
}

export async function searchNotes(
  userId: string,
  query: string,
  page: number = 1,
  limit: number = 50,
): Promise<{ notes: Note[]; total: number }> {
  const skip = (page - 1) * limit;

  const tsQuery = query
    .trim()
    .split(/\s+/)
    .map((w) => `${w}:*`)
    .join(' & ');

  const results = await prisma.$queryRaw<Array<{
    id: string;
    user_id: string;
    content: string;
    type: string;
    url: string | null;
    title: string | null;
    favicon: string | null;
    preview: string | null;
    created_at: Date;
    updated_at: Date;
  }>>`
    SELECT id, user_id, content, type, url, title, favicon, preview, created_at, updated_at
    FROM notes
    WHERE user_id = ${userId}::uuid
      AND to_tsvector('english', content || ' ' || COALESCE(title, '')) @@ to_tsquery('english', ${tsQuery})
    ORDER BY created_at DESC
    LIMIT ${limit}
    OFFSET ${skip}
  `;

  const countResult = await prisma.$queryRaw<Array<{ count: bigint }>>`
    SELECT COUNT(*)::bigint as count
    FROM notes
    WHERE user_id = ${userId}::uuid
      AND to_tsvector('english', content || ' ' || COALESCE(title, '')) @@ to_tsquery('english', ${tsQuery})
  `;

  const total = Number(countResult[0]?.count ?? 0);

  const noteIds = results.map((r) => r.id);
  const tagsMap = new Map<string, Tag[]>();

  if (noteIds.length > 0) {
    const noteTags = await prisma.noteTag.findMany({
      where: { noteId: { in: noteIds } },
      include: { tag: true },
    });
    for (const nt of noteTags) {
      const existing = tagsMap.get(nt.noteId) ?? [];
      existing.push({ id: nt.tag.id, name: nt.tag.name, color: nt.tag.color });
      tagsMap.set(nt.noteId, existing);
    }
  }

  const notes: Note[] = results.map((r) => ({
    id: r.id,
    userId: r.user_id,
    content: r.content,
    type: r.type as 'text' | 'link',
    url: r.url,
    title: r.title,
    favicon: r.favicon,
    preview: r.preview,
    createdAt: r.created_at.toISOString(),
    updatedAt: r.updated_at.toISOString(),
    tags: tagsMap.get(r.id) ?? [],
  }));

  return { notes, total };
}

export async function create(
  userId: string,
  data: {
    content: string;
    type: 'text' | 'link';
    url?: string | null;
    title?: string | null;
    favicon?: string | null;
    preview?: string | null;
    tagNames?: string[];
  },
): Promise<Note> {
  const { tagNames = [], ...noteData } = data;

  const note = await prisma.note.create({
    data: {
      userId,
      content: noteData.content,
      type: noteData.type,
      url: noteData.url ?? null,
      title: noteData.title ?? null,
      favicon: noteData.favicon ?? null,
      preview: noteData.preview ?? null,
      tags: {
        create: await Promise.all(
          tagNames.map(async (name) => {
            const tag = await prisma.tag.upsert({
              where: { name },
              update: {},
              create: { name },
            });
            return { tagId: tag.id };
          }),
        ),
      },
    },
    include: noteInclude,
  });

  return mapNote(note);
}

export async function update(
  id: string,
  userId: string,
  data: {
    content?: string;
    tagNames?: string[];
  },
): Promise<Note | null> {
  const existing = await prisma.note.findFirst({ where: { id, userId } });
  if (!existing) return null;

  const { tagNames, ...rest } = data;

  if (tagNames !== undefined) {
    await prisma.noteTag.deleteMany({ where: { noteId: id } });
    if (tagNames.length > 0) {
      for (const name of tagNames) {
        const tag = await prisma.tag.upsert({
          where: { name },
          update: {},
          create: { name },
        });
        await prisma.noteTag.create({ data: { noteId: id, tagId: tag.id } });
      }
    }
  }

  const note = await prisma.note.update({
    where: { id },
    data: {
      ...(rest.content !== undefined ? { content: rest.content } : {}),
    },
    include: noteInclude,
  });

  return mapNote(note);
}

export async function remove(id: string, userId: string): Promise<boolean> {
  try {
    await prisma.note.deleteMany({ where: { id, userId } });
    return true;
  } catch {
    return false;
  }
}

export async function findTags(userId: string): Promise<Tag[]> {
  const tags = await prisma.tag.findMany({
    where: {
      notes: {
        some: {
          note: { userId },
        },
      },
    },
    orderBy: { name: 'asc' },
  });
  return tags.map((t) => ({ id: t.id, name: t.name, color: t.color }));
}
