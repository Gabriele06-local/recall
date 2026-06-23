import { component$ } from '@builder.io/qwik';
import type { Note } from '@recall/shared';
import { NoteCard } from './note-card';

interface TimelineProps {
  notes: Note[];
  onDelete: (id: string) => void;
  onEdit: (note: Note) => void;
  loading: boolean;
}

export const Timeline = component$<TimelineProps>(({ notes, onDelete, onEdit, loading }) => {
  if (loading) {
    return (
      <div class="flex items-center justify-center py-12" role="status">
        <div class="w-6 h-6 border-2 border-neutral-700 border-t-neutral-400 rounded-full animate-spin" />
        <span class="sr-only">Loading...</span>
      </div>
    );
  }

  if (notes.length === 0) {
    return (
      <div class="text-center py-16">
        <div class="text-4xl mb-3 opacity-30" aria-hidden="true">~</div>
        <p class="text-neutral-600 text-sm">
          Nothing yet. Start by capturing a thought above.
        </p>
      </div>
    );
  }

  return (
    <div role="list" aria-label="Timeline" class="space-y-2">
      {notes.map((note) => (
        <NoteCard
          key={note.id}
          note={note}
          onDelete={onDelete}
          onEdit={onEdit}
        />
      ))}
    </div>
  );
});
