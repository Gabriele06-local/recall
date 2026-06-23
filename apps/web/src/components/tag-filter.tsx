import { component$ } from '@builder.io/qwik';
import type { Tag } from '@recall/shared';

interface TagFilterProps {
  tags: Tag[];
  selected: string[];
  onToggle: (tagName: string) => void;
}

export const TagFilter = component$<TagFilterProps>(({ tags, selected, onToggle }) => {
  if (tags.length === 0) return null;

  return (
    <div class="flex flex-wrap gap-1.5" role="group" aria-label="Filter by tags">
      {tags.map((tag) => {
        const isSelected = selected.includes(tag.name);
        return (
          <button
            key={tag.id}
            onClick$={() => onToggle(tag.name)}
            class={`inline-flex items-center px-2.5 py-1 rounded-full text-xs transition-colors
              ${isSelected
                ? 'bg-neutral-700 text-neutral-200'
                : 'bg-neutral-900 text-neutral-500 hover:text-neutral-400 hover:bg-neutral-800'
              }`}
            aria-pressed={isSelected}
          >
            {tag.name}
          </button>
        );
      })}
    </div>
  );
});
