<!--
  @hiai-gg/hiai-ui/travel — TourCard
  Travel agency tour card supporting "from price" and "on request" modes.
-->
<script lang="ts">
	import { Calendar, Check, MapPin } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';

	export interface TourCardData {
		id: string;
		title: string;
		destination: string;
		durationDays: number;
		priceLabel?: string | null;
		dates?: ReadonlyArray<string>;
		inclusions?: ReadonlyArray<string>;
		imageUrl?: string;
		imageAlt?: string;
	}

	let {
		tour,
		onInquire,
		class: className = '',
	}: {
		tour: TourCardData;
		onInquire?: (tour: TourCardData) => void;
		class?: string;
	} = $props();
</script>

<article class={cn('hiai-surface flex flex-col overflow-hidden text-xs', className)} data-slot="tour-card">
	<div class="relative aspect-[16/10] w-full overflow-hidden bg-muted">
		{#if tour.imageUrl}
			<img src={tour.imageUrl} alt={tour.imageAlt ?? tour.title} class="h-full w-full object-cover" loading="lazy" />
		{:else}
			<div class="flex h-full items-center justify-center text-muted-foreground">{tour.destination}</div>
		{/if}
		<span class="absolute left-2.5 top-2.5 rounded-full bg-background/90 px-2.5 py-0.5 font-mono text-[10px] font-bold text-foreground backdrop-blur-sm">
			{tour.durationDays} days
		</span>
	</div>

	<div class="flex flex-1 flex-col justify-between gap-3 p-4">
		<div class="space-y-2">
			<div class="flex items-center gap-1 text-[11px] font-medium text-primary">
				<MapPin class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
				<span>{tour.destination}</span>
			</div>
			<h3 class="text-base font-bold leading-snug text-foreground">{tour.title}</h3>
			{#if tour.dates?.length}
				<div class="flex items-center gap-1 text-[11px] text-muted-foreground">
					<Calendar class="h-3 w-3 shrink-0" aria-hidden="true" />
					<span>Next dates: {tour.dates.slice(0, 2).join(', ')}</span>
				</div>
			{/if}
			{#if tour.inclusions?.length}
				<ul class="space-y-1 pt-1 text-[11px] text-muted-foreground">
					{#each tour.inclusions.slice(0, 3) as inc (inc)}
						<li class="flex items-center gap-1.5">
							<Check class="h-3 w-3 shrink-0 text-success" aria-hidden="true" />
							<span>{inc}</span>
						</li>
					{/each}
				</ul>
			{/if}
		</div>

		<div class="flex items-center justify-between gap-2 border-t border-border pt-3">
			<div>
				<div class="text-[10px] uppercase tracking-wide text-muted-foreground">
					{tour.priceLabel ? 'From' : 'Pricing'}
				</div>
				<div class="font-mono text-sm font-extrabold text-foreground">
					{tour.priceLabel ?? 'On request'}
				</div>
			</div>
			{#if onInquire}
				<button
					type="button"
					onclick={() => onInquire?.(tour)}
					class="rounded-[var(--radius-control)] bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90"
				>
					Request quote
				</button>
			{/if}
		</div>
	</div>
</article>
