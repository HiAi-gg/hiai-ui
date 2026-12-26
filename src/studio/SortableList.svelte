<!--
  @hiai-gg/hiai-ui/studio — SortableList
  DocsMint-style drag-and-drop + keyboard + button reorderable list for Studio sections.
  Supports:
  - Pointer drag (mouse & touch) with 4px movement threshold, elevated ghost card,
    dimmed source slot, 2px primary drop indicator bar with endpoint dots, and flip animation
  - Keyboard reorder (Space/Enter grab on handle, ArrowUp/ArrowDown move, Escape cancel)
  - Touch-friendly Move Up / Move Down buttons
-->
<script lang="ts">
	import { flip } from 'svelte/animate';
	import { ArrowDown, ArrowUp, Eye, EyeOff, GripVertical } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';
	import { computeDropIndex, reorderList } from '../lib/interactions/sortable.js';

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

	let listEl = $state<HTMLDivElement | null>(null);
	let grabbedId = $state<string | null>(null);
	let liveMsg = $state('');

	// Pointer drag state
	let dragIndex = $state<number | null>(null);
	let dropIndex = $state<number | null>(null);
	let draggingActive = $state(false);
	let ghostPos = $state({ x: 0, y: 0, width: 240 });
	let pointerId: number | null = null;
	let startX = 0;
	let startY = 0;
	let grabOffsetX = 0;
	let grabOffsetY = 0;

	const draggedItem = $derived(dragIndex !== null && items[dragIndex] ? items[dragIndex] : null);

	function commitMove(from: number, to: number) {
		const next = reorderList(items, from, to);
		if (next === items) return;
		const moved = items[from];
		items = next;
		onReorder?.(next);
		if (moved) {
			liveMsg = `Moved ${moved.label} to position ${to + 1} of ${next.length}.`;
		}
	}

	function move(index: number, delta: number) {
		const nextIdx = index + delta;
		if (nextIdx < 0 || nextIdx >= items.length) return;
		commitMove(index, nextIdx);
	}

	function cancelPointerDrag() {
		dragIndex = null;
		dropIndex = null;
		draggingActive = false;
		pointerId = null;
	}

	function startPointerDrag(e: PointerEvent, index: number, rowEl: HTMLElement | null) {
		if (e.pointerType === 'mouse' && e.button !== 0) return;
		// Allow dragging from grip handle or row background, never from action buttons
		if (e.target instanceof Element && e.target.closest('button:not([data-reorder-handle])')) {
			return;
		}
		if (rowEl && typeof rowEl.setPointerCapture === 'function') {
			try {
				rowEl.setPointerCapture(e.pointerId);
			} catch {
				// synthetic events in tests may not support capture
			}
		}
		const rect = rowEl?.getBoundingClientRect();
		pointerId = e.pointerId;
		dragIndex = index;
		dropIndex = index;
		draggingActive = false;
		startX = e.clientX;
		startY = e.clientY;
		grabOffsetX = rect ? e.clientX - rect.left : 20;
		grabOffsetY = rect ? e.clientY - rect.top : 20;
		ghostPos = {
			x: e.clientX - grabOffsetX,
			y: e.clientY - grabOffsetY,
			width: rect?.width ?? 240,
		};
	}

	function onPointerMove(e: PointerEvent) {
		if (dragIndex === null || pointerId !== e.pointerId) return;
		const dist = Math.hypot(e.clientX - startX, e.clientY - startY);
		if (!draggingActive && dist >= 4) {
			draggingActive = true;
		}
		if (!draggingActive) return;
		ghostPos = {
			x: e.clientX - grabOffsetX,
			y: e.clientY - grabOffsetY,
			width: ghostPos.width,
		};
		if (listEl) {
			const rowNodes = Array.from(listEl.querySelectorAll<HTMLElement>('[data-sortable-row]'));
			const rects = rowNodes.map((n) => {
				const r = n.getBoundingClientRect();
				return { top: r.top, height: r.height };
			});
			dropIndex = computeDropIndex(rects, e.clientY);
		}
	}

	function onPointerUp(e: PointerEvent) {
		if (dragIndex === null || pointerId !== e.pointerId) return;
		if (draggingActive && dropIndex !== null) {
			const target = dropIndex > dragIndex ? dropIndex - 1 : dropIndex;
			if (target !== dragIndex) {
				commitMove(dragIndex, target);
			}
		}
		cancelPointerDrag();
	}

	function handleKeyDown(e: KeyboardEvent, index: number, item: SortableSectionItem) {
		if (e.key === ' ' || e.key === 'Enter') {
			e.preventDefault();
			if (grabbedId === item.id) {
				grabbedId = null;
				liveMsg = `Dropped ${item.label} at position ${index + 1}.`;
			} else {
				grabbedId = item.id;
				liveMsg = `Grabbed ${item.label}. Use Arrow Up or Down to reorder, Escape to cancel.`;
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

	function handleWindowKey(e: KeyboardEvent) {
		if (e.key === 'Escape' && draggingActive) {
			e.preventDefault();
			cancelPointerDrag();
			liveMsg = 'Drag reordering cancelled.';
		}
	}
</script>

<svelte:window onkeydown={handleWindowKey} />

<div
	bind:this={listEl}
	class={cn('relative space-y-1.5', draggingActive && 'select-none cursor-grabbing', className)}
	data-slot="studio-sortable-list"
	data-dragging={draggingActive ? 'true' : undefined}
	role="list"
>
	<div class="sr-only" aria-live="polite">{liveMsg}</div>
	{#each items as item, idx (item.id)}
		{@const active = selectedId === item.id}
		{@const grabbed = grabbedId === item.id}
		{@const isSource = draggingActive && dragIndex === idx}
		{@const showBefore = draggingActive && dropIndex === idx && dragIndex !== idx && dragIndex !== idx - 1}
		{@const showAfter =
			draggingActive &&
			idx === items.length - 1 &&
			dropIndex === items.length &&
			dragIndex !== items.length - 1}
		<div animate:flip={{ duration: 180 }} class="relative">
			{#if showBefore}
				<div
					data-slot="sortable-drop-indicator"
					aria-hidden="true"
					class="pointer-events-none absolute -top-[4px] inset-x-1 z-10 flex items-center"
				>
					<span class="h-2 w-2 rounded-full bg-primary shadow-sm"></span>
					<span class="h-0.5 flex-1 rounded-full bg-primary"></span>
					<span class="h-2 w-2 rounded-full bg-primary shadow-sm"></span>
				</div>
			{/if}

			<div
				role="listitem"
				data-sortable-row={item.id}
				onpointerdown={(e) => startPointerDrag(e, idx, e.currentTarget as HTMLElement)}
				onpointermove={onPointerMove}
				onpointerup={onPointerUp}
				onpointercancel={cancelPointerDrag}
				class={cn(
					'flex items-center gap-2 rounded-[var(--radius-control)] border px-2.5 py-2 text-xs transition-all',
					isSource
						? 'border-dashed border-primary/60 bg-accent/30 opacity-45'
						: grabbed
							? 'border-primary bg-accent ring-2 ring-ring'
							: active
								? 'border-primary/70 bg-accent/60'
								: 'border-border bg-card hover:border-primary/40',
					item.visible === false && !isSource && 'opacity-55',
				)}
				style="touch-action: none;"
			>
				<button
					type="button"
					data-reorder-handle=""
					aria-label={`Reorder ${item.label}`}
					aria-pressed={grabbed}
					onkeydown={(e) => handleKeyDown(e, idx, item)}
					class={cn(
						'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground',
						isSource ? 'cursor-grabbing' : 'cursor-grab',
					)}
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

			{#if showAfter}
				<div
					data-slot="sortable-drop-indicator"
					aria-hidden="true"
					class="pointer-events-none absolute -bottom-[4px] inset-x-1 z-10 flex items-center"
				>
					<span class="h-2 w-2 rounded-full bg-primary shadow-sm"></span>
					<span class="h-0.5 flex-1 rounded-full bg-primary"></span>
					<span class="h-2 w-2 rounded-full bg-primary shadow-sm"></span>
				</div>
			{/if}
		</div>
	{/each}
</div>

{#if draggingActive && draggedItem}
	<div
		aria-hidden="true"
		data-slot="sortable-drag-ghost"
		class="hiai-popover-surface pointer-events-none fixed z-[120] flex items-center gap-2 rounded-[var(--radius-control)] border-2 border-primary bg-card px-2.5 py-2 text-xs shadow-2xl opacity-95"
		style="left: {ghostPos.x}px; top: {ghostPos.y}px; width: {ghostPos.width}px; transform: rotate(1deg) scale(1.02);"
	>
		<GripVertical class="h-3.5 w-3.5 shrink-0 text-primary" />
		<div class="min-w-0 flex-1">
			<div class="truncate font-semibold text-foreground">{draggedItem.label}</div>
			<div class="font-mono text-[10px] text-muted-foreground">{draggedItem.type}</div>
		</div>
	</div>
{/if}
