<!--
  @hiai-gg/hiai-ui — CompareTray
  Sticky bottom comparison bar (generalized from editorial commerce & directory sites).
-->
<script lang="ts">
	import { X, ArrowRight } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';

	export interface CompareItem {
		id: string;
		title: string;
		image?: string;
		subtitle?: string;
	}

	interface Props {
		items: ReadonlyArray<CompareItem>;
		maxItems?: number;
		onRemove?: (id: string) => void;
		onClear?: () => void;
		onCompare?: () => void;
		compareLabel?: string;
		clearLabel?: string;
		class?: string;
	}

	let {
		items,
		maxItems = 4,
		onRemove,
		onClear,
		onCompare,
		compareLabel = 'Compare',
		clearLabel = 'Clear',
		class: className = '',
	}: Props = $props();
</script>

{#if items.length > 0}
	<div
		data-slot="compare-tray"
		role="region"
		aria-label="Comparison tray"
		class={cn(
			'fixed inset-x-0 z-[var(--z-floating)] flex justify-center px-3 pointer-events-none',
			className,
		)}
		style="bottom: calc(0.75rem + var(--bottom-nav-offset, 0px) + env(safe-area-inset-bottom));"
	>
		<div class="hiai-popover-surface pointer-events-auto flex w-full max-w-2xl items-center justify-between gap-3 rounded-full px-3 py-2">
			<div class="hiai-no-scrollbar flex flex-1 items-center gap-2 overflow-x-auto">
				{#each items as item (item.id)}
					<div class="inline-flex shrink-0 items-center gap-2 rounded-full border border-border bg-muted px-2.5 py-1 text-xs font-medium text-foreground">
						{#if item.image}
							<img src={item.image} alt="" class="h-5 w-5 rounded-full object-cover" />
						{/if}
						<span class="max-w-[120px] truncate">{item.title}</span>
						{#if onRemove}
							<button
								type="button"
								onclick={() => onRemove(item.id)}
								aria-label="Remove {item.title}"
								class="rounded-full p-0.5 text-muted-foreground hover:bg-background hover:text-foreground"
							>
								<X class="h-3 w-3" aria-hidden="true" />
							</button>
						{/if}
					</div>
				{/each}
				<span class="shrink-0 text-[11px] text-muted-foreground">{items.length}/{maxItems}</span>
			</div>

			<div class="flex shrink-0 items-center gap-1.5">
				{#if onClear}
					<button
						type="button"
						onclick={onClear}
						class="rounded-full px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
					>
						{clearLabel}
					</button>
				{/if}
				{#if onCompare}
					<button
						type="button"
						onclick={onCompare}
						class="inline-flex items-center gap-1 rounded-full bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground hover:opacity-90"
					>
						{compareLabel}
						<ArrowRight class="h-3.5 w-3.5" aria-hidden="true" />
					</button>
				{/if}
			</div>
		</div>
	</div>
{/if}
