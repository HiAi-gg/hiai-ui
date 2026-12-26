<!--
  @hiai-gg/hiai-ui/hotspot — HotspotImage
  Accessible interactive hotspot collection with:
  - Normalized 0..1 coordinates respecting object-fit cover/contain & natural aspect ratio
  - 44×44px accessible hit targets synchronized 1:1 with a keyboard/screen-reader item list
  - Off-frame indicator when crop hides a pin (still selectable from list)
  - Photo-replacement verification banner (`imageVersion !== hotspotsVerifiedVersion`)
  - Broken-image graceful fallback to text links
  - Optional editor mode (click/tap to place, drag or Arrow keys to move selected pin)
  - Focus restoration from detail panel/sheet back to the selected pin/list button
-->
<script lang="ts">
	import { AlertTriangle, CheckCircle2, ExternalLink, GripVertical, MapPin, X } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';
	import { computeDropIndex, reorderList } from '../lib/interactions/sortable.js';

	export interface HotspotItem {
		id: string;
		variantId?: string | null;
		label: string;
		subtitle?: string;
		priceLabel?: string;
		href?: string;
		unavailable?: boolean;
		x: number;
		y: number;
		note?: string;
	}

	interface Props {
		src: string;
		alt: string;
		items: HotspotItem[];
		imageVersion?: number;
		hotspotsVerifiedVersion?: number;
		objectFit?: 'cover' | 'contain';
		aspectClass?: string;
		editable?: boolean;
		selectedItemId?: string | null;
		onSelect?: (item: HotspotItem | null) => void;
		onHotspotChange?: (itemId: string, coords: { x: number; y: number }) => void;
		onReorder?: (items: HotspotItem[]) => void;
		onConfirmPositions?: (version: number) => void;
		class?: string;
	}

	let {
		src,
		alt,
		items = $bindable<HotspotItem[]>([]),
		imageVersion = 1,
		hotspotsVerifiedVersion = 1,
		objectFit = 'cover',
		aspectClass = 'aspect-[4/5] sm:aspect-[16/10]',
		editable = false,
		selectedItemId = $bindable<string | null>(null),
		onSelect,
		onHotspotChange,
		onReorder,
		onConfirmPositions,
		class: className = '',
	}: Props = $props();

	let stageEl = $state<HTMLDivElement | null>(null);
	let imgEl = $state<HTMLImageElement | null>(null);
	let broken = $state(false);
	let stageW = $state(0);
	let stageH = $state(0);
	let natW = $state(0);
	let natH = $state(0);
	let lastTriggerEl: HTMLElement | null = null;
	let draggingId = $state<string | null>(null);

	// List drag-reorder state (when editable)
	let listEl = $state<HTMLUListElement | null>(null);
	let listDragIdx = $state<number | null>(null);
	let listDropIdx = $state<number | null>(null);
	let listDraggingActive = $state(false);
	let listGhostPos = $state({ x: 0, y: 0, width: 240 });
	let listPointerId: number | null = null;
	let listStartX = 0;
	let listStartY = 0;
	let listGrabOffsetX = 0;
	let listGrabOffsetY = 0;
	let suppressListClick = false;

	const listDraggedItem = $derived(listDragIdx !== null && items[listDragIdx] ? items[listDragIdx] : null);

	function cancelListDrag() {
		listDragIdx = null;
		listDropIdx = null;
		listDraggingActive = false;
		listPointerId = null;
	}

	function onListRowDown(e: PointerEvent, idx: number, rowEl: HTMLElement | null) {
		if (!editable || (e.pointerType === 'mouse' && e.button !== 0)) return;
		e.stopPropagation();
		const rect = rowEl?.getBoundingClientRect();
		const listRect = listEl?.getBoundingClientRect();
		listPointerId = e.pointerId;
		listDragIdx = idx;
		listDropIdx = idx;
		listDraggingActive = false;
		listStartX = e.clientX;
		listStartY = e.clientY;
		listGrabOffsetX = rect ? e.clientX - rect.left : 20;
		listGrabOffsetY = rect ? e.clientY - rect.top : 20;
		listGhostPos = {
			x: rect && listRect ? rect.left - listRect.left : 0,
			y: rect && listRect ? rect.top - listRect.top : 0,
			width: rect?.width ?? 240,
		};
	}

	function handleWindowPointerMove(e: PointerEvent) {
		if (editable && draggingId) {
			const coords = clientToNormalized(e.clientX, e.clientY);
			if (coords) updateCoords(draggingId, coords);
		}
		if (listDragIdx === null || (listPointerId !== null && e.pointerId !== listPointerId)) return;
		const dist = Math.hypot(e.clientX - listStartX, e.clientY - listStartY);
		if (!listDraggingActive && dist >= 4) {
			listDraggingActive = true;
			suppressListClick = true;
			window.getSelection?.()?.removeAllRanges?.();
		}
		if (!listDraggingActive || !listEl) return;
		const listRect = listEl.getBoundingClientRect();
		listGhostPos = {
			x: e.clientX - listRect.left - listGrabOffsetX,
			y: e.clientY - listRect.top - listGrabOffsetY,
			width: listGhostPos.width,
		};
		const rows = Array.from(listEl.querySelectorAll<HTMLElement>('[data-hotspot-list-row]')).map((el) => {
			const r = el.getBoundingClientRect();
			return { top: r.top, height: r.height };
		});
		listDropIdx = computeDropIndex(rows, e.clientY);
	}

	function handleWindowPointerUp(e: PointerEvent) {
		if (draggingId) draggingId = null;
		if (listDragIdx === null || (listPointerId !== null && e.pointerId !== listPointerId)) return;
		const wasDragging = listDraggingActive;
		if (wasDragging && listDropIdx !== null) {
			const target = listDropIdx > listDragIdx ? listDropIdx - 1 : listDropIdx;
			if (target !== listDragIdx) {
				const next = reorderList(items, listDragIdx, target);
				items = next;
				onReorder?.(next);
			}
		}
		cancelListDrag();
		if (wasDragging) {
			setTimeout(() => {
				suppressListClick = false;
			}, 0);
		}
	}

	function handleWindowPointerCancel() {
		draggingId = null;
		cancelListDrag();
	}

	$effect(() => {
		void src;
		broken = false;
	});

	$effect(() => {
		if (!stageEl || typeof ResizeObserver === 'undefined') return;
		const ro = new ResizeObserver((entries) => {
			const rect = entries[0]?.contentRect;
			if (!rect) return;
			stageW = rect.width;
			stageH = rect.height;
		});
		ro.observe(stageEl);
		return () => ro.disconnect();
	});

	const needsVerification = $derived(
		items.length > 0 && hotspotsVerifiedVersion !== imageVersion,
	);

	/** Maps normalized 0..1 coordinates on the source image to stage percentages + crop visibility. */
	const mappedRect = $derived.by(() => {
		if (stageW <= 0 || stageH <= 0 || natW <= 0 || natH <= 0) {
			return { left: 0, top: 0, width: 100, height: 100 };
		}
		const stageAspect = stageW / stageH;
		const imgAspect = natW / natH;
		if (objectFit === 'contain') {
			if (imgAspect > stageAspect) {
				const hPct = (stageAspect / imgAspect) * 100;
				return { left: 0, top: (100 - hPct) / 2, width: 100, height: hPct };
			}
			const wPct = (imgAspect / stageAspect) * 100;
			return { left: (100 - wPct) / 2, top: 0, width: wPct, height: 100 };
		}
		// cover
		if (imgAspect > stageAspect) {
			const wPct = (imgAspect / stageAspect) * 100;
			return { left: (100 - wPct) / 2, top: 0, width: wPct, height: 100 };
		}
		const hPct = (stageAspect / imgAspect) * 100;
		return { left: 0, top: (100 - hPct) / 2, width: 100, height: hPct };
	});

	const projectedItems = $derived(
		items.map((item, idx) => {
			const px = mappedRect.left + item.x * mappedRect.width;
			const py = mappedRect.top + item.y * mappedRect.height;
			const offFrame = px < 0 || px > 100 || py < 0 || py > 100;
			return { item, idx, px, py, offFrame };
		}),
	);

	const activeItem = $derived(items.find((it) => it.id === selectedItemId) ?? null);

	function clamp01(n: number): number {
		return Math.max(0, Math.min(1, Number(n.toFixed(4))));
	}

	function selectItem(item: HotspotItem, trigger?: EventTarget | null) {
		if (trigger instanceof HTMLElement) lastTriggerEl = trigger;
		selectedItemId = item.id;
		onSelect?.(item);
	}

	function closeDetail() {
		selectedItemId = null;
		onSelect?.(null);
		queueMicrotask(() => lastTriggerEl?.focus());
	}

	function clientToNormalized(clientX: number, clientY: number): { x: number; y: number } | null {
		if (!stageEl) return null;
		const r = stageEl.getBoundingClientRect();
		if (r.width <= 0 || r.height <= 0) return null;
		const pctX = ((clientX - r.left) / r.width) * 100;
		const pctY = ((clientY - r.top) / r.height) * 100;
		return {
			x: clamp01((pctX - mappedRect.left) / mappedRect.width),
			y: clamp01((pctY - mappedRect.top) / mappedRect.height),
		};
	}

	function updateCoords(itemId: string, coords: { x: number; y: number }) {
		items = items.map((it) => (it.id === itemId ? { ...it, x: coords.x, y: coords.y } : it));
		onHotspotChange?.(itemId, coords);
	}

	function handleStageClick(e: MouseEvent) {
		if (!editable || !selectedItemId) return;
		if (e.target instanceof Element && e.target.closest('[data-hotspot-pin]')) return;
		const coords = clientToNormalized(e.clientX, e.clientY);
		if (coords) updateCoords(selectedItemId, coords);
	}

	function handlePinKeyDown(e: KeyboardEvent, item: HotspotItem) {
		if (e.key === 'Escape' && selectedItemId) {
			e.preventDefault();
			closeDetail();
			return;
		}
		if (!editable) return;
		const step = e.shiftKey ? 0.05 : 0.01;
		if (e.key === 'ArrowLeft') { e.preventDefault(); updateCoords(item.id, { x: clamp01(item.x - step), y: item.y }); }
		else if (e.key === 'ArrowRight') { e.preventDefault(); updateCoords(item.id, { x: clamp01(item.x + step), y: item.y }); }
		else if (e.key === 'ArrowUp') { e.preventDefault(); updateCoords(item.id, { x: item.x, y: clamp01(item.y - step) }); }
		else if (e.key === 'ArrowDown') { e.preventDefault(); updateCoords(item.id, { x: item.x, y: clamp01(item.y + step) }); }
	}
	function handleGlobalEscape(e: KeyboardEvent) {
		if (e.key === 'Escape' && listDraggingActive) {
			e.preventDefault();
			cancelListDrag();
			setTimeout(() => {
				suppressListClick = false;
			}, 0);
			return;
		}
		if (e.key === 'Escape' && selectedItemId) {
			e.preventDefault();
			closeDetail();
		}
	}
