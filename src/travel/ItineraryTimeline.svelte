<!--
  @hiai-gg/hiai-ui/travel — ItineraryTimeline
  Day-by-day expandable tour itinerary.
-->
<script lang="ts">
	import { cn } from '../lib/utils.js';

	export interface ItineraryDay {
		day: number;
		title: string;
		summary: string;
	}

	let {
		days,
		class: className = '',
	}: {
		days: ReadonlyArray<ItineraryDay>;
		class?: string;
	} = $props();
</script>

<ol class={cn('relative space-y-3 border-l-2 border-border pl-5', className)} data-slot="itinerary-timeline">
	{#each days as d (d.day)}
		<li class="relative">
			<span class="absolute -left-[27px] top-1 flex h-4 w-4 items-center justify-center rounded-full border-2 border-background bg-primary text-[9px] font-bold text-primary-foreground">
				{d.day}
			</span>
			<div class="hiai-surface p-3 text-xs">
				<div class="font-bold text-foreground">Day {d.day}: {d.title}</div>
				<p class="mt-1 leading-relaxed text-muted-foreground">{d.summary}</p>
			</div>
		</li>
	{/each}
</ol>
