import { component$, $ } from '@builder.io/qwik';
import type { Note } from '@recall/shared';
import { timeAgo, extractHostname } from '../utils/format';

interface NoteCardProps {
  note: Note;
  onDelete: (id: string) => void;
  onEdit: (note: Note) => void;
}

export const NoteCard = component$<NoteCardProps>(({ note, onDelete, onEdit }) => {
  const handleDelete = $(() => onDelete(note.id));
  const handleEdit = $(() => onEdit(note));

  return (
    <article
      class="group relative p-4 rounded-lg border border-neutral-800/50 bg-neutral-900/30
             hover:border-neutral-700/50 transition-colors note-enter"
      role="listitem"
      aria-label={`Note from ${timeAgo(note.createdAt)}`}
    >
      <div class="flex items-start gap-3">
        {note.type === 'link' && note.favicon && (
          <img
            src={note.favicon}
            alt=""
            class="w-5 h-5 mt-0.5 rounded flex-shrink-0"
            width={20}
            height={20}
            loading="lazy"
            onError$={(e: Event) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        )}
        <div class="flex-1 min-w-0">
          {note.type === 'link' && note.title && (
            <a
              href={note.url!}
              target="_blank"
              rel="noopener noreferrer"
              class="block text-sm font-medium text-blue-400 hover:text-blue-300 truncate mb-0.5"
            >
              {note.title}
            </a>
          )}
          <p class="text-sm text-neutral-200 leading-relaxed whitespace-pre-wrap break-words">
            {note.content}
          </p>
          {note.type === 'link' && note.url && (
            <a
              href={note.url}
              target="_blank"
              rel="noopener noreferrer"
              class="inline-block text-xs text-neutral-500 hover:text-neutral-400 mt-1"
            >
              {extractHostname(note.url)}
            </a>
          )}
          {note.preview && (
            <p class="text-xs text-neutral-500 mt-1 line-clamp-2">{note.preview}</p>
          )}
          {note.tags.length > 0 && (
            <div class="flex flex-wrap gap-1.5 mt-2" role="list" aria-label="Tags">
              {note.tags.map((tag) => (
                <span
                  key={tag.id}
                  class="inline-flex items-center px-2 py-0.5 rounded-full text-xs
                         bg-neutral-800 text-neutral-400"
                  role="listitem"
                >
                  {tag.name}
                </span>
              ))}
            </div>
          )}
        </div>
        <div class="flex flex-col items-end gap-1 flex-shrink-0">
          <time
            class="text-xs text-neutral-600 whitespace-nowrap"
            dateTime={note.createdAt}
            title={new Date(note.createdAt).toLocaleString()}
          >
            {timeAgo(note.createdAt)}
          </time>
          <div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick$={handleEdit}
              class="p-1 rounded text-neutral-600 hover:text-neutral-300 hover:bg-neutral-800"
              aria-label="Edit note"
            >
              <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
            <button
              onClick$={handleDelete}
              class="p-1 rounded text-neutral-600 hover:text-red-400 hover:bg-neutral-800"
              aria-label="Delete note"
            >
              <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
});
