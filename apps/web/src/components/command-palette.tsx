import { component$, useSignal, $, type QwikKeyboardEvent } from '@builder.io/qwik';

interface CommandPaletteProps {
  onCapture: (content: string) => void;
  onSearch: (query: string) => void;
  searching: boolean;
}

export const CommandPalette = component$<CommandPaletteProps>(({ onCapture, onSearch, searching }) => {
  const inputRef = useSignal<HTMLInputElement>();
  const value = useSignal('');

  const handleSubmit = $((e: Event) => {
    e.preventDefault();
    const v = value.value.trim();
    if (!v) return;
    if (searching) {
      onSearch(v);
    } else {
      onCapture(v);
    }
    value.value = '';
    if (inputRef.value) inputRef.value.focus();
  });

  const handleKeyDown = $((e: QwikKeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      value.value = '';
      if (inputRef.value) inputRef.value.blur();
    }
  });

  return (
    <form onSubmit$={handleSubmit} class="relative" role="search" aria-label="Capture or search">
      <div class="relative">
        <svg
          class="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-neutral-500"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          stroke-width="2"
          aria-hidden="true"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d={searching
              ? 'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z'
              : 'M12 4v16m8-8H4'
            }
          />
        </svg>
        <input
          ref={inputRef}
          type="text"
          bind:value={value}
          onKeyDown$={handleKeyDown}
          placeholder={searching ? 'Search everything...' : 'Capture a thought, link, or idea...'}
          class="w-full h-14 pl-12 pr-4 bg-neutral-900 border border-neutral-800 rounded-xl
                 text-neutral-100 placeholder-neutral-500 outline-none
                 focus:border-neutral-600 focus:ring-1 focus:ring-neutral-600
                 transition-colors text-base"
          aria-label={searching ? 'Search notes' : 'Capture new note'}
          autoComplete="off"
          spellcheck={false}
        />
      </div>
      <div class="flex gap-2 mt-3 text-xs text-neutral-600">
        <kbd class="px-1.5 py-0.5 bg-neutral-800 rounded text-neutral-500">Enter</kbd>
        <span>to {searching ? 'search' : 'save'}</span>
        <kbd class="px-1.5 py-0.5 bg-neutral-800 rounded text-neutral-500 ml-auto">Esc</kbd>
        <span>to clear</span>
      </div>
    </form>
  );
});