</script>

<svelte:window
	onpointermove={handleWindowPointerMove}
	onpointerup={handleWindowPointerUp}
	onpointercancel={handleWindowPointerCancel}
	onkeydown={handleGlobalEscape}
/>

<div class={cn('space-y-3', className)} data-slot="hotspot-collection">
	{#if needsVerification}
		<div
			role="alert"
			data-slot="hotspot-verify-banner"
			class="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] border border-warning/50 bg-warning/10 px-3.5 py-2.5 text-xs text-foreground"
		>
			<div class="flex items-center gap-2">
				<AlertTriangle class="h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
				<span>
					<strong>Needs position verification</strong> — Photo updated to v{imageVersion} (pins verified on v{hotspotsVerifiedVersion}).
				</span>
			</div>
			{#if onConfirmPositions}
				<button
					type="button"
					onclick={() => onConfirmPositions?.(imageVersion)}
					class="inline-flex items-center gap-1 rounded-[var(--radius-control)] bg-primary px-2.5 py-1 text-[11px] font-semibold text-primary-foreground"
				>
					<CheckCircle2 class="h-3.5 w-3.5" aria-hidden="true" />
					<span>Confirm positions</span>
				</button>
			{/if}
		</div>
	{/if}

	<div class="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(240px,1fr)]">
		<!-- Image Stage -->
		{#if broken}
			<div
				class="flex flex-col items-center justify-center gap-2 rounded-[var(--radius-card)] border border-dashed border-border bg-muted/40 p-6 text-center text-xs text-muted-foreground"
				data-slot="hotspot-broken-fallback"
			>
				<MapPin class="h-6 w-6 opacity-60" aria-hidden="true" />
				<p class="font-medium text-foreground">Image unavailable</p>
				<p>All {items.length} tagged items remain accessible in the list below.</p>
			</div>
		{:else}
			<!-- svelte-ignore a11y_no_static_element_interactions -->
			<!-- svelte-ignore a11y_click_events_have_key_events -->
			<div
				bind:this={stageEl}
				onclick={handleStageClick}
				class={cn(
					'relative w-full overflow-hidden rounded-[var(--radius-card)] border border-border bg-muted select-none',
					aspectClass,
					editable && selectedItemId && 'cursor-crosshair',
				)}
				data-slot="hotspot-stage"
			>
				<img
					bind:this={imgEl}
					{src}
					{alt}
					onload={() => {
						natW = imgEl?.naturalWidth ?? 0;
						natH = imgEl?.naturalHeight ?? 0;
					}}
					onerror={() => (broken = true)}
					draggable="false"
					class={cn('h-full w-full', objectFit === 'contain' ? 'object-contain' : 'object-cover')}
				/>

				{#each projectedItems as p (p.item.id)}
					{#if !p.offFrame}
						{@const active = selectedItemId === p.item.id}
						<button
							type="button"
							data-hotspot-pin={p.item.id}
							data-item-id={p.item.id}
							data-variant-id={p.item.variantId ?? undefined}
							aria-label={`${p.idx + 1}. ${p.item.label}${editable ? ' (arrow keys to move)' : ''}`}
							aria-pressed={active}
							onclick={(e) => { e.stopPropagation(); selectItem(p.item, e.currentTarget); }}
							onpointerdown={(e) => {
								if (!editable) return;
								e.stopPropagation();
								selectedItemId = p.item.id;
								draggingId = p.item.id;
							}}
							onkeydown={(e) => handlePinKeyDown(e, p.item)}
							class="group absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
							style="left: {p.px}%; top: {p.py}%; touch-action: {editable ? 'none' : 'manipulation'};"
						>
							<span
								class={cn(
									'flex h-7 w-7 items-center justify-center rounded-full border-2 text-[11px] font-bold shadow-md transition-transform',
									active
										? 'scale-110 border-background bg-primary text-primary-foreground'
										: 'border-background bg-background/90 text-foreground group-hover:scale-105',
								)}
							>
								{p.idx + 1}
							</span>
						</button>
					{/if}
				{/each}
			</div>
		{/if}

		<!-- Synchronized Accessible Item List & Detail -->
		<div class="flex flex-col gap-3">
			<ul bind:this={listEl} class={cn('relative space-y-1.5', listDraggingActive && 'select-none cursor-grabbing')} aria-label="Items in this collection" data-slot="hotspot-list" data-dragging={listDraggingActive ? 'true' : undefined}>
				{#each projectedItems as p (p.item.id)}
					{@const active = selectedItemId === p.item.id}
					{@const isListDragging = listDraggingActive && listDragIdx === p.idx}
					{@const showDropBefore = listDraggingActive && listDropIdx === p.idx && listDragIdx !== p.idx && listDragIdx !== p.idx - 1}
					{@const showDropAfter =
						listDraggingActive &&
						p.idx === items.length - 1 &&
						listDropIdx === items.length &&
						listDragIdx !== items.length - 1}
					<li
						data-hotspot-list-row={p.item.id}
						class="relative"
					>
						{#if showDropBefore}
							<div data-slot="hotspot-drop-indicator" aria-hidden="true" class="pointer-events-none absolute -top-[4px] inset-x-1 z-10 flex items-center">
								<span class="h-2 w-2 rounded-full bg-primary shadow-sm"></span>
								<span class="h-0.5 flex-1 rounded-full bg-primary"></span>
								<span class="h-2 w-2 rounded-full bg-primary shadow-sm"></span>
							</div>
						{/if}
						<!-- svelte-ignore a11y_no_static_element_interactions -->
						<div
							onpointerdown={(e) => {
								if (!editable) return;
								onListRowDown(e, p.idx, e.currentTarget.closest('[data-hotspot-list-row]') as HTMLElement | null);
							}}
							ondragstart={(e) => e.preventDefault()}
							class={cn(
								'flex items-center gap-1',
								editable && (listDraggingActive ? 'select-none cursor-grabbing' : 'select-none cursor-grab'),
								isListDragging && 'opacity-45',
							)}
							style={editable ? 'touch-action: none;' : undefined}
						>
							{#if editable}
								<button
									type="button"
									aria-label={`Drag to reorder ${p.item.label}`}
									class={cn(
										'inline-flex h-9 w-6 shrink-0 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground',
										listDraggingActive ? 'cursor-grabbing' : 'cursor-grab',
									)}
									style="touch-action: none;"
								>
									<GripVertical class="h-3.5 w-3.5" aria-hidden="true" />
								</button>
							{/if}
							<button
								type="button"
								data-item-id={p.item.id}
								data-variant-id={p.item.variantId ?? undefined}
								aria-pressed={active}
								onclick={(e) => {
									if (suppressListClick) return;
									selectItem(p.item, e.currentTarget);
								}}
								class={cn(
									'flex w-full min-w-0 flex-1 items-center justify-between gap-2 rounded-[var(--radius-control)] border px-3 py-2 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
									editable && (listDraggingActive ? 'cursor-grabbing' : 'cursor-grab'),
									active
										? 'border-primary bg-accent text-accent-foreground'
										: 'border-border bg-card text-foreground hover:border-primary/60',
								)}
							>
								<span class="flex min-w-0 items-center gap-2.5">
									<span class="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/15 font-mono text-[10px] font-bold text-primary">
										{p.idx + 1}
									</span>
									<span class="min-w-0">
										<span class="block truncate font-semibold">{p.item.label}</span>
										{#if p.offFrame}
											<span class="block text-[10px] text-warning">Off-frame in current crop</span>
										{:else if p.item.subtitle}
											<span class="block truncate text-[10px] text-muted-foreground">{p.item.subtitle}</span>
										{/if}
									</span>
								</span>
								{#if p.item.priceLabel}
									<span class="shrink-0 font-mono text-[11px] font-semibold tabular-nums">{p.item.priceLabel}</span>
								{/if}
							</button>
						</div>
						{#if showDropAfter}
							<div data-slot="hotspot-drop-indicator" aria-hidden="true" class="pointer-events-none absolute -bottom-[4px] inset-x-1 z-10 flex items-center">
								<span class="h-2 w-2 rounded-full bg-primary shadow-sm"></span>
								<span class="h-0.5 flex-1 rounded-full bg-primary"></span>
								<span class="h-2 w-2 rounded-full bg-primary shadow-sm"></span>
							</div>
						{/if}
					</li>
				{/each}
				{#if listDraggingActive && listDraggedItem}
					<li
						aria-hidden="true"
						data-slot="hotspot-drag-ghost"
						class="hiai-popover-surface pointer-events-none absolute z-30 flex items-center justify-between gap-2 rounded-[var(--radius-control)] border-2 border-primary bg-card px-3 py-2 text-xs shadow-2xl opacity-95"
						style="left: {listGhostPos.x}px; top: {listGhostPos.y}px; width: {listGhostPos.width}px; transform: rotate(1deg) scale(1.02);"
					>
						<span class="flex min-w-0 items-center gap-2">
							<GripVertical class="h-3.5 w-3.5 shrink-0 text-primary" />
							<span class="truncate font-semibold text-foreground">{listDraggedItem.label}</span>
						</span>
						{#if listDraggedItem.priceLabel}
							<span class="shrink-0 font-mono text-[11px] font-semibold tabular-nums">{listDraggedItem.priceLabel}</span>
						{/if}
					</li>
				{/if}
			</ul>

			{#if activeItem}
				<div
					role="region"
					aria-label={`Details for ${activeItem.label}`}
					data-slot="hotspot-detail"
					class="hiai-surface space-y-2 p-3.5 text-xs"
				>
					<div class="flex items-start justify-between gap-2">
						<div>
							<div class="text-sm font-bold text-foreground">{activeItem.label}</div>
							{#if activeItem.variantId}
								<div class="font-mono text-[10px] text-muted-foreground">Variant: {activeItem.variantId}</div>
							{/if}
						</div>
						<button
							type="button"
							onclick={closeDetail}
							aria-label="Close item details"
							class="inline-flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
						>
							<X class="h-3.5 w-3.5" aria-hidden="true" />
						</button>
					</div>
					{#if activeItem.note}
						<p class="text-muted-foreground">{activeItem.note}</p>
					{/if}
					{#if activeItem.priceLabel}
						<div class="font-mono text-sm font-bold text-foreground">{activeItem.priceLabel}</div>
					{/if}
					{#if editable}
						<div class="font-mono text-[10px] text-muted-foreground tabular-nums">
							Coords: x={activeItem.x.toFixed(3)}, y={activeItem.y.toFixed(3)} · Use arrows (Shift for 5%) or click photo to move.
						</div>
					{/if}
					{#if activeItem.unavailable}
						<div class="rounded-[var(--radius-control)] border border-border bg-muted px-2.5 py-1.5 text-[11px] text-muted-foreground">
							Offer unavailable for this market.
						</div>
					{:else if activeItem.href}
						<a
							href={activeItem.href}
							class="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] bg-primary px-3 py-1.5 text-[11px] font-semibold text-primary-foreground hover:opacity-90"
						>
							<span>View item</span>
							<ExternalLink class="h-3 w-3" aria-hidden="true" />
						</a>
					{/if}
				</div>
			{/if}
		</div>
	</div>
</div>
