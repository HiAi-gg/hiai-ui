<script lang="ts">
import { getContext } from "svelte";
import type { Snippet } from "svelte";
import { X } from "lucide-svelte";
import { portal } from "../../../lib/portal.js";
import { cn } from "../../../lib/utils.js";

let {
	class: className,
	showCloseButton = true,
	children,
	...restProps
}: {
	class?: string;
	showCloseButton?: boolean;
	children?: Snippet;
	[key: string]: any;
} = $props();

const ctx = getContext<{ open: boolean; close: () => void }>("DIALOG_CONTEXT");
if (!ctx) {
	throw new Error("DialogContent must be used within a Dialog component");
}

let contentRef = $state<HTMLDivElement | null>(null);

function handleKeydown(e: KeyboardEvent) {
	if (e.key === "Escape" && ctx.open) {
		e.preventDefault();
		ctx.close();
	}
}

function handleBackdropClick(e: MouseEvent) {
	if (contentRef && !contentRef.contains(e.target as Node)) {
		ctx.close();
	}
}
</script>

<svelte:window onkeydown={handleKeydown} />

{#if ctx.open}
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <div
    use:portal
    class="fixed inset-0 flex items-center justify-center p-4"
    style="z-index: var(--z-modal, 90);"
    onclick={handleBackdropClick}
  >
    <div class="fixed inset-0 bg-black/55 backdrop-blur-xs" aria-hidden="true"></div>
    <div
      bind:this={contentRef}
      class={cn(
        "hiai-popover-surface relative z-10 flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-[var(--radius-panel)] text-popover-foreground",
        className
      )}
      role="dialog"
      aria-modal="true"
      {...restProps}
    >
      {#if showCloseButton}
        <button
          type="button"
          onclick={() => ctx.close()}
          aria-label="Close"
          class="absolute right-3.5 top-3.5 z-10 inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X class="h-4 w-4" aria-hidden="true" />
        </button>
      {/if}
      <div class="grid min-h-0 flex-1 gap-4 overflow-y-auto overscroll-contain p-6">
        {#if children}
          {@render children()}
        {/if}
      </div>
    </div>
  </div>
{/if}
