import { component$ } from '@builder.io/qwik';

export const TimelineSkeleton = component$(() => {
  const items = Array.from({ length: 5 });

  return (
    <div class="space-y-2" role="status" aria-label="Loading">
      {items.map((_, i) => (
        <div key={i} class="p-4 rounded-lg border border-neutral-800/50 bg-neutral-900/30">
          <div class="flex items-start gap-3">
            <div class="w-5 h-5 rounded bg-neutral-800 animate-pulse flex-shrink-0" />
            <div class="flex-1 space-y-2">
              <div class="h-3 bg-neutral-800 rounded animate-pulse w-3/4" />
              <div class="h-3 bg-neutral-800 rounded animate-pulse w-1/2" />
              <div class="flex gap-1.5 mt-2">
                <div class="h-5 w-12 bg-neutral-800 rounded-full animate-pulse" />
                <div class="h-5 w-16 bg-neutral-800 rounded-full animate-pulse" />
              </div>
            </div>
            <div class="h-3 w-10 bg-neutral-800 rounded animate-pulse flex-shrink-0" />
          </div>
        </div>
      ))}
    </div>
  );
});

export const RewindSkeleton = component$(() => (
  <div class="mb-6 p-4 rounded-xl border border-amber-800/30 bg-amber-950/20" role="status" aria-label="Loading memory rewind">
    <div class="flex items-center gap-2 mb-3">
      <div class="w-4 h-4 rounded bg-amber-800/30 animate-pulse" />
      <div class="h-3 w-24 bg-amber-800/30 rounded animate-pulse" />
    </div>
    <div class="space-y-2">
      <div class="h-3 bg-amber-800/20 rounded animate-pulse w-3/4" />
      <div class="h-3 bg-amber-800/20 rounded animate-pulse w-1/2" />
    </div>
  </div>
));
