<!--
  @hiai-gg/hiai-ui/carousel — CarouselPagination
  5 accessible indicator variants: dots, bars, fraction, numbers, thumbs.
  Complies with WCAG 1.4.1 (active state never color-only) and WCAG 2.5.8 (≥28px hit targets).
-->
<script lang="ts">
	import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';

	export type CarouselPaginationVariant = 'dots' | 'bars' | 'fraction' | 'numbers' | 'thumbs';

	export interface CarouselThumb {
		label: string;
		src?: string;
		gradient?: string;
		badge?: string;
	}

	interface Props {
		total: number;
		activeIndex: number;
		onSelect: (index: number) => void;
		variant?: CarouselPaginationVariant;
		thumbs?: ReadonlyArray<CarouselThumb>;
		showArrows?: boolean;
		canPrev?: boolean;
		canNext?: boolean;
		onPrev?: () => void;
		onNext?: () => void;
		showAutoplay?: boolean;
		autoplayPaused?: boolean;
		onToggleAutoplay?: () => void;
		ariaLabel?: string;
		class?: string;
	}

	let {
		total,
		activeIndex,
		onSelect,
		variant = 'dots',
		thumbs = [],
		showArrows = false,
		canPrev = true,
		canNext = true,
		onPrev,
		onNext,
		showAutoplay = false,
		autoplayPaused = false,
		onToggleAutoplay,
		ariaLabel = 'Choose a slide',
		class: className = '',
	}: Props = $props();

	let thumbStripEl = $state<HTMLDivElement | null>(null);
	const thumbBtns = new Map<number, HTMLElement>();

	function registerThumb(node: HTMLElement, idx: number) {
		thumbBtns.set(idx, node);
		return {
			destroy() {
				thumbBtns.delete(idx);
			},
		};
	}

	$effect(() => {
		if (variant !== 'thumbs' || !thumbStripEl) return;
		const activeEl = thumbBtns.get(activeIndex);
		if (!activeEl) return;
		const target = activeEl.offsetLeft + activeEl.offsetWidth / 2 - thumbStripEl.clientWidth / 2;
		try {
			thumbStripEl.scrollTo({ left: Math.max(0, target), behavior: 'smooth' });
		} catch {
			thumbStripEl.scrollLeft = Math.max(0, target);
		}
	});

	const safeTotal = $derived(Math.max(0, total));
	const safeIndex = $derived(Math.max(0, Math.min(Math.max(0, safeTotal - 1), activeIndex)));
	const pct = $derived(safeTotal > 0 ? ((safeIndex + 1) / safeTotal) * 100 : 0);
	const pad2 = (n: number) => String(n).padStart(2, '0');
</script>

