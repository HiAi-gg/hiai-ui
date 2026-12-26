<!--
  @hiai-gg/hiai-ui/commerce — StorefrontCollection
  Two storefront collection variants:
    - `bold-grid`: structured card grid with explicit price/unavailable states
    - `editorial-collage`: interactive HotspotImage board synchronized with item list
  Includes transparent affiliate disclosure bar.
-->
<script lang="ts">
	import { Info } from 'lucide-svelte';
	import HotspotImage, { type HotspotItem } from '../hotspot/HotspotImage.svelte';
	import { cn } from '../lib/utils.js';

	let {
		title,
		subtitle,
		imageSrc,
		imageAlt = '',
		imageVersion = 1,
		hotspotsVerifiedVersion = 1,
		items,
		variant = 'editorial-collage',
		disclosure = 'Links may earn a small affiliate commission at no extra cost to you.',
		onConfirmPositions,
		class: className = '',
	}: {
		title: string;
		subtitle?: string;
		imageSrc: string;
		imageAlt?: string;
		imageVersion?: number;
		hotspotsVerifiedVersion?: number;
		items: HotspotItem[];
		variant?: 'bold-grid' | 'editorial-collage';
		disclosure?: string;
		onConfirmPositions?: (version: number) => void;
		class?: string;
	} = $props();
</script>

<section class={cn('space-y-4', className)} data-slot="storefront-collection" data-variant={variant}>
	<div class="flex flex-wrap items-end justify-between gap-2">
		<div class="space-y-1">
			<h3 class={cn('text-foreground', variant === 'editorial-collage' ? 'font-serif text-2xl italic' : 'text-2xl font-black uppercase tracking-tight')}>
				{title}
			</h3>
			{#if subtitle}
				<p class="text-xs text-muted-foreground">{subtitle}</p>
			{/if}
		</div>
		{#if disclosure}
			<div class="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/50 px-2.5 py-1 text-[10px] text-muted-foreground">
				<Info class="h-3 w-3 shrink-0" aria-hidden="true" />
				<span>{disclosure}</span>
			</div>
		{/if}
	</div>

	{#if variant === 'editorial-collage'}
		<HotspotImage
			src={imageSrc}
			alt={imageAlt || title}
			{imageVersion}
			{hotspotsVerifiedVersion}
			{items}
			{onConfirmPositions}
		/>
	{:else}
		<div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
			{#each items as item (item.id)}
				<article class="hiai-surface flex flex-col justify-between gap-2 p-4 text-xs">
					<div class="space-y-1">
						<div class="text-sm font-bold text-foreground">{item.label}</div>
						{#if item.subtitle}
							<p class="text-muted-foreground">{item.subtitle}</p>
						{/if}
					</div>
					<div class="flex items-center justify-between border-t border-border pt-2.5">
						<span class="font-mono font-bold text-foreground">{item.priceLabel ?? 'Price unavailable'}</span>
						{#if item.unavailable}
							<span class="rounded border border-border bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">Unavailable</span>
						{:else if item.href}
							<a href={item.href} class="rounded-[var(--radius-control)] bg-primary px-2.5 py-1 text-[11px] font-semibold text-primary-foreground hover:opacity-90">View</a>
						{/if}
					</div>
				</article>
			{/each}
		</div>
	{/if}
</section>
