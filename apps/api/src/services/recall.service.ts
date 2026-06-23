import { prisma } from '../config/database.js';
import type { Note, Tag } from '@recall/shared';
import { Prisma } from '@prisma/client';

const noteInclude = {
  tags: { include: { tag: true } },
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

export async function getDailyRecall(userId: string, count: number = 3): Promise<Note[]> {
  const totalNotes = await prisma.note.count({ where: { userId } });
  if (totalNotes === 0) return [];

  const actualCount = Math.min(count, totalNotes);

  const notes = await prisma.$queryRaw<Array<{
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
    SELECT n.id, n.user_id, n.content, n.type, n.url, n.title, n.favicon, n.preview, n.created_at, n.updated_at
    FROM notes n
    LEFT JOIN note_views nv ON nv.note_id = n.id AND nv.user_id = ${userId}::uuid
    WHERE n.user_id = ${userId}::uuid
    GROUP BY n.id, n.user_id, n.content, n.type, n.url, n.title, n.favicon, n.preview, n.created_at, n.updated_at
    ORDER BY
      COUNT(nv.id) ASC,
      RANDOM()
    LIMIT ${actualCount}
  `;

  if (notes.length === 0) return [];

  const noteIds = notes.map((r) => r.id);
  const noteTags = await prisma.noteTag.findMany({
    where: { noteId: { in: noteIds } },
    include: { tag: true },
  });
  const tagsMap = new Map<string, Tag[]>();
  for (const nt of noteTags) {
    const existing = tagsMap.get(nt.noteId) ?? [];
    existing.push({ id: nt.tag.id, name: nt.tag.name, color: nt.tag.color });
    tagsMap.set(nt.noteId, existing);
  }

  const result: Note[] = notes.map((r) => ({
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

  await recordView(userId, noteIds);

  return result;
}

async function recordView(userId: string, noteIds: string[]): Promise<void> {
  const now = new Date();
  await prisma.noteView.createMany({
    data: noteIds.map((noteId) => ({
      noteId,
      userId,
      viewedAt: now,
    })),
    skipDuplicates: true,
  });
}

export async function getMemoryGraph(userId: string): Promise<{
  nodes: Array<{ id: string; label: string; group: string; weight: number }>;
  edges: Array<{ source: string; target: string; weight: number }>;
}> {
  const notes = await prisma.note.findMany({
    where: { userId },
    include: { tags: { include: { tag: true } } },
    orderBy: { createdAt: 'desc' },
    take: 200,
  });

  const tagGroups = new Map<string, string[]>();
  const tagPairCount = new Map<string, number>();

  for (const note of notes) {
    const tagNames = note.tags.map((nt) => nt.tag.name);
    for (let i = 0; i < tagNames.length; i++) {
      for (let j = i + 1; j < tagNames.length; j++) {
        const key = [tagNames[i], tagNames[j]].sort().join('::');
        tagPairCount.set(key, (tagPairCount.get(key) || 0) + 1);
      }
    }
    for (const tag of tagNames) {
      const group = tagGroups.get(tag) ?? [];
      group.push(note.id);
      tagGroups.set(tag, group);
    }
  }

  const nodes = [
    { id: 'all', label: 'All Notes', group: 'root', weight: notes.length },
    ...Array.from(tagGroups.entries()).map(([tag, noteIds]) => ({
      id: tag,
      label: tag,
      group: 'tag',
      weight: noteIds.length,
    })),
  ];

  const edges = Array.from(tagPairCount.entries())
    .filter(([_, count]) => count > 0)
    .map(([key, count]) => {
      const [source, target] = key.split('::');
      return { source, target, weight: count };
    });

  return { nodes, edges };
}
