<!--
  @hiai-gg/hiai-ui/carousel — Carousel (universal scroll-snap carousel)
  Accepts either typed `items` + `slide` snippet OR arbitrary `children` slides.
  Follows native CSS scroll-snap, axis-only `overscroll-behavior`, polite live-region
  announcements after scroll settles, RTL-aware Arrow/Home/End keyboard controls,
  touch + desktop pointer drag, reduced-motion respect, and focus redirection when
  finite Previous/Next buttons disable.
-->
<script module lang="ts">
	export type CarouselLayout = 'single' | 'peek' | 'cards' | 'story';
</script>

<script lang="ts" generics="T = unknown">
	import type { Snippet } from 'svelte';
	import { onDestroy } from 'svelte';
	import { ChevronLeft, ChevronRight, ChevronUp, ChevronDown, Pause, Play } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';
	import { isEditableTarget } from '../lib/interactions/keyboard.js';
	import CarouselPagination, {
		type CarouselPaginationVariant,
		type CarouselThumb,
	} from './CarouselPagination.svelte';

	interface Props {
		items?: ReadonlyArray<T>;
		slide?: Snippet<[T, number, boolean]>;
		children?: Snippet;
		index?: number;
		onChange?: (index: number) => void;
		layout?: CarouselLayout;
		visibleSlides?: number;
		orientation?: 'horizontal' | 'vertical';
		gap?: string;
		loop?: boolean;
		autoplay?: number;
		slideEffect?: 'none' | 'scale' | 'depth';
		draggable?: boolean;
		controls?: 'overlay' | 'header' | 'bottom' | 'none';
		pagination?: CarouselPaginationVariant | 'none';
		thumbs?: ReadonlyArray<CarouselThumb>;
		title?: string;
		ariaLabel?: string;
		class?: string;
		trackClass?: string;
	}

	let {
		items = [],
		slide,
		children,
		index = $bindable(0),
		onChange,
		layout = 'single',
		visibleSlides = 3,
		orientation = 'horizontal',
		gap = '1rem',
		loop = true,
		autoplay = 0,
		slideEffect = 'scale',
		draggable = true,
		controls = 'overlay',
		pagination = 'dots',
		thumbs = [],
		title,
		ariaLabel = 'Carousel',
		class: className = '',
		trackClass = '',
	}: Props = $props();

	let rootEl = $state<HTMLElement | null>(null);
	let trackEl = $state<HTMLDivElement | null>(null);
	let prevBtnEl = $state<HTMLButtonElement | null>(null);
	let nextBtnEl = $state<HTMLButtonElement | null>(null);

	let slideCount = $state(0);
	let statusMessage = $state('');
	let settledIndex = -1;
	let pendingIndex: number | null = null;
	let scrollRaf = 0;
	let settleTimer: ReturnType<typeof setTimeout> | null = null;
	let userHovered = $state(false);
	let userFocused = $state(false);
	let autoplayPaused = $state(false);
	let prefersReduced = $state(false);
	let dragging = $state(false);

	// Non-reactive pointer drag state
	let dragPointerId: number | null = null;
	let dragStartPos = 0;
	let dragStartScroll = 0;
	let dragMoved = false;

	const isVertical = $derived(orientation === 'vertical');
	const totalSlides = $derived(items.length > 0 ? items.length : slideCount);
	const canPrev = $derived(loop && totalSlides > 1 ? true : index > 0);
	const canNext = $derived(loop && totalSlides > 1 ? true : index < Math.max(0, totalSlides - 1));

	function getSlideNodes(): HTMLElement[] {
		if (!trackEl) return [];
		return Array.from(trackEl.children).filter((el): el is HTMLElement => el instanceof HTMLElement);
	}

	function syncSlideCount() {
		if (!trackEl) return;
		const nodes = getSlideNodes();
		slideCount = nodes.length;
		// Decorate arbitrary `children` slides with accessible slide semantics if missing
		nodes.forEach((el, idx) => {
			if (!el.getAttribute('role')) el.setAttribute('role', 'group');
			if (!el.getAttribute('aria-roledescription')) el.setAttribute('aria-roledescription', 'slide');
			if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', `${idx + 1} of ${nodes.length}`);
		});
	}

	function measureNearestIndex(): number {
		const nodes = getSlideNodes();
		if (!trackEl || nodes.length === 0) return 0;
		const trackRect = trackEl.getBoundingClientRect();
		const trackCenter = isVertical
			? trackRect.top + trackRect.height / 2
			: trackRect.left + trackRect.width / 2;

		let bestIdx = 0;
		let bestDist = Number.POSITIVE_INFINITY;
		for (let i = 0; i < nodes.length; i++) {
			const r = nodes[i].getBoundingClientRect();
			const center = isVertical ? r.top + r.height / 2 : r.left + r.width / 2;
			const dist = Math.abs(center - trackCenter);
			if (dist < bestDist) {
				bestDist = dist;
				bestIdx = i;
			}
		}
		return bestIdx;
	}

	function scrollToSlide(targetIdx: number, behavior: ScrollBehavior = 'smooth') {
		const count = totalSlides;
		if (count <= 0) return;

		const resolved = loop
			? ((targetIdx % count) + count) % count
			: Math.max(0, Math.min(count - 1, targetIdx));

		const effectiveBehavior: ScrollBehavior = prefersReduced ? 'auto' : behavior;
		pendingIndex = resolved;

		if (resolved !== index) {
			index = resolved;
			onChange?.(resolved);
		}

		const nodes = getSlideNodes();
		const target = nodes[resolved];
		if (trackEl && target) {
			if (isVertical) {
				const top = target.offsetTop - (trackEl.clientHeight - target.clientHeight) / 2;
				try {
					trackEl.scrollTo({ top: Math.max(0, top), behavior: effectiveBehavior });
				} catch {
					trackEl.scrollTop = Math.max(0, top);
				}
			} else {
				const left = target.offsetLeft - (trackEl.clientWidth - target.clientWidth) / 2;
				try {
					trackEl.scrollTo({ left: Math.max(0, left), behavior: effectiveBehavior });
				} catch {
					trackEl.scrollLeft = Math.max(0, left);
				}
			}
		}

		if (effectiveBehavior === 'auto') {
			commitSettled(resolved, true);
		} else {
			scheduleSettleFallback();
		}
	}

	function commitSettled(nextIdx: number, announce: boolean) {
		pendingIndex = null;
		const clamped = Math.max(0, Math.min(Math.max(0, totalSlides - 1), nextIdx));
		if (clamped !== index) {
			index = clamped;
			onChange?.(clamped);
		}
		if (announce && clamped !== settledIndex && totalSlides > 0) {
			statusMessage = `Slide ${clamped + 1} of ${totalSlides}`;
		}
		settledIndex = clamped;

		// WCAG focus redirection when a finite edge control becomes disabled while focused
		if (!loop && typeof document !== 'undefined') {
			if (clamped === 0 && document.activeElement === prevBtnEl && nextBtnEl) {
				nextBtnEl.focus();
			} else if (clamped >= totalSlides - 1 && document.activeElement === nextBtnEl && prevBtnEl) {
				prevBtnEl.focus();
			}
		}
	}

	function scheduleSettleFallback() {
		if (settleTimer) clearTimeout(settleTimer);
		settleTimer = setTimeout(() => {
			settleTimer = null;
			const target = pendingIndex !== null ? pendingIndex : measureNearestIndex();
			commitSettled(target, true);
		}, 160);
	}

	function handleScroll() {
		if (pendingIndex !== null) {
			if (settleTimer) scheduleSettleFallback();
			return;
		}
		if (!scrollRaf) {
			scrollRaf = requestAnimationFrame(() => {
				scrollRaf = 0;
				const nearest = measureNearestIndex();
				if (nearest !== index) {
					index = nearest;
					onChange?.(nearest);
				}
			});
		}
		scheduleSettleFallback();
	}

	function handleScrollEnd() {
		if (settleTimer) {
			clearTimeout(settleTimer);
			settleTimer = null;
		}
		const target = pendingIndex !== null ? pendingIndex : measureNearestIndex();
		commitSettled(target, true);
	}

	export function prev() {
		const base = pendingIndex !== null ? pendingIndex : index;
		scrollToSlide(base - 1);
	}

	export function next() {
		const base = pendingIndex !== null ? pendingIndex : index;
		scrollToSlide(base + 1);
	}

	export function goTo(targetIdx: number) {
		scrollToSlide(targetIdx);
	}

	function handleTrackKeyDown(event: KeyboardEvent) {
		if (event.isComposing || isEditableTarget(event.target)) return;
		const target = event.target instanceof HTMLElement ? event.target : null;
		if (target && target !== trackEl && target.closest('button, a, video, audio, [role="slider"]')) {
			return;
		}

		const isRtl =
			typeof window !== 'undefined' && rootEl
				? window.getComputedStyle(rootEl).direction === 'rtl'
				: false;

		if (event.key === 'Home') {
			event.preventDefault();
			scrollToSlide(0);
		} else if (event.key === 'End') {
			event.preventDefault();
			scrollToSlide(totalSlides - 1);
		} else if (!isVertical && event.key === 'ArrowRight') {
			event.preventDefault();
			if (isRtl) prev();
			else next();
		} else if (!isVertical && event.key === 'ArrowLeft') {
			event.preventDefault();
			if (isRtl) next();
			else prev();
		} else if (isVertical && event.key === 'ArrowDown') {
			event.preventDefault();
			next();
		} else if (isVertical && event.key === 'ArrowUp') {
			event.preventDefault();
			prev();
		}
	}

	function onPointerDown(event: PointerEvent) {
		if (!draggable || event.pointerType !== 'mouse' || event.button !== 0 || !trackEl) return;
		if (event.target instanceof HTMLElement && event.target.closest('button, a, input, select, textarea, video, audio')) {
			return;
		}
		dragPointerId = event.pointerId;
		dragStartPos = isVertical ? event.clientY : event.clientX;
		dragStartScroll = isVertical ? trackEl.scrollTop : trackEl.scrollLeft;
		dragMoved = false;
	}

	function onPointerMove(event: PointerEvent) {
		if (dragPointerId === null || event.pointerId !== dragPointerId || !trackEl) return;
		const pos = isVertical ? event.clientY : event.clientX;
		const delta = pos - dragStartPos;
		if (Math.abs(delta) > 8) {
			dragMoved = true;
			dragging = true;
		}
		if (dragging) {
			if (isVertical) trackEl.scrollTop = dragStartScroll - delta;
			else trackEl.scrollLeft = dragStartScroll - delta;
		}
	}

	function onPointerUp(event: PointerEvent) {
		if (dragPointerId === null || event.pointerId !== dragPointerId) return;
		dragPointerId = null;
		if (dragging) {
			dragging = false;
			setTimeout(() => {
				dragMoved = false;
			}, 40);
			const nearest = measureNearestIndex();
			scrollToSlide(nearest);
		}
	}

	function onClickCapture(event: MouseEvent) {
		if (dragMoved) {
			event.preventDefault();
			event.stopPropagation();
			dragMoved = false;
		}
	}

	$effect(() => {
		if (typeof window === 'undefined') return;
		const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
		prefersReduced = Boolean(mq?.matches);
		const onChangeMq = (e: MediaQueryListEvent) => {
			prefersReduced = e.matches;
		};
		mq?.addEventListener?.('change', onChangeMq);
		return () => mq?.removeEventListener?.('change', onChangeMq);
	});

	$effect(() => {
		if (!trackEl) return;
		syncSlideCount();
		if (settledIndex === -1) settledIndex = Math.max(0, Math.min(Math.max(0, slideCount - 1), index));
		const mo = typeof MutationObserver !== 'undefined' ? new MutationObserver(syncSlideCount) : null;
		mo?.observe(trackEl, { childList: true });
		return () => mo?.disconnect();
	});

	// Sync external index changes to scroll position without feedback loops
	$effect(() => {
		const target = index;
		if (!trackEl || pendingIndex !== null) return;
		if (settledIndex === -1 || target === settledIndex) return;
		scrollToSlide(target);
	});

	// Autoplay (pauses on hover, focus-within, hidden document, or prefers-reduced-motion)
	$effect(() => {
		if (!autoplay || autoplay <= 0 || totalSlides <= 1 || autoplayPaused || userHovered || userFocused || prefersReduced) {
			return;
		}
		if (typeof window === 'undefined') return;
		const timer = window.setInterval(() => {
			if (document.hidden) return;
			if (!loop && index >= totalSlides - 1) return;
			next();
		}, autoplay);
		return () => clearInterval(timer);
	});

	onDestroy(() => {
		if (scrollRaf) cancelAnimationFrame(scrollRaf);
		if (settleTimer) clearTimeout(settleTimer);
	});
