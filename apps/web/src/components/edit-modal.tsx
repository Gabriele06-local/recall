import { component$, useSignal, $, useVisibleTask$, type PropFunction } from '@builder.io/qwik';
import type { Note } from '@recall/shared';

interface EditModalProps {
  note: Note | null;
  onClose: PropFunction<() => void>;
  onSave: PropFunction<(id: string, content: string) => void>;
}

export const EditModal = component$<EditModalProps>(({ note, onClose, onSave }) => {
  const content = useSignal('');

  useVisibleTask$(({ track }) => {
    track(() => note);
    if (note) {
      content.value = note.content;
    }
  });

  const handleSubmit = $((e: Event) => {
    e.preventDefault();
    if (note && content.value.trim()) {
      onSave(note.id, content.value.trim());
    }
  });

  const handleKeyDown = $((e: KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
  });

  if (!note) return null;

  return (
    <div
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick$={onClose}
      onKeyDown$={handleKeyDown}
      role="dialog"
      aria-modal="true"
      aria-label="Edit note"
    >
      <form
        onSubmit$={handleSubmit}
        onClick$={(e: MouseEvent) => e.stopPropagation()}
        class="bg-neutral-900 border border-neutral-800 rounded-xl p-5 w-full max-w-lg mx-4 shadow-2xl"
      >
        <h2 class="text-sm font-medium text-neutral-400 mb-3">Edit note</h2>
        <textarea
          bind:value={content}
          class="w-full min-h-[100px] bg-neutral-950 border border-neutral-800 rounded-lg p-3
                 text-sm text-neutral-200 placeholder-neutral-600 outline-none resize-y
                 focus:border-neutral-600 transition-colors"
          aria-label="Note content"
          autoFocus
        />
        <div class="flex justify-end gap-2 mt-3">
          <button
            type="button"
            onClick$={onClose}
            class="px-4 py-2 text-sm text-neutral-500 hover:text-neutral-300 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            class="px-4 py-2 text-sm bg-neutral-200 text-neutral-900 rounded-lg
                   hover:bg-white transition-colors font-medium"
          >
            Save
          </button>
        </div>
      </form>
    </div>
  );
});
