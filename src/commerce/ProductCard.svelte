<!--
  @hiai-gg/hiai-ui/commerce — ProductCard (generalized editorial commerce card)
  Supports vertical, horizontal, and compact layouts, optional ratings, color swatches,
  stock status pill, and quick-view action while remaining 100% backwards-compatible.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Bookmark, Eye, Info, Star } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';

	export interface ProductCardVariant {
		id: string;
		label: string;
		color?: string;
	}

	interface Props {
		title: string;
		price?: string;
		compareAtPrice?: string;
		badge?: string;
		subtitle?: string;
		image?: string;
		cover?: Snippet;
		href?: string;
		selected?: boolean;
		onAction?: () => void;
		actionLabel?: string;
		selectedLabel?: string;
		rating?: number;
		reviewCount?: number;
		variants?: ReadonlyArray<ProductCardVariant>;
		stockStatus?: 'in-stock' | 'low-stock' | 'out-of-stock' | 'preorder';
		quickViewLabel?: string;
		onQuickView?: () => void;
		layout?: 'vertical' | 'horizontal' | 'compact';
		variant?: 'bold-grid' | 'editorial';
		offerUnavailable?: boolean;
		affiliateDisclosure?: string;
		favorite?: boolean;
		onToggleFavorite?: () => void;
		class?: string;
	}

	let {
		title,
		price,
		compareAtPrice,
		badge,
		subtitle,
		image,
		cover,
		href,
		selected = false,
		onAction,
		actionLabel = 'Add',
		selectedLabel = 'Selected',
		rating,
		reviewCount,
		variants = [],
		stockStatus,
		quickViewLabel = 'Quick view',
		onQuickView,
		layout = 'vertical',
		variant = 'bold-grid',
		offerUnavailable = false,
		affiliateDisclosure,
		favorite = false,
		onToggleFavorite,
		class: className = '',
	}: Props = $props();

	const stockMeta = $derived.by(() => {
		switch (stockStatus) {
			case 'in-stock':
				return { label: 'In stock', cls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' };
			case 'low-stock':
				return { label: 'Low stock', cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300' };
			case 'out-of-stock':
				return { label: 'Sold out', cls: 'bg-destructive/15 text-destructive' };
			case 'preorder':
				return { label: 'Pre-order', cls: 'bg-primary/15 text-primary' };
			default:
				return null;
		}
	});
</script>

<article
	data-slot="card"
	data-layout={layout}
	data-variant={variant}
	class={cn(
		'hiai-surface group overflow-hidden transition-all hover:-translate-y-0.5',
		layout === 'horizontal' ? 'flex flex-col sm:flex-row' : 'flex flex-col',
		variant === 'editorial' ? 'border border-border bg-accent/25' : 'border-2 border-foreground/85',
		selected && 'ring-2 ring-primary',
		className,
	)}
>
	<div
		class={cn(
			'relative overflow-hidden bg-muted',
			layout === 'horizontal'
				? 'aspect-[4/3] w-full shrink-0 sm:aspect-square sm:w-44'
				: layout === 'compact'
					? 'aspect-[16/9] w-full'
					: 'aspect-[4/3] w-full',
		)}
	>
		{#if image}
			<img src={image} alt={title} loading="lazy" class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
		{:else if cover}
			{@render cover()}
		{/if}
		{#if badge}
			<span class="absolute left-2.5 top-2.5 rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-semibold text-primary-foreground">
				{badge}
			</span>
		{/if}
		{#if onToggleFavorite}
			<button
				type="button"
				onclick={onToggleFavorite}
				aria-pressed={favorite}
				aria-label={favorite ? `Remove ${title} from saved` : `Save ${title}`}
				data-slot="product-favorite"
				class={cn(
					'absolute left-2.5 bottom-2.5 inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full border backdrop-blur-md transition-colors',
					favorite
						? 'border-primary bg-primary text-primary-foreground'
						: 'border-border/60 bg-background/85 text-foreground hover:border-primary',
				)}
				style="touch-action: manipulation;"
			>
				<Bookmark class={cn('h-3.5 w-3.5', favorite && 'fill-current')} aria-hidden="true" />
			</button>
		{/if}
		{#if onQuickView}
			<button
				type="button"
				onclick={onQuickView}
				aria-label={`${quickViewLabel}: ${title}`}
				data-slot="product-quick-view"
				class="absolute right-2.5 top-2.5 inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full bg-black/60 px-2.5 text-[11px] font-semibold text-white backdrop-blur-md transition-opacity hover:bg-black/80 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
				style="touch-action: manipulation;"
			>
				<Eye class="h-3.5 w-3.5 sm:mr-1" aria-hidden="true" />
				<span class="hidden sm:inline">{quickViewLabel}</span>
			</button>
		{/if}
	</div>

	<div class={cn('flex flex-1 flex-col gap-2', layout === 'compact' ? 'p-3' : 'p-4')}>
		<div class="space-y-1">
			<div class="flex flex-wrap items-center justify-between gap-1.5">
				{#if rating !== undefined}
					<div class="inline-flex items-center gap-1 text-[11px] font-semibold text-foreground tabular-nums" aria-label={`Rated ${rating} out of 5`}>
						<Star class="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
						<span>{rating.toFixed(1)}</span>
						{#if reviewCount !== undefined}
							<span class="font-normal text-muted-foreground">({reviewCount})</span>
						{/if}
					</div>
				{/if}
				{#if stockMeta}
					<span class={cn('rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide', stockMeta.cls)}>
						{stockMeta.label}
					</span>
				{/if}
			</div>

			{#if href}
				<a {href} class={cn('text-foreground hover:text-primary', variant === 'editorial' ? 'font-serif text-lg italic leading-snug' : 'text-base font-bold')}>{title}</a>
			{:else}
				<h3 class={cn('text-foreground', variant === 'editorial' ? 'font-serif italic' : 'font-bold', layout === 'compact' ? 'text-sm' : variant === 'editorial' ? 'text-lg' : 'text-base')}>{title}</h3>
			{/if}
			{#if subtitle}
				<p class="text-xs text-muted-foreground">{subtitle}</p>
			{/if}
		</div>

		{#if variants.length > 0}
			<div class="flex flex-wrap items-center gap-1.5 pt-0.5" aria-label="Available variants">
				{#each variants as v (v.id)}
					{#if v.color}
						<span
							title={v.label}
							aria-label={v.label}
							class="h-4 w-4 rounded-full border border-border shadow-xs"
							style="background-color: {v.color};"
						></span>
					{:else}
						<span class="rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
							{v.label}
						</span>
					{/if}
				{/each}
			</div>
		{/if}

		<div class="mt-auto flex items-center justify-between gap-2 pt-2">
			<div class="flex items-baseline gap-2">
				{#if price}
					<span class={cn('font-bold tabular-nums text-foreground', layout === 'compact' ? 'text-sm' : 'text-base')}>{price}</span>
				{/if}
				{#if compareAtPrice}
					<span class="text-xs tabular-nums text-muted-foreground line-through">{compareAtPrice}</span>
				{/if}
			</div>
			{#if onAction}
				{@const disabledAction = stockStatus === 'out-of-stock' || offerUnavailable}
				<button
					type="button"
					disabled={disabledAction}
					aria-pressed={selected}
					onclick={onAction}
					data-slot="product-action"
					class={cn(
						'min-h-[36px] rounded-[var(--radius-control)] px-3 py-1.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-45',
						selected
							? 'border border-primary bg-accent text-accent-foreground'
							: 'bg-primary text-primary-foreground hover:opacity-90',
					)}
					style="touch-action: manipulation;"
				>{disabledAction ? 'Unavailable' : selected ? `✓ ${selectedLabel}` : actionLabel}</button>
			{/if}
		</div>
		{#if offerUnavailable}
			<p class="text-[10px] font-medium text-muted-foreground" data-slot="product-offer-unavailable">
				No active seller offer for this market.
			</p>
		{/if}
		{#if affiliateDisclosure}
			<p class="flex items-center gap-1 border-t border-border/60 pt-1.5 text-[10px] text-muted-foreground" data-slot="product-affiliate-disclosure">
				<Info class="h-3 w-3 shrink-0" aria-hidden="true" />
				<span>{affiliateDisclosure}</span>
			</p>
		{/if}
	</div>
</article>