</script>

<section
	bind:this={rootEl}
	aria-roledescription="carousel"
	aria-label={ariaLabel}
	data-slot="carousel"
	data-layout={layout}
	data-orientation={orientation}
	onpointerenter={() => (userHovered = true)}
	onpointerleave={() => (userHovered = false)}
	onfocusin={() => (userFocused = true)}
	onfocusout={(e) => {
		if (rootEl && e.relatedTarget instanceof Node && rootEl.contains(e.relatedTarget)) return;
		userFocused = false;
	}}
	class={cn('relative flex flex-col gap-3', className)}
>
	{#if title || controls === 'header'}
		<div class="flex items-center justify-between gap-3">
			{#if title}
				<h3 class="text-base font-bold text-foreground sm:text-lg">{title}</h3>
			{:else}
				<div></div>
			{/if}
			{#if controls === 'header' && totalSlides > 1}
				<div class="flex items-center gap-1.5">
					<button
						bind:this={prevBtnEl}
						type="button"
						onclick={prev}
						disabled={!canPrev}
						aria-label="Previous slide"
						data-direction="previous"
						class="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:border-primary hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
						style="touch-action: manipulation;"
					>
						{#if isVertical}
							<ChevronUp class="h-4 w-4" aria-hidden="true" />
						{:else}
							<ChevronLeft class="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
						{/if}
					</button>
					<button
						bind:this={nextBtnEl}
						type="button"
						onclick={next}
						disabled={!canNext}
						aria-label="Next slide"
						data-direction="next"
						class="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:border-primary hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
						style="touch-action: manipulation;"
					>
						{#if isVertical}
							<ChevronDown class="h-4 w-4" aria-hidden="true" />
						{:else}
							<ChevronRight class="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
						{/if}
					</button>
				</div>
			{/if}
		</div>
	{/if}

	<div class="relative">
		{#if controls === 'overlay' && totalSlides > 1}
			<div
				class={cn(
					'pointer-events-none absolute z-10 flex',
					isVertical
						? 'inset-y-2 right-2 flex-col justify-between'
						: 'inset-x-2 top-1/2 -translate-y-1/2 items-center justify-between',
				)}
			>
				<button
					bind:this={prevBtnEl}
					type="button"
					onclick={prev}
					disabled={!canPrev}
					aria-label="Previous slide"
					data-direction="previous"
					class="pointer-events-auto inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--surface-border)] bg-[var(--surface-bg)]/90 text-foreground shadow-md backdrop-blur-md transition-transform hover:scale-105 hover:border-primary disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-9 sm:w-9"
					style="touch-action: manipulation;"
				>
					{#if isVertical}
						<ChevronUp class="h-4 w-4" aria-hidden="true" />
					{:else}
						<ChevronLeft class="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
					{/if}
				</button>
				<button
					bind:this={nextBtnEl}
					type="button"
					onclick={next}
					disabled={!canNext}
					aria-label="Next slide"
					data-direction="next"
					class="pointer-events-auto inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--surface-border)] bg-[var(--surface-bg)]/90 text-foreground shadow-md backdrop-blur-md transition-transform hover:scale-105 hover:border-primary disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-9 sm:w-9"
					style="touch-action: manipulation;"
				>
					{#if isVertical}
						<ChevronDown class="h-4 w-4" aria-hidden="true" />
					{:else}
						<ChevronRight class="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
					{/if}
				</button>
			</div>
		{/if}

		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
		<div
			bind:this={trackEl}
			role="group"
			aria-label="Slides"
			tabindex="0"
			onscroll={handleScroll}
			onscrollend={handleScrollEnd}
			onkeydown={handleTrackKeyDown}
			onpointerdown={onPointerDown}
			onpointermove={onPointerMove}
			onpointerup={onPointerUp}
			onpointercancel={onPointerUp}
			onclickcapture={onClickCapture}
			class={cn(
				'hiai-carousel-track hiai-no-scrollbar rounded-[var(--radius-panel)] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
				isVertical ? 'hiai-carousel-vertical' : 'hiai-carousel-horizontal',
				dragging && 'hiai-carousel-dragging',
				layout === 'peek' && 'hiai-carousel-peek',
				layout === 'cards' && 'hiai-carousel-cards',
				layout === 'story' && 'hiai-carousel-story',
				trackClass,
			)}
			style="--carousel-gap: {gap}; --carousel-cols: {visibleSlides};"
		>
			{#if items.length > 0 && slide}
				{#each items as item, i (i)}
					<div
						role="group"
						aria-roledescription="slide"
						aria-label={`${i + 1} of ${items.length}`}
						data-slide-index={i}
						data-active={i === index ? 'true' : 'false'}
						data-carousel-slide-fx={slideEffect !== 'none' ? slideEffect : undefined}
						class="hiai-carousel-slide"
					>
						{@render slide(item, i, i === index)}
					</div>
				{/each}
			{:else if children}
				{@render children()}
			{/if}
		</div>
	</div>

	{#if autoplay > 0 && totalSlides > 1}
		<div
			class="h-1 w-full overflow-hidden rounded-full bg-muted"
			aria-hidden="true"
		>
			{#key `${index}-${autoplayPaused}`}
				<div
					data-slot="carousel-autoplay-progress"
					data-paused={autoplayPaused || userHovered || userFocused || prefersReduced ? 'true' : 'false'}
					class="hiai-autoplay-progress h-full w-full rounded-full bg-primary"
					style="--hiai-autoplay-ms: {autoplay}ms;"
				></div>
			{/key}
		</div>
	{/if}

	<p class="sr-only" role="status" aria-live="polite">{statusMessage}</p>

	{#if pagination !== 'none' || controls === 'bottom' || (autoplay > 0 && totalSlides > 1)}
		<div class="flex flex-wrap items-center justify-center gap-3">
			{#if pagination !== 'none'}
				<CarouselPagination
					total={totalSlides}
					activeIndex={index}
					onSelect={goTo}
					variant={pagination}
					{thumbs}
					showArrows={controls === 'bottom'}
					{canPrev}
					{canNext}
					onPrev={prev}
					onNext={next}
					showAutoplay={autoplay > 0}
					{autoplayPaused}
					onToggleAutoplay={() => (autoplayPaused = !autoplayPaused)}
				/>
			{:else}
				<div class="flex items-center gap-2">
					{#if controls === 'bottom' && totalSlides > 1}
						<button
							bind:this={prevBtnEl}
							type="button"
							onclick={prev}
							disabled={!canPrev}
							aria-label="Previous slide"
							data-direction="previous"
							class="hiai-btn-motion inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-foreground hover:border-primary hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
							style="touch-action: manipulation;"
						>
							<ChevronLeft class="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
						</button>
						<button
							bind:this={nextBtnEl}
							type="button"
							onclick={next}
							disabled={!canNext}
							aria-label="Next slide"
							data-direction="next"
							class="hiai-btn-motion inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-foreground hover:border-primary hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
							style="touch-action: manipulation;"
						>
							<ChevronRight class="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
						</button>
					{/if}
					{#if autoplay > 0 && totalSlides > 1}
						<button
							type="button"
							onclick={() => (autoplayPaused = !autoplayPaused)}
							aria-label={autoplayPaused ? 'Play autoplay' : 'Pause autoplay'}
							data-slot="carousel-autoplay-toggle"
							class="hiai-btn-motion inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground hover:border-primary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
							style="touch-action: manipulation;"
						>
							{#if autoplayPaused}
								<Play class="h-3.5 w-3.5 translate-x-px" aria-hidden="true" />
							{:else}
								<Pause class="h-3.5 w-3.5" aria-hidden="true" />
							{/if}
						</button>
					{/if}
				</div>
			{/if}
		</div>
	{/if}
</section>

<style>
	.hiai-carousel-track {
		display: flex;
		gap: var(--carousel-gap, 1rem);
		touch-action: pan-y;
	}
	.hiai-carousel-horizontal {
		flex-direction: row;
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		overscroll-behavior-x: contain;
	}
	.hiai-carousel-vertical {
		flex-direction: column;
		overflow-y: auto;
		scroll-snap-type: y mandatory;
		overscroll-behavior-y: contain;
		max-height: 440px;
		touch-action: pan-x;
	}
	@media (prefers-reduced-motion: no-preference) {
		.hiai-carousel-track:not(.hiai-carousel-dragging) {
			scroll-behavior: smooth;
		}
	}
	.hiai-carousel-dragging {
		scroll-snap-type: none;
		cursor: grabbing;
		user-select: none;
	}
	.hiai-carousel-track > :global(*) {
		flex: 0 0 100%;
		min-width: 0;
		scroll-snap-align: center;
	}
	.hiai-carousel-peek > :global(*) {
		flex: 0 0 86%;
		scroll-snap-align: center;
	}
	@media (min-width: 640px) {
		.hiai-carousel-peek > :global(*) {
			flex: 0 0 78%;
		}
	}
	.hiai-carousel-cards > :global(*) {
		flex: 0 0 88%;
		scroll-snap-align: start;
	}
	@media (min-width: 640px) {
		.hiai-carousel-cards > :global(*) {
			flex: 0 0 calc((100% - var(--carousel-gap, 1rem)) / 2);
		}
	}
	@media (min-width: 1024px) {
		.hiai-carousel-cards > :global(*) {
			flex: 0 0 calc((100% - (var(--carousel-cols, 3) - 1) * var(--carousel-gap, 1rem)) / var(--carousel-cols, 3));
		}
	}
	.hiai-carousel-story > :global(*) {
		flex: 0 0 78%;
		scroll-snap-align: center;
	}
	@media (min-width: 640px) {
		.hiai-carousel-story > :global(*) {
			flex: 0 0 280px;
		}
	}
</style>
