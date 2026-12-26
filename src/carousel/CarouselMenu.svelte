<!--
  @hiai-gg/hiai-ui/carousel — CarouselMenu
  Horizontal scrollable carousel navigation/category menu ("меню-листалка").
  4 variants: pills, underline, cards, segmented.
  2 modes: `tabs` (role="tablist"/tab/aria-selected) or `nav` (<nav>/aria-current="page").
  Features dynamic edge fade hints, automatic Prev/Next scroll buttons on overflow,
  RTL-aware roving tabindex, and auto-centering scoped strictly to the menu scroller.
-->
<script lang="ts">
	import { ChevronLeft, ChevronRight } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';
	import { rovingTabindex } from '../lib/interactions/keyboard.js';

	export interface CarouselMenuItem {
		id: string;
		label: string;
		subtitle?: string;
		icon?: any;
		badge?: string | number;
		count?: number;
		href?: string;
		disabled?: boolean;
	}

	interface Props {
		items: ReadonlyArray<CarouselMenuItem>;
		activeId?: string;
		onSelect?: (item: CarouselMenuItem) => void;
		variant?: 'pills' | 'underline' | 'cards' | 'segmented';
		mode?: 'tabs' | 'nav';
		showArrows?: boolean;
		ariaLabel?: string;
		class?: string;
	}

	let {
		items,
		activeId = $bindable(''),
		onSelect,
		variant = 'pills',
		mode = 'tabs',
		showArrows = true,
		ariaLabel = 'Section menu',
		class: className = '',
	}: Props = $props();

	let scrollerEl = $state<HTMLElement | null>(null);
	let canScrollStart = $state(false);
	let canScrollEnd = $state(false);
	const itemEls = new Map<string, HTMLElement>();

	function registerItem(node: HTMLElement, id: string) {
		itemEls.set(id, node);
		return {
			destroy() {
				itemEls.delete(id);
			},
		};
	}

	function updateOverflow() {
		if (!scrollerEl) return;
		const { scrollLeft, scrollWidth, clientWidth } = scrollerEl;
		const maxScroll = Math.max(0, scrollWidth - clientWidth);
		canScrollStart = scrollLeft > 4;
		canScrollEnd = maxScroll - scrollLeft > 4;
	}

	function scrollMenu(direction: -1 | 1) {
		if (!scrollerEl) return;
		const amount = Math.max(160, Math.round(scrollerEl.clientWidth * 0.65));
		try {
			scrollerEl.scrollBy({ left: direction * amount, behavior: 'smooth' });
		} catch {
			scrollerEl.scrollLeft += direction * amount;
		}
	}

	function selectItem(item: CarouselMenuItem) {
		if (item.disabled) return;
		activeId = item.id;
		onSelect?.(item);
	}

	$effect(() => {
		if (!scrollerEl || !activeId) return;
		const activeEl = itemEls.get(activeId);
		if (!activeEl) return;
		const target = activeEl.offsetLeft + activeEl.offsetWidth / 2 - scrollerEl.clientWidth / 2;
		try {
			scrollerEl.scrollTo({ left: Math.max(0, target), behavior: 'smooth' });
		} catch {
			scrollerEl.scrollLeft = Math.max(0, target);
		}
	});

	$effect(() => {
		if (!scrollerEl || typeof window === 'undefined') return;
		updateOverflow();
		const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateOverflow) : null;
		ro?.observe(scrollerEl);
		return () => ro?.disconnect();
	});

	const activeItemClasses = $derived(
		variant === 'underline'
			? 'text-foreground font-bold border-b-2 border-primary rounded-none'
			: variant === 'cards'
				? 'border-primary bg-accent text-accent-foreground shadow-sm ring-1 ring-primary/30'
				: variant === 'segmented'
					? 'border-[var(--surface-border)] bg-[var(--surface-bg)] text-foreground shadow-sm'
					: 'border-primary bg-primary text-primary-foreground shadow-sm',
	);

	const idleItemClasses = $derived(
		variant === 'underline'
			? 'text-muted-foreground border-b-2 border-transparent hover:text-foreground hover:border-border rounded-none'
			: variant === 'cards'
				? 'border-[var(--surface-border)] bg-[var(--surface-bg)] text-foreground hover:border-primary/50 hover:bg-muted/50'
				: variant === 'segmented'
					? 'border-transparent text-muted-foreground hover:text-foreground'
					: 'border-[var(--surface-border)] bg-[var(--surface-bg)] text-foreground hover:border-primary/50 hover:bg-accent/50',
	);

	const containerClasses = $derived(
		variant === 'underline'
			? 'border-b border-border'
			: variant === 'segmented'
				? 'rounded-[var(--radius-panel)] border border-border bg-muted/60 p-1'
				: '',
	);