{#if safeTotal > 1}
	<nav
		aria-label={ariaLabel}
		data-slot="carousel-pagination"
		data-variant={variant}
		class={cn('flex items-center justify-center gap-2', className)}
	>
		{#if showArrows && onPrev}
			<button
				type="button"
				onclick={onPrev}
				disabled={!canPrev}
				aria-label="Previous slide"
				data-direction="previous"
				class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:border-primary hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
				style="touch-action: manipulation;"
			>
				<ChevronLeft class="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
			</button>
		{/if}

		{#if variant === 'dots'}
			<div class="flex flex-wrap items-center justify-center gap-0.5">
				{#each Array(safeTotal) as _, i (i)}
					{@const active = i === safeIndex}
					<button
						type="button"
						onclick={() => onSelect(i)}
						aria-label={`Go to slide ${i + 1}`}
						aria-current={active ? 'true' : undefined}
						class="group inline-flex h-7 min-w-7 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
						style="touch-action: manipulation;"
					>
						<span
							class={cn(
								'block h-2 rounded-full transition-all duration-200',
								active
									? 'w-6 border border-primary bg-primary'
									: 'w-2 border border-foreground/30 bg-foreground/20 group-hover:bg-foreground/45',
							)}
						></span>
					</button>
				{/each}
			</div>
		{:else if variant === 'bars'}
			<div class="flex w-full max-w-sm items-center gap-1.5">
				{#each Array(safeTotal) as _, i (i)}
					{@const active = i === safeIndex}
					{@const passed = i < safeIndex}
					<button
						type="button"
						onclick={() => onSelect(i)}
						aria-label={`Go to slide ${i + 1}`}
						aria-current={active ? 'true' : undefined}
						class="group flex h-7 flex-1 items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
						style="touch-action: manipulation;"
					>
						<span
							class={cn(
								'block w-full rounded-full transition-all duration-200',
								active
									? 'h-2 border border-primary bg-primary'
									: passed
										? 'h-1.5 bg-primary/50'
										: 'h-1 bg-foreground/20 group-hover:bg-foreground/40',
							)}
						></span>
					</button>
				{/each}
			</div>
		{:else if variant === 'fraction'}
			<div class="flex items-center gap-3">
				<span class="font-mono text-xs font-bold tabular-nums text-foreground" data-slot="carousel-fraction">
					{pad2(safeIndex + 1)} <span class="font-normal text-muted-foreground">/ {pad2(safeTotal)}</span>
				</span>
				<div class="h-1.5 w-24 overflow-hidden rounded-full bg-border sm:w-32" aria-hidden="true">
					<div
						class="h-full rounded-full bg-primary transition-[width] duration-200"
						style="width: {pct}%;"
					></div>
				</div>
			</div>
		{:else if variant === 'numbers'}
			<div class="flex flex-wrap items-center justify-center gap-1">
				{#each Array(safeTotal) as _, i (i)}
					{@const active = i === safeIndex}
					<button
						type="button"
						onclick={() => onSelect(i)}
						aria-label={`Go to slide ${i + 1}`}
						aria-current={active ? 'true' : undefined}
						class={cn(
							'inline-flex h-8 min-w-8 items-center justify-center rounded-[var(--radius-control)] border px-2 font-mono text-xs font-semibold tabular-nums transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
							active
								? 'border-primary bg-primary text-primary-foreground shadow-sm ring-1 ring-primary/40'
								: 'border-border bg-card text-muted-foreground hover:border-primary/60 hover:text-foreground',
						)}
						style="touch-action: manipulation;"
					>
						{i + 1}
					</button>
				{/each}
			</div>
		{:else if variant === 'thumbs'}
			<div
				bind:this={thumbStripEl}
				class="hiai-no-scrollbar flex max-w-full items-center gap-2 overflow-x-auto px-1 py-1"
				style="overscroll-behavior-x: contain;"
			>
				{#each Array(safeTotal) as _, i (i)}
					{@const active = i === safeIndex}
					{@const thumb = thumbs[i]}
					<button
						type="button"
						use:registerThumb={i}
						onclick={() => onSelect(i)}
						aria-label={thumb?.label ? `Go to ${thumb.label}` : `Go to slide ${i + 1}`}
						aria-current={active ? 'true' : undefined}
						class={cn(
							'relative h-12 w-16 shrink-0 overflow-hidden rounded-[var(--radius-control)] border-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-14 sm:w-20',
							active
								? 'scale-[1.04] border-primary opacity-100 shadow-sm ring-2 ring-primary/30'
								: 'border-border opacity-65 hover:opacity-100',
						)}
						style="touch-action: manipulation;"
					>
						{#if thumb?.src}
							<img src={thumb.src} alt={thumb.label} class="h-full w-full object-cover" loading="lazy" />
						{:else if thumb?.gradient}
							<div class="flex h-full w-full items-center justify-center p-1 text-[10px] font-bold text-white" style="background: {thumb.gradient};">
								<span class="line-clamp-2 leading-tight drop-shadow">{thumb.label}</span>
							</div>
						{:else}
							<div class="flex h-full w-full items-center justify-center bg-muted px-1 text-[10px] font-semibold text-foreground">
								<span class="truncate">{thumb?.label ?? i + 1}</span>
							</div>
						{/if}
						{#if thumb?.badge}
							<span class="absolute bottom-0.5 right-0.5 rounded bg-black/70 px-1 py-px text-[8px] font-bold uppercase text-white">
								{thumb.badge}
							</span>
						{/if}
					</button>
				{/each}
			</div>
		{/if}

		{#if showArrows && onNext}
			<button
				type="button"
				onclick={onNext}
				disabled={!canNext}
				aria-label="Next slide"
				data-direction="next"
				class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:border-primary hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
				style="touch-action: manipulation;"
			>
				<ChevronRight class="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
			</button>
		{/if}

		{#if showAutoplay && onToggleAutoplay}
			<button
				type="button"
				onclick={onToggleAutoplay}
				aria-label={autoplayPaused ? 'Play autoplay' : 'Pause autoplay'}
				data-slot="carousel-autoplay-toggle"
				class="hiai-btn-motion inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-card text-muted-foreground hover:border-primary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
				style="touch-action: manipulation;"
			>
				{#if autoplayPaused}
					<Play class="h-3.5 w-3.5 translate-x-px" aria-hidden="true" />
				{:else}
					<Pause class="h-3.5 w-3.5" aria-hidden="true" />
				{/if}
			</button>
		{/if}
	</nav>
{/if}
