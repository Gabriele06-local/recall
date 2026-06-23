import { component$, useSignal, useVisibleTask$, $, useStyles$ } from '@builder.io/qwik';
import type { Note, Tag } from '@recall/shared';
import { CommandPalette } from '../components/command-palette';
import { Timeline } from '../components/timeline';
import { EditModal } from '../components/edit-modal';
import { TagFilter } from '../components/tag-filter';
import { MemoryRewind } from '../components/memory-rewind';
import { TimelineSkeleton } from '../components/skeleton-loading';
import * as api from '../utils/api';

export default component$(() => {
  const notes = useSignal<Note[]>([]);
  const tags = useSignal<Tag[]>([]);
  const selectedTags = useSignal<string[]>([]);
  const loading = useSignal(true);
  const loadingMore = useSignal(false);
  const searching = useSignal(false);
  const searchQuery = useSignal('');
  const editingNote = useSignal<Note | null>(null);
  const error = useSignal<string | null>(null);
  const total = useSignal(0);
  const page = useSignal(1);
  const hasMore = useSignal(false);

  const loadNotes = $(async (pageNum = 1, append = false) => {
    try {
      if (pageNum === 1) loading.value = true;
      else loadingMore.value = true;
      error.value = null;

      const result = await api.fetchTimeline(pageNum, 50, selectedTags.value.length > 0 ? selectedTags.value : undefined);

      if (append) {
        notes.value = [...notes.value, ...result.notes];
      } else {
        notes.value = result.notes;
      }
      total.value = result.total;
      hasMore.value = notes.value.length < result.total && result.notes.length > 0;
      page.value = pageNum;
    } catch (e) {
      error.value = (e as Error).message;
    } finally {
      loading.value = false;
      loadingMore.value = false;
    }
  });

  const loadTags = $(async () => {
    try {
      tags.value = await api.fetchTags();
    } catch {
      // silent
    }
  });

  const handleScroll = $((e: Event) => {
    const target = e.currentTarget as Document;
    const scrollBottom = target.scrollingElement!.scrollHeight - target.scrollingElement!.scrollTop - target.scrollingElement!.clientHeight;
    if (scrollBottom < 300 && hasMore.value && !loadingMore.value && !searching.value) {
      loadNotes(page.value + 1, true);
    }
  });

  useVisibleTask$(({ cleanup }) => {
    loadNotes();
    loadTags();
    document.addEventListener('scroll', handleScroll);
    cleanup(() => document.removeEventListener('scroll', handleScroll));
  });

  const handleCapture = $(async (content: string) => {
    const optimisticNote: Note = {
      id: `optimistic-${Date.now()}`,
      userId: '',
      content,
      type: 'text',
      url: null,
      title: null,
      favicon: null,
      preview: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tags: [],
    };

    notes.value = [optimisticNote, ...notes.value];
    error.value = null;

    try {
      const note = await api.createNote(content);
      notes.value = notes.value.map((n) => (n.id === optimisticNote.id ? note : n));
      await loadTags();
    } catch (e) {
      notes.value = notes.value.filter((n) => n.id !== optimisticNote.id);
      error.value = (e as Error).message;
    }
  });

  const handleSearch = $(async (query: string) => {
    searchQuery.value = query;
    searching.value = true;
    loading.value = true;
    error.value = null;

    try {
      const result = await api.fetchSearch(query);
      notes.value = result.notes;
    } catch (e) {
      error.value = (e as Error).message;
    } finally {
      loading.value = false;
    }
  });

  const handleDelete = $(async (id: string) => {
    const previous = notes.value;
    notes.value = notes.value.filter((n) => n.id !== id);
    error.value = null;

    try {
      await api.deleteNote(id);
    } catch (e) {
      notes.value = previous;
      error.value = (e as Error).message;
    }
  });

  const handleEdit = $((note: Note) => {
    editingNote.value = note;
  });

  const handleSaveEdit = $(async (id: string, content: string) => {
    const previous = notes.value;
    notes.value = notes.value.map((n) => (n.id === id ? { ...n, content } : n));
    editingNote.value = null;
    error.value = null;

    try {
      const updated = await api.updateNote(id, { content });
      notes.value = notes.value.map((n) => (n.id === id ? updated : n));
    } catch (e) {
      notes.value = previous;
      error.value = (e as Error).message;
    }
  });

  const handleTagToggle = $((tagName: string) => {
    const current = selectedTags.value;
    if (current.includes(tagName)) {
      selectedTags.value = current.filter((t) => t !== tagName);
    } else {
      selectedTags.value = [...current, tagName];
    }
    loadNotes(1);
  });

  const clearSearch = $(() => {
    searching.value = false;
    searchQuery.value = '';
    loadNotes(1);
  });

  const toggleMode = $(() => {
    searching.value = !searching.value;
    if (!searching.value) {
      clearSearch();
    }
  });

  return (
    <main class="max-w-2xl mx-auto px-4 py-8" role="main">
      <header class="mb-8">
        <div class="flex items-center justify-between mb-6">
          <h1 class="text-lg font-semibold text-neutral-200 tracking-tight">Recall</h1>
          <button
            onClick$={toggleMode}
            class="text-xs text-neutral-600 hover:text-neutral-400 transition-colors"
            aria-label={searching.value ? 'Switch to capture mode' : 'Switch to search mode'}
          >
            {searching.value ? 'Capture' : 'Search'}
            <kbd class="ml-1.5 px-1.5 py-0.5 bg-neutral-800 rounded text-neutral-500">Tab</kbd>
          </button>
        </div>

        <CommandPalette
          onCapture={handleCapture}
          onSearch={handleSearch}
          searching={searching.value}
        />

        {!searching.value && (
          <div class="mt-4">
            <TagFilter
              tags={tags.value}
              selected={selectedTags.value}
              onToggle={handleTagToggle}
            />
          </div>
        )}
      </header>

      {!searching.value && <MemoryRewind onDelete={handleDelete} />}

      {searching.value && searchQuery.value && (
        <div class="mb-4 flex items-center gap-2">
          <p class="text-sm text-neutral-500">
            Searching for "<span class="text-neutral-300">{searchQuery.value}</span>"
          </p>
          <button onClick$={clearSearch} class="text-xs text-blue-500 hover:text-blue-400">
            Clear
          </button>
        </div>
      )}

      {error.value && (
        <div class="mb-4 p-3 rounded-lg bg-red-900/20 border border-red-800/30 text-sm text-red-400" role="alert">
          {error.value}
        </div>
      )}

      {loading.value ? (
        <TimelineSkeleton />
      ) : (
        <Timeline
          notes={notes.value}
          onDelete={handleDelete}
          onEdit={handleEdit}
          loading={false}
        />
      )}

      {loadingMore.value && (
        <div class="flex items-center justify-center py-6" role="status">
          <div class="w-5 h-5 border-2 border-neutral-700 border-t-neutral-400 rounded-full animate-spin" />
        </div>
      )}

      {hasMore.value && !loadingMore.value && (
        <div class="text-center py-4">
          <span class="text-xs text-neutral-600">Scroll for more</span>
        </div>
      )}

      {!loading.value && !loadingMore.value && notes.value.length > 0 && !hasMore.value && (
        <div class="text-center py-6 text-xs text-neutral-700">
          All caught up &middot; {total.value} note{total.value !== 1 ? 's' : ''}
        </div>
      )}

      <EditModal
        note={editingNote.value}
        onClose={$(() => { editingNote.value = null; })}
        onSave={handleSaveEdit}
      />

      <footer class="mt-12 text-center text-xs text-neutral-700">
        Recall &middot; personal memory system
      </footer>
    </main>
  );
});
