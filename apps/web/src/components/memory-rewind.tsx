import { component$, useSignal, useVisibleTask$, $, type QwikKeyboardEvent } from '@builder.io/qwik';
import type { Note } from '@recall/shared';
import { timeAgo, extractHostname } from '../utils/format';

interface MemoryRewindProps {
  onDelete: (id: string) => void;
}

export const MemoryRewind = component$<MemoryRewindProps>(({ onDelete }) => {
  const notes = useSignal<Note[]>([]);
  const loading = useSignal(true);
  const currentIndex = useSignal(0);
  const collapsed = useSignal(false);

  const loadRewind = $(async () => {
    try {
      const { fetchDailyRecall } = await import('../utils/api');
      const result = await fetchDailyRecall(5);
      notes.value = result;
      currentIndex.value = 0;
    } catch {
      notes.value = [];
    } finally {
      loading.value = false;
    }
  });

  useVisibleTask$(async () => {
    const shown = sessionStorage.getItem('recall_rewind_shown');
    if (!shown) {
      await loadRewind();
      sessionStorage.setItem('recall_rewind_shown', 'true');
    } else {
      loading.value = false;
    }
  });

  const next = $(() => {
    if (currentIndex.value < notes.value.length - 1) {
      currentIndex.value += 1;
    }
  });

  const prev = $(() => {
    if (currentIndex.value > 0) {
      currentIndex.value -= 1;
    }
  });

  const dismiss = $(() => {
    collapsed.value = true;
  });

  const handleKey = $((e: QwikKeyboardEvent) => {
    if (e.key === 'ArrowLeft') prev();
    if (e.key === 'ArrowRight') next();
    if (e.key === 'Escape') dismiss();
  });

  if (collapsed.value || loading.value || notes.value.length === 0) return null;

  const note = notes.value[currentIndex.value];
  if (!note) return null;

  return (
    <div
      class="relative mb-6 p-4 rounded-xl border border-amber-800/30 bg-amber-950/20"
      onKeyDown$={handleKey}
      tabIndex={0}
      role="region"
      aria-label="Memory Rewind"
    >
      <div class="flex items-center justify-between mb-3">
        <div class="flex items-center gap-2">
          <svg class="w-4 h-4 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span class="text-xs font-medium text-amber-500">Memory Rewind</span>
          <span class="text-xs text-amber-600">
            {currentIndex.value + 1} of {notes.value.length}
          </span>
        </div>
        <div class="flex items-center gap-1">
          <button
            onClick$={prev}
            disabled={currentIndex.value === 0}
            class="p-1 rounded text-amber-600 hover:text-amber-400 hover:bg-amber-900/30 disabled:opacity-30 disabled:cursor-not-allowed"
            aria-label="Previous"
          >
            <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            onClick$={next}
            disabled={currentIndex.value === notes.value.length - 1}
            class="p-1 rounded text-amber-600 hover:text-amber-400 hover:bg-amber-900/30 disabled:opacity-30 disabled:cursor-not-allowed"
            aria-label="Next"
          >
            <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
          <button
            onClick$={dismiss}
            class="p-1 rounded text-amber-600 hover:text-amber-400 hover:bg-amber-900/30"
            aria-label="Dismiss"
          >
            <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      <div class="flex items-start gap-3">
        {note.type === 'link' && note.favicon && (
          <img src={note.favicon} alt="" class="w-4 h-4 mt-0.5 rounded flex-shrink-0" width={16} height={16} loading="lazy" />
        )}
        <div class="flex-1 min-w-0">
          {note.title && (
            <p class="text-sm font-medium text-amber-300 mb-0.5">{note.title}</p>
          )}
          <p class="text-sm text-amber-100/80 leading-relaxed whitespace-pre-wrap break-words">
            {note.content}
          </p>
          {note.type === 'link' && note.url && (
            <a href={note.url} target="_blank" rel="noopener noreferrer" class="inline-block text-xs text-amber-500/70 hover:text-amber-400 mt-1">
              {extractHostname(note.url)}
            </a>
          )}
          <div class="flex items-center gap-2 mt-2">
            <time class="text-xs text-amber-600" dateTime={note.createdAt}>{timeAgo(note.createdAt)}</time>
            {note.tags.length > 0 && note.tags.map((t) => (
              <span key={t.id} class="text-xs text-amber-600/80 bg-amber-900/20 px-1.5 py-0.5 rounded">{t.name}</span>
            ))}
          </div>
        </div>
        <button
          onClick$={() => onDelete(note.id)}
          class="p-1 rounded text-amber-600/50 hover:text-amber-400 hover:bg-amber-900/30 flex-shrink-0"
          aria-label="Delete note"
        >
          <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>
  );
});