</script>

<div
	data-slot="carousel-menu"
	data-variant={variant}
	data-mode={mode}
	class={cn('relative flex items-center gap-1.5', containerClasses, className)}
>
	{#if showArrows && canScrollStart}
		<button
			type="button"
			onclick={() => scrollMenu(-1)}
			aria-label="Scroll menu left"
			data-slot="carousel-menu-prev"
			class="hiai-bar-surface z-10 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-foreground transition-colors hover:border-primary hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
			style="touch-action: manipulation;"
		>
			<ChevronLeft class="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
		</button>
	{/if}

	{#if mode === 'nav'}
		<nav
			bind:this={scrollerEl}
			aria-label={ariaLabel}
			onscroll={updateOverflow}
			use:rovingTabindex={{ orientation: 'horizontal' }}
			class={cn(
				'hiai-no-scrollbar flex min-w-0 flex-1 items-center overflow-x-auto scroll-smooth',
				variant === 'cards' ? 'gap-2.5 py-1' : variant === 'underline' ? 'gap-1' : 'gap-1.5 py-0.5',
				canScrollStart && canScrollEnd
					? 'hiai-menu-fade-both'
					: canScrollStart
						? 'hiai-menu-fade-start'
						: canScrollEnd
							? 'hiai-menu-fade-end'
							: '',
			)}
			style="scroll-snap-type: inline proximity; overscroll-behavior-x: contain;"
		>
			{#each items as item (item.id)}
				{@const active = item.id === activeId}
				{@const ItemIcon = item.icon}
				{#if item.href && !item.disabled}
					<a
						use:registerItem={item.id}
						href={item.href}
						aria-current={active ? 'page' : undefined}
						data-slot="carousel-menu-item"
						data-active={active ? 'true' : 'false'}
						onclick={() => selectItem(item)}
						style="scroll-snap-align: start; touch-action: manipulation;"
						class={cn(
							'inline-flex shrink-0 items-center whitespace-nowrap border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
							variant === 'cards'
								? 'min-h-[60px] flex-col items-start justify-center gap-0.5 rounded-[var(--radius-card)] px-4 py-2.5 text-left'
								: variant === 'underline'
									? 'min-h-[40px] gap-2 border-x-0 border-t-0 px-3.5 text-xs font-semibold sm:text-sm'
									: 'min-h-[38px] gap-1.5 rounded-full px-3.5 text-xs font-semibold',
							active ? activeItemClasses : idleItemClasses,
						)}
					>
						<span class="flex items-center gap-1.5">
							{#if ItemIcon}
								<ItemIcon size={14} aria-hidden="true" />
							{/if}
							<span>{item.label}</span>
							{#if item.count !== undefined}
								<span class="rounded-full bg-background/25 px-1.5 font-mono text-[10px] tabular-nums opacity-80">{item.count}</span>
							{:else if item.badge !== undefined}
								<span class="rounded-full bg-background/25 px-1.5 text-[10px] font-bold">{item.badge}</span>
							{/if}
						</span>
						{#if variant === 'cards' && item.subtitle}
							<span class="text-[11px] font-normal text-muted-foreground">{item.subtitle}</span>
						{/if}
					</a>
				{:else}
					<button
						type="button"
						use:registerItem={item.id}
						disabled={item.disabled}
						aria-current={active ? 'page' : undefined}
						data-slot="carousel-menu-item"
						data-active={active ? 'true' : 'false'}
						onclick={() => selectItem(item)}
						style="scroll-snap-align: start; touch-action: manipulation;"
						class={cn(
							'inline-flex shrink-0 items-center whitespace-nowrap border transition-all disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
							variant === 'cards'
								? 'min-h-[60px] flex-col items-start justify-center gap-0.5 rounded-[var(--radius-card)] px-4 py-2.5 text-left'
								: variant === 'underline'
									? 'min-h-[40px] gap-2 border-x-0 border-t-0 px-3.5 text-xs font-semibold sm:text-sm'
									: 'min-h-[38px] gap-1.5 rounded-full px-3.5 text-xs font-semibold',
							active ? activeItemClasses : idleItemClasses,
						)}
					>
						<span class="flex items-center gap-1.5">
							{#if ItemIcon}
								<ItemIcon size={14} aria-hidden="true" />
							{/if}
							<span>{item.label}</span>
							{#if item.count !== undefined}
								<span class="rounded-full bg-background/25 px-1.5 font-mono text-[10px] tabular-nums opacity-80">{item.count}</span>
							{:else if item.badge !== undefined}
								<span class="rounded-full bg-background/25 px-1.5 text-[10px] font-bold">{item.badge}</span>
							{/if}
						</span>
						{#if variant === 'cards' && item.subtitle}
							<span class="text-[11px] font-normal text-muted-foreground">{item.subtitle}</span>
						{/if}
					</button>
				{/if}
			{/each}
		</nav>
	{:else}
		<div
			bind:this={scrollerEl}
			role="tablist"
			aria-label={ariaLabel}
			onscroll={updateOverflow}
			use:rovingTabindex={{ orientation: 'horizontal' }}
			class={cn(
				'hiai-no-scrollbar flex min-w-0 flex-1 items-center overflow-x-auto scroll-smooth',
				variant === 'cards' ? 'gap-2.5 py-1' : variant === 'underline' ? 'gap-1' : 'gap-1.5 py-0.5',
				canScrollStart && canScrollEnd
					? 'hiai-menu-fade-both'
					: canScrollStart
						? 'hiai-menu-fade-start'
						: canScrollEnd
							? 'hiai-menu-fade-end'
							: '',
			)}
			style="scroll-snap-type: inline proximity; overscroll-behavior-x: contain;"
		>
			{#each items as item (item.id)}
				{@const active = item.id === activeId}
				{@const ItemIcon = item.icon}
				<button
					type="button"
					role="tab"
					use:registerItem={item.id}
					disabled={item.disabled}
					aria-selected={active}
					data-slot="carousel-menu-item"
					data-active={active ? 'true' : 'false'}
					onclick={() => selectItem(item)}
					style="scroll-snap-align: start; touch-action: manipulation;"
					class={cn(
						'inline-flex shrink-0 items-center whitespace-nowrap border transition-all disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
						variant === 'cards'
							? 'min-h-[60px] flex-col items-start justify-center gap-0.5 rounded-[var(--radius-card)] px-4 py-2.5 text-left'
							: variant === 'underline'
								? 'min-h-[40px] gap-2 border-x-0 border-t-0 px-3.5 text-xs font-semibold sm:text-sm'
								: variant === 'segmented'
									? 'min-h-[36px] gap-1.5 rounded-[var(--radius-control)] px-3 text-xs font-semibold'
									: 'min-h-[38px] gap-1.5 rounded-full px-3.5 text-xs font-semibold',
						active ? activeItemClasses : idleItemClasses,
					)}
				>
					<span class="flex items-center gap-1.5">
						{#if ItemIcon}
							<ItemIcon size={14} aria-hidden="true" />
						{/if}
						<span>{item.label}</span>
						{#if item.count !== undefined}
							<span class={cn('rounded-full px-1.5 font-mono text-[10px] tabular-nums', active && variant === 'pills' ? 'bg-primary-foreground/20 text-primary-foreground' : 'bg-muted text-muted-foreground')}>
								{item.count}
							</span>
						{:else if item.badge !== undefined}
							<span class={cn('rounded-full px-1.5 text-[10px] font-bold', active && variant === 'pills' ? 'bg-primary-foreground/20 text-primary-foreground' : 'bg-accent text-accent-foreground')}>
								{item.badge}
							</span>
						{/if}
					</span>
					{#if variant === 'cards' && item.subtitle}
						<span class="text-[11px] font-normal text-muted-foreground">{item.subtitle}</span>
					{/if}
				</button>
			{/each}
		</div>
	{/if}

	{#if showArrows && canScrollEnd}
		<button
			type="button"
			onclick={() => scrollMenu(1)}
			aria-label="Scroll menu right"
			data-slot="carousel-menu-next"
			class="hiai-bar-surface z-10 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-foreground transition-colors hover:border-primary hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
			style="touch-action: manipulation;"
		>
			<ChevronRight class="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
		</button>
	{/if}
</div>

<style>
	.hiai-menu-fade-start {
		-webkit-mask-image: linear-gradient(to right, transparent 0, black 20px, black 100%);
		mask-image: linear-gradient(to right, transparent 0, black 20px, black 100%);
	}
	.hiai-menu-fade-end {
		-webkit-mask-image: linear-gradient(to right, black 0, black calc(100% - 20px), transparent 100%);
		mask-image: linear-gradient(to right, black 0, black calc(100% - 20px), transparent 100%);
	}
	.hiai-menu-fade-both {
		-webkit-mask-image: linear-gradient(to right, transparent 0, black 20px, black calc(100% - 20px), transparent 100%);
		mask-image: linear-gradient(to right, transparent 0, black 20px, black calc(100% - 20px), transparent 100%);
	}
</style>
