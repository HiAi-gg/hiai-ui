<script lang="ts">
import { Search, X } from "lucide-svelte";
import { cn } from "../lib/utils.js";

const {
  class: className,
  onSearch,
  placeholder = "Search...",
  expandOnFocus = true,
  compactClass = "sm:w-52",
  expandedClass = "sm:w-80",
}: {
  class?: string;
  onSearch?: (query: string) => void;
  placeholder?: string;
  expandOnFocus?: boolean;
  compactClass?: string;
  expandedClass?: string;
} = $props();

let query = $state("");
let focused = $state(false);
let inputEl = $state<HTMLInputElement | null>(null);

const isExpanded = $derived(expandOnFocus && (focused || query.length > 0));

function clearQuery() {
	query = "";
	inputEl?.focus();
}
</script>

<div
  data-slot="search-bar"
  data-expanded={isExpanded ? "true" : "false"}
  class={cn(
    "relative w-full max-w-full",
    expandOnFocus && "hiai-expand-input",
    expandOnFocus && (isExpanded ? expandedClass : compactClass),
    className,
  )}
>
  <Search
    class={cn(
      "pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 transition-all duration-200",
      focused ? "scale-110 text-primary" : "text-muted-foreground",
    )}
    aria-hidden="true"
  />
  <input
    bind:this={inputEl}
    type="text"
    bind:value={query}
    onkeydown={(e: KeyboardEvent) => {
      if (e.key === "Enter" && query.trim()) onSearch?.(query.trim());
      if (e.key === "Escape" && query) {
        e.stopPropagation();
        query = "";
      }
    }}
    onfocus={() => (focused = true)}
    onblur={() => (focused = false)}
    placeholder={placeholder}
    class={cn(
      "flex h-9 w-full rounded-[var(--radius-control)] border border-input bg-card/90 pl-9 py-1 text-sm shadow-sm transition-[border-color,background-color,box-shadow] duration-200 placeholder:text-muted-foreground focus-visible:border-primary focus-visible:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
      query ? "pr-9" : "pr-3",
    )}
  />
  {#if query}
    <button
      type="button"
      onclick={clearQuery}
      class="absolute right-2 top-1/2 inline-flex size-5 -translate-y-1/2 items-center justify-center rounded-sm text-muted-foreground transition-[color,background-color,transform] duration-150 hover:scale-110 hover:bg-accent hover:text-foreground active:scale-95 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
      aria-label="Clear search"
      title="Clear search"
    >
      <X class="size-3.5" aria-hidden="true" />
    </button>
  {/if}
</div>
