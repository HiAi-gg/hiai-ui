<!--
  @hiai-gg/hiai-ui/studio — SortableList
  Keyboard- and touch-accessible reorderable list for Studio page sections.
  Supports Space/Enter grab + ArrowUp/ArrowDown move + Escape cancel + Up/Down buttons.
-->
<script lang="ts">
	import { ArrowDown, ArrowUp, Eye, EyeOff, GripVertical } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';

	export interface SortableSectionItem {
		id: string;
		label: string;
		type: string;
		visible?: boolean;
	}

	interface Props {
		items?: SortableSectionItem[];
		selectedId?: string | null;
		onSelect?: (id: string) => void;
		onReorder?: (items: SortableSectionItem[]) => void;
		onToggleVisible?: (id: string) => void;
		class?: string;
	}

	let {
		items = $bindable<SortableSectionItem[]>([]),
		selectedId = $bindable<string | null>(null),
		onSelect,
		onReorder,
		onToggleVisible,
		class: className = '',
	}: Props = $props();

	let grabbedId = $state<string | null>(null);
	let liveMsg = $state('');

	function move(index: number, delta: number) {
		const nextIdx = index + delta;
		if (nextIdx < 0 || nextIdx >= items.length) return;
		const copy = [...items];
		const [moved] = copy.splice(index, 1);
		copy.splice(nextIdx, 0, moved);
		items = copy;
		onReorder?.(copy);
		liveMsg = `Moved ${moved.label} to position ${nextIdx + 1} of ${copy.length}.`;
	}

	function handleKeyDown(e: KeyboardEvent, index: number, item: SortableSectionItem) {
		if (e.key === ' ' || e.key === 'Enter') {
			if (e.target instanceof HTMLButtonElement && e.target.dataset.reorderHandle !== undefined) {
				e.preventDefault();
				if (grabbedId === item.id) {
					grabbedId = null;
					liveMsg = `Dropped ${item.label} at position ${index + 1}.`;
				} else {
					grabbedId = item.id;
					liveMsg = `Grabbed ${item.label}. Use Arrow Up or Down to reorder, Escape to cancel.`;
				}
			}
			return;
		}
		if (grabbedId === item.id) {
			if (e.key === 'ArrowUp') {
				e.preventDefault();
				move(index, -1);
			} else if (e.key === 'ArrowDown') {
				e.preventDefault();
				move(index, 1);
			} else if (e.key === 'Escape') {
				e.preventDefault();
				grabbedId = null;
				liveMsg = `Reordering cancelled.`;
			}
		}
	}
</script>

<div class={cn('space-y-1.5', className)} data-slot="studio-sortable-list">
	<div class="sr-only" aria-live="polite">{liveMsg}</div>
	{#each items as item, idx (item.id)}
		{@const active = selectedId === item.id}
		{@const grabbed = grabbedId === item.id}
		<div
			role="listitem"
			class={cn(
				'flex items-center gap-2 rounded-[var(--radius-control)] border px-2.5 py-2 text-xs transition-colors',
				grabbed
					? 'border-primary bg-accent ring-2 ring-ring'
					: active
						? 'border-primary/70 bg-accent/60'
						: 'border-border bg-card',
				item.visible === false && 'opacity-55',
			)}
		>
			<button
				type="button"
				data-reorder-handle=""
				aria-label={`Reorder ${item.label}`}
				aria-pressed={grabbed}
				onkeydown={(e) => handleKeyDown(e, idx, item)}
				class="inline-flex h-7 w-7 shrink-0 cursor-grab items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
			>
				<GripVertical class="h-3.5 w-3.5" aria-hidden="true" />
			</button>

			<button
				type="button"
				onclick={() => { selectedId = item.id; onSelect?.(item.id); }}
				class="min-w-0 flex-1 text-left"
			>
				<span class="block truncate font-semibold text-foreground">{item.label}</span>
				<span class="block font-mono text-[10px] text-muted-foreground">{item.type}</span>
			</button>

			<div class="flex shrink-0 items-center gap-0.5">
				<button
					type="button"
					disabled={idx === 0}
					aria-label={`Move ${item.label} up`}
					onclick={() => move(idx, -1)}
					class="inline-flex h-7 w-7 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-35"
				>
					<ArrowUp class="h-3.5 w-3.5" aria-hidden="true" />
				</button>
				<button
					type="button"
					disabled={idx === items.length - 1}
					aria-label={`Move ${item.label} down`}
					onclick={() => move(idx, 1)}
					class="inline-flex h-7 w-7 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-35"
				>
					<ArrowDown class="h-3.5 w-3.5" aria-hidden="true" />
				</button>
				{#if onToggleVisible}
					<button
						type="button"
						aria-label={item.visible === false ? `Show ${item.label}` : `Hide ${item.label}`}
						onclick={() => onToggleVisible?.(item.id)}
						class="inline-flex h-7 w-7 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
					>
						{#if item.visible === false}
							<EyeOff class="h-3.5 w-3.5" aria-hidden="true" />
						{:else}
							<Eye class="h-3.5 w-3.5" aria-hidden="true" />
						{/if}
					</button>
				{/if}
			</div>
		</div>
	{/each}
</div>
