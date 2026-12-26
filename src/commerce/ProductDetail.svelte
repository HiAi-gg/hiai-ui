<!--
  @hiai-gg/hiai-ui/commerce — ProductDetail
  Full product view with MediaCarousel gallery, interactive variant/size selectors
  (updating price/SKU/stock), quantity stepper, tabbed Description/Specs/Reviews,
  guarantees strip, and inline `page` or portaled `modal` presentation.
-->
<script lang="ts">
	import { Bookmark, Check, Minus, Plus, Scale, ShieldCheck, ShoppingBag, Star, Truck, X } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';
	import { portal } from '../lib/portal.js';
	import { focusTrap, rovingTabindex } from '../lib/interactions/keyboard.js';
	import MediaCarousel, { type MediaCarouselSlide } from '../carousel/MediaCarousel.svelte';

	export interface ProductVariant {
		id: string;
		label: string;
		color?: string;
		price?: string;
		compareAtPrice?: string;
		sku?: string;
		inStock?: boolean;
	}

	export interface ProductSpec {
		label: string;
		value: string;
	}

	export interface ProductReview {
		author: string;
		rating: number;
		date: string;
		text: string;
	}

	export interface ProductSelection {
		variantId?: string;
		size?: string;
		quantity: number;
		price: string;
		sku?: string;
	}

	interface Props {
		presentation?: 'page' | 'modal';
		open?: boolean;
		onClose?: () => void;
		title: string;
		subtitle?: string;
		sku?: string;
		badge?: string;
		price: string;
		compareAtPrice?: string;
		rating?: number;
		reviewCount?: number;
		stockStatus?: 'in-stock' | 'low-stock' | 'out-of-stock' | 'preorder';
		description: string;
		media: ReadonlyArray<MediaCarouselSlide>;
		variants?: ReadonlyArray<ProductVariant>;
		sizes?: ReadonlyArray<string>;
		specs?: ReadonlyArray<ProductSpec>;
		guarantees?: ReadonlyArray<string>;
		reviews?: ReadonlyArray<ProductReview>;
		quantity?: number;
		ctaLabel?: string;
		onAddToCart?: (selection: ProductSelection) => void;
		onToggleBookmark?: () => void;
		bookmarked?: boolean;
		onToggleCompare?: () => void;
		compared?: boolean;
		class?: string;
	}

	let {
		presentation = 'page',
		open = $bindable(false),
		onClose,
		title,
		subtitle,
		sku,
		badge,
		price,
		compareAtPrice,
		rating,
		reviewCount,
		stockStatus = 'in-stock',
		description,
		media,
		variants = [],
		sizes = [],
		specs = [],
		guarantees = ['30-day returns', '2-year warranty', 'Fast tracked shipping'],
		reviews = [],
		quantity = $bindable(1),
		ctaLabel = 'Add to Cart',
		onAddToCart,
		onToggleBookmark,
		bookmarked = false,
		onToggleCompare,
		compared = false,
		class: className = '',
	}: Props = $props();

	let selectedVariantId = $state<string | undefined>(undefined);
	let selectedSize = $state<string | undefined>(undefined);
	let activeTab = $state<'overview' | 'specs' | 'reviews'>('overview');

	$effect(() => {
		if (!selectedVariantId && variants.length > 0) {
			selectedVariantId = variants[0].id;
		}
		if (!selectedSize && sizes.length > 0) {
			selectedSize = sizes[0];
		}
	});

	const activeVariant = $derived(variants.find((v) => v.id === selectedVariantId));
	const displayedPrice = $derived(activeVariant?.price ?? price);
	const displayedCompareAt = $derived(activeVariant?.compareAtPrice ?? compareAtPrice);
	const displayedSku = $derived(activeVariant?.sku ?? sku);
	const isOutOfStock = $derived(
		stockStatus === 'out-of-stock' || activeVariant?.inStock === false,
	);

	function close() {
		open = false;
		onClose?.();
	}

	function adjustQty(delta: number) {
		quantity = Math.max(1, Math.min(99, quantity + delta));
	}

	function handleAdd() {
		if (isOutOfStock) return;
		onAddToCart?.({
			variantId: activeVariant?.id,
			size: selectedSize,
			quantity,
			price: displayedPrice,
			sku: displayedSku,
		});
	}

	$effect(() => {
		if (presentation !== 'modal' || !open || typeof window === 'undefined') return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				e.preventDefault();
				close();
			}
		};
		const prev = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		window.addEventListener('keydown', onKey);
		return () => {
			document.body.style.overflow = prev;
			window.removeEventListener('keydown', onKey);
		};
	});
