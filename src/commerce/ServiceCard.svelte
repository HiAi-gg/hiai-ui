<!--
  @hiai-gg/hiai-ui/commerce — ServiceCard
  Card component for services, consulting, agencies, subscriptions, and bookings.
  Layouts: `card` (default), `compact` (dense horizontal row), `tier` (highlighted pricing tier).
-->
<script lang="ts">
	import { Check, Clock, Globe, ShieldCheck, Star } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';

	interface Props {
		title: string;
		tagline?: string;
		category?: string;
		price: string;
		billingPeriod?: string;
		duration?: string;
		deliveryMode?: 'Remote' | 'On-site' | 'Hybrid' | 'Async' | string;
		badge?: string;
		featured?: boolean;
		highlights?: ReadonlyArray<string>;
		sla?: string;
		rating?: number;
		reviewCount?: number;
		ctaLabel?: string;
		detailsLabel?: string;
		onBook?: () => void;
		onDetails?: () => void;
		layout?: 'card' | 'compact' | 'tier';
		class?: string;
	}

	let {
		title,
		tagline,
		category,
		price,
		billingPeriod,
		duration,
		deliveryMode,
		badge,
		featured = false,
		highlights = [],
		sla,
		rating,
		reviewCount,
		ctaLabel = 'Book Service',
		detailsLabel = 'Details',
		onBook,
		onDetails,
		layout = 'card',
		class: className = '',
	}: Props = $props();
</script>

<article
	data-slot="service-card"
	data-layout={layout}
	data-featured={featured ? 'true' : 'false'}
	class={cn(
		'hiai-surface relative flex flex-col overflow-hidden transition-all',
		featured && 'border-primary ring-2 ring-primary/30 shadow-md',
		layout === 'compact' ? 'gap-3 p-4 sm:flex-row sm:items-center sm:justify-between' : 'gap-4 p-5',
		className,
	)}
>
	{#if layout === 'compact'}
		<div class="min-w-0 flex-1 space-y-1">
			<div class="flex flex-wrap items-center gap-1.5">
				{#if category}
					<span class="rounded-full bg-muted px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
						{category}
					</span>
				{/if}
				{#if badge}
					<span class="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold uppercase text-primary-foreground">
						{badge}
					</span>
				{/if}
				{#if duration}
					<span class="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
						<Clock class="h-3 w-3" aria-hidden="true" />
						{duration}
					</span>
				{/if}
				{#if deliveryMode}
					<span class="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
						<Globe class="h-3 w-3" aria-hidden="true" />
						{deliveryMode}
					</span>
				{/if}
			</div>
			<h3 class="text-base font-bold text-foreground">{title}</h3>
			{#if tagline}
				<p class="text-xs text-muted-foreground">{tagline}</p>
			{/if}
		</div>

		<div class="flex shrink-0 flex-wrap items-center gap-3">
			<div class="text-left sm:text-right">
				<div class="text-lg font-extrabold tabular-nums text-foreground">{price}</div>
				{#if billingPeriod}
					<div class="text-[11px] text-muted-foreground">{billingPeriod}</div>
				{/if}
			</div>
			<div class="flex items-center gap-2">
				{#if onDetails}
					<button
						type="button"
						onclick={onDetails}
						class="min-h-[38px] rounded-[var(--radius-control)] border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:bg-accent"
						style="touch-action: manipulation;"
					>{detailsLabel}</button>
				{/if}
				{#if onBook}
					<button
						type="button"
						onclick={onBook}
						class="min-h-[38px] rounded-[var(--radius-control)] bg-primary px-4 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
						style="touch-action: manipulation;"
					>{ctaLabel}</button>
				{/if}
			</div>
		</div>
	{:else}
		<div class="space-y-2">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<div class="flex flex-wrap items-center gap-1.5">
					{#if category}
						<span class="rounded-full bg-muted px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
							{category}
						</span>
					{/if}
					{#if badge}
						<span class="rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary-foreground">
							{badge}
						</span>
					{/if}
				</div>
				{#if rating !== undefined}
					<span class="inline-flex items-center gap-1 text-xs font-semibold text-foreground tabular-nums">
						<Star class="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
						{rating.toFixed(1)}
						{#if reviewCount !== undefined}
							<span class="font-normal text-muted-foreground">({reviewCount})</span>
						{/if}
					</span>
				{/if}
			</div>

			<div class="space-y-1">
				<h3 class={cn('font-bold tracking-tight text-foreground', layout === 'tier' ? 'text-xl' : 'text-lg')}>{title}</h3>
				{#if tagline}
					<p class="text-xs leading-relaxed text-muted-foreground">{tagline}</p>
				{/if}
			</div>
		</div>

		<div class="flex items-baseline gap-1.5 border-y border-border/70 py-3">
			<span class={cn('font-extrabold tabular-nums text-foreground', layout === 'tier' ? 'text-3xl' : 'text-2xl')}>{price}</span>
			{#if billingPeriod}
				<span class="text-xs font-medium text-muted-foreground">{billingPeriod}</span>
			{/if}
		</div>

		{#if duration || deliveryMode || sla}
			<div class="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
				{#if duration}
					<span class="inline-flex items-center gap-1 rounded-full border border-border bg-muted/40 px-2.5 py-1">
						<Clock class="h-3 w-3 text-primary" aria-hidden="true" />
						{duration}
					</span>
				{/if}
				{#if deliveryMode}
					<span class="inline-flex items-center gap-1 rounded-full border border-border bg-muted/40 px-2.5 py-1">
						<Globe class="h-3 w-3 text-primary" aria-hidden="true" />
						{deliveryMode}
					</span>
				{/if}
				{#if sla}
					<span class="inline-flex items-center gap-1 rounded-full border border-border bg-muted/40 px-2.5 py-1">
						<ShieldCheck class="h-3 w-3 text-primary" aria-hidden="true" />
						{sla}
					</span>
				{/if}
			</div>
		{/if}

		{#if highlights.length > 0}
			<ul class="space-y-2 text-xs text-foreground">
				{#each highlights as item (item)}
					<li class="flex items-start gap-2">
						<Check class="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
						<span>{item}</span>
					</li>
				{/each}
			</ul>
		{/if}

		<div class="mt-auto flex flex-wrap items-center gap-2 pt-2">
			{#if onBook}
				<button
					type="button"
					onclick={onBook}
					class={cn(
						'min-h-[40px] flex-1 rounded-[var(--radius-control)] px-4 text-xs font-semibold transition-opacity hover:opacity-90',
						featured
							? 'bg-primary text-primary-foreground shadow-sm'
							: 'bg-primary text-primary-foreground',
					)}
					style="touch-action: manipulation;"
				>{ctaLabel}</button>
			{/if}
			{#if onDetails}
				<button
					type="button"
					onclick={onDetails}
					class="min-h-[40px] rounded-[var(--radius-control)] border border-border bg-card px-4 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:bg-accent"
					style="touch-action: manipulation;"
				>{detailsLabel}</button>
			{/if}
		</div>
	{/if}
</article>