</script>

{#snippet detailBody()}
	<div class="grid gap-6 lg:grid-cols-12">
		<!-- Gallery column -->
		<div class="min-w-0 lg:col-span-6">
			<MediaCarousel
				slides={media}
				pagination="thumbs"
				controls="overlay"
				lightbox={true}
				aspectClass="aspect-[4/3]"
				ariaLabel={`${title} gallery`}
			/>
		</div>

		<!-- Buy box column -->
		<div class="flex min-w-0 flex-col gap-4 lg:col-span-6">
			<div class="space-y-1.5">
				<div class="flex flex-wrap items-center gap-2">
					{#if badge}
						<span class="rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary-foreground">
							{badge}
						</span>
					{/if}
					<span
						class={cn(
							'rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider',
							isOutOfStock
								? 'bg-destructive/15 text-destructive'
								: stockStatus === 'low-stock'
									? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
									: stockStatus === 'preorder'
										? 'bg-primary/15 text-primary'
										: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
						)}
					>
						{isOutOfStock
							? 'Out of stock'
							: stockStatus === 'low-stock'
								? 'Low stock'
								: stockStatus === 'preorder'
									? 'Pre-order'
									: 'In stock'}
					</span>
					{#if displayedSku}
						<span class="font-mono text-[11px] text-muted-foreground" data-slot="product-detail-sku">SKU: {displayedSku}</span>
					{/if}
				</div>

				<h2 class="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">{title}</h2>
				{#if subtitle}
					<p class="text-sm text-muted-foreground">{subtitle}</p>
				{/if}

				{#if rating !== undefined}
					<div class="flex items-center gap-1.5 pt-0.5 text-xs font-semibold text-foreground">
						<div class="flex items-center gap-0.5" aria-hidden="true">
							{#each Array(5) as _, i (i)}
								<Star class={cn('h-3.5 w-3.5', i < Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'text-border')} />
							{/each}
						</div>
						<span class="tabular-nums">{rating.toFixed(1)}</span>
						{#if reviewCount !== undefined}
							<span class="font-normal text-muted-foreground">({reviewCount} reviews)</span>
						{/if}
					</div>
				{/if}
			</div>

			<div class="flex items-baseline gap-2.5 border-y border-border py-3">
				<span class="text-3xl font-extrabold tabular-nums text-foreground" data-slot="product-detail-price">{displayedPrice}</span>
				{#if displayedCompareAt}
					<span class="text-sm tabular-nums text-muted-foreground line-through">{displayedCompareAt}</span>
				{/if}
			</div>

			{#if variants.length > 0}
				<div class="space-y-2">
					<div class="text-xs font-semibold text-foreground">
						Variant: <span class="font-normal text-muted-foreground">{activeVariant?.label}</span>
					</div>
					<div class="flex flex-wrap gap-2" role="radiogroup" aria-label="Choose variant">
						{#each variants as v (v.id)}
							{@const active = v.id === activeVariant?.id}
							<button
								type="button"
								role="radio"
								aria-checked={active}
								onclick={() => (selectedVariantId = v.id)}
								class={cn(
									'inline-flex min-h-[38px] items-center gap-2 rounded-[var(--radius-control)] border px-3 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
									active
										? 'border-primary bg-accent text-accent-foreground ring-1 ring-primary/40'
										: 'border-border bg-card text-foreground hover:border-primary/50',
								)}
								style="touch-action: manipulation;"
							>
								{#if v.color}
									<span class="h-3.5 w-3.5 rounded-full border border-border" style="background-color: {v.color};" aria-hidden="true"></span>
								{/if}
								<span>{v.label}</span>
							</button>
						{/each}
					</div>
				</div>
			{/if}

			{#if sizes.length > 0}
				<div class="space-y-2">
					<div class="text-xs font-semibold text-foreground">Size / Edition</div>
					<div class="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Choose size">
						{#each sizes as sz (sz)}
							{@const active = sz === selectedSize}
							<button
								type="button"
								role="radio"
								aria-checked={active}
								onclick={() => (selectedSize = sz)}
								class={cn(
									'min-h-[38px] min-w-[44px] rounded-[var(--radius-control)] border px-3 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
									active
										? 'border-primary bg-primary text-primary-foreground'
										: 'border-border bg-card text-foreground hover:border-primary/50',
								)}
								style="touch-action: manipulation;"
							>{sz}</button>
						{/each}
					</div>
				</div>
			{/if}

			<!-- Quantity + Primary Actions -->
			<div class="flex flex-wrap items-center gap-2.5 pt-1">
				<div class="inline-flex items-center rounded-[var(--radius-control)] border border-border bg-card" role="group" aria-label="Quantity">
					<button
						type="button"
						onclick={() => adjustQty(-1)}
						disabled={quantity <= 1}
						aria-label="Decrease quantity"
						data-slot="qty-dec"
						class="inline-flex h-10 w-10 items-center justify-center text-foreground hover:bg-muted disabled:opacity-40"
						style="touch-action: manipulation;"
					>
						<Minus class="h-3.5 w-3.5" aria-hidden="true" />
					</button>
					<span class="min-w-[34px] text-center font-mono text-sm font-bold tabular-nums text-foreground" data-slot="qty-value">
						{quantity}
					</span>
					<button
						type="button"
						onclick={() => adjustQty(1)}
						aria-label="Increase quantity"
						data-slot="qty-inc"
						class="inline-flex h-10 w-10 items-center justify-center text-foreground hover:bg-muted"
						style="touch-action: manipulation;"
					>
						<Plus class="h-3.5 w-3.5" aria-hidden="true" />
					</button>
				</div>

				<button
					type="button"
					onclick={handleAdd}
					disabled={isOutOfStock}
					data-slot="product-detail-add"
					class="inline-flex h-10 min-w-[160px] flex-1 items-center justify-center gap-2 rounded-[var(--radius-control)] bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
					style="touch-action: manipulation;"
				>
					<ShoppingBag class="h-4 w-4" aria-hidden="true" />
					<span>{isOutOfStock ? 'Out of stock' : ctaLabel}</span>
				</button>

				{#if onToggleBookmark}
					<button
						type="button"
						onclick={onToggleBookmark}
						aria-pressed={bookmarked}
						aria-label="Save product"
						class={cn(
							'inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] border transition-colors',
							bookmarked ? 'border-primary bg-accent text-accent-foreground' : 'border-border bg-card text-foreground hover:bg-muted',
						)}
					>
						<Bookmark class={cn('h-4 w-4', bookmarked && 'fill-current')} aria-hidden="true" />
					</button>
				{/if}

				{#if onToggleCompare}
					<button
						type="button"
						onclick={onToggleCompare}
						aria-pressed={compared}
						aria-label="Compare product"
						class={cn(
							'inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] border transition-colors',
							compared ? 'border-primary bg-accent text-accent-foreground' : 'border-border bg-card text-foreground hover:bg-muted',
						)}
					>
						<Scale class="h-4 w-4" aria-hidden="true" />
					</button>
				{/if}
			</div>

			{#if guarantees.length > 0}
				<div class="flex flex-wrap gap-2 pt-1">
					{#each guarantees as g, idx (g)}
						<span class="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/40 px-2.5 py-1 text-[11px] font-medium text-foreground">
							{#if idx === 0}
								<Check class="h-3 w-3 text-primary" aria-hidden="true" />
							{:else if idx === 1}
								<ShieldCheck class="h-3 w-3 text-primary" aria-hidden="true" />
							{:else}
								<Truck class="h-3 w-3 text-primary" aria-hidden="true" />
							{/if}
							{g}
						</span>
					{/each}
				</div>
			{/if}
		</div>
	</div>

	<!-- Tabbed details section -->
	<div class="mt-6 space-y-4 border-t border-border pt-5">
		<div
			role="tablist"
			aria-label="Product information"
			use:rovingTabindex={{ orientation: 'horizontal' }}
			class="flex gap-1 border-b border-border"
		>
			{#each [
				{ id: 'overview', label: 'Description' },
				...(specs.length > 0 ? [{ id: 'specs', label: `Specs (${specs.length})` }] : []),
				...(reviews.length > 0 ? [{ id: 'reviews', label: `Reviews (${reviews.length})` }] : []),
			] as tab (tab.id)}
				<button
					type="button"
					role="tab"
					aria-selected={activeTab === tab.id}
					onclick={() => (activeTab = tab.id as 'overview' | 'specs' | 'reviews')}
					class={cn(
						'min-h-[40px] border-b-2 px-4 text-xs font-semibold transition-colors sm:text-sm',
						activeTab === tab.id
							? 'border-primary text-foreground'
							: 'border-transparent text-muted-foreground hover:text-foreground',
					)}
				>{tab.label}</button>
			{/each}
		</div>

		{#if activeTab === 'overview'}
			<div role="tabpanel" class="max-w-3xl text-sm leading-relaxed text-muted-foreground">
				{description}
			</div>
		{:else if activeTab === 'specs'}
			<div role="tabpanel" class="overflow-hidden rounded-[var(--radius-card)] border border-border">
				<dl class="divide-y divide-border">
					{#each specs as row (row.label)}
						<div class="grid grid-cols-2 gap-3 px-4 py-2.5 text-xs sm:grid-cols-3">
							<dt class="font-semibold text-muted-foreground">{row.label}</dt>
							<dd class="text-foreground sm:col-span-2">{row.value}</dd>
						</div>
					{/each}
				</dl>
			</div>
		{:else}
			<div role="tabpanel" class="grid gap-3 sm:grid-cols-2">
				{#each reviews as rev (rev.author + rev.date)}
					<div class="space-y-1.5 rounded-[var(--radius-card)] border border-border bg-muted/30 p-4">
						<div class="flex items-center justify-between gap-2">
							<span class="text-xs font-bold text-foreground">{rev.author}</span>
							<span class="text-[11px] text-muted-foreground">{rev.date}</span>
						</div>
						<div class="flex items-center gap-0.5" aria-label={`${rev.rating} out of 5`}>
							{#each Array(5) as _, i (i)}
								<Star class={cn('h-3 w-3', i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-border')} aria-hidden="true" />
							{/each}
						</div>
						<p class="text-xs leading-relaxed text-muted-foreground">{rev.text}</p>
					</div>
				{/each}
			</div>
		{/if}
	</div>
{/snippet}

{#if presentation === 'modal'}
	{#if open}
		<div
			use:portal
			role="dialog"
			aria-modal="true"
			aria-label={title}
			data-slot="product-detail-modal"
			class="fixed inset-0 flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-6"
			style="z-index: var(--z-modal, 90);"
		>
			<button type="button" class="fixed inset-0 cursor-default" aria-label="Close product detail" onclick={close}></button>
			<div
				use:focusTrap={{ enabled: true, restoreFocus: true }}
				class={cn(
					'hiai-popover-surface relative z-10 flex max-h-[90dvh] w-full max-w-5xl flex-col overflow-hidden rounded-[var(--radius-panel)]',
					className,
				)}
			>
				<div class="flex items-center justify-between border-b border-border px-5 py-3">
					<span class="text-xs font-bold uppercase tracking-wider text-muted-foreground">Product Details</span>
					<button
						type="button"
						onclick={close}
						aria-label="Close"
						class="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground hover:bg-muted hover:text-foreground"
					>
						<X class="h-4 w-4" aria-hidden="true" />
					</button>
				</div>
				<div class="flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6">
					{@render detailBody()}
				</div>
			</div>
		</div>
	{/if}
{:else}
	<article
		data-slot="product-detail"
		class={cn('hiai-surface p-5 sm:p-7', className)}
	>
		{@render detailBody()}
	</article>
{/if}
