<!--
  @hiai-gg/hiai-ui/charts — BarChart
  Zero-dependency responsive SVG/HTML bar chart (vertical or horizontal) with
  hover/focus readouts and keyboard accessibility.
-->
<script lang="ts">
	import { cn } from '../lib/utils.js';

	export interface BarChartItem {
		label: string;
		value: number;
		color?: string;
		hint?: string;
	}

	interface Props {
		items: ReadonlyArray<BarChartItem>;
		orientation?: 'vertical' | 'horizontal';
		valueSuffix?: string;
		height?: number;
		ariaLabel?: string;
		class?: string;
	}

	let {
		items,
		orientation = 'vertical',
		valueSuffix = '',
		height = 170,
		ariaLabel = 'Bar chart',
		class: className = '',
	}: Props = $props();

	let activeIdx = $state<number | null>(null);
	const maxVal = $derived(Math.max(1, ...items.map((i) => i.value)));
</script>

<div role="img" aria-label={ariaLabel} data-slot="bar-chart" data-orientation={orientation} class={cn('w-full', className)}>
	{#if orientation === 'horizontal'}
		<div class="space-y-2.5">
			{#each items as item, i (item.label)}
				{@const pct = Math.max(0, Math.min(100, (item.value / maxVal) * 100))}
				<div
					class="space-y-1"
					role="presentation"
					onpointerenter={() => (activeIdx = i)}
					onpointerleave={() => (activeIdx = null)}
				>
					<div class="flex items-baseline justify-between gap-2 text-xs">
						<span class="truncate font-medium text-foreground">{item.label}</span>
						<span class="shrink-0 font-mono font-bold tabular-nums text-foreground">
							{item.value.toLocaleString()}{valueSuffix}
						</span>
					</div>
					<div class="h-2.5 w-full overflow-hidden rounded-full bg-muted">
						<div
							class={cn('h-full rounded-full transition-all duration-300', activeIdx === i && 'brightness-110')}
							style="width: {pct}%; background-color: {item.color ?? 'var(--primary)'};"
						></div>
					</div>
				</div>
			{/each}
		</div>
	{:else}
		<div class="flex flex-col gap-2">
			<div class="flex items-end gap-2 border-b border-border pb-1" style="height: {height}px;">
				{#each items as item, i (item.label)}
					{@const pct = Math.max(2, Math.min(100, (item.value / maxVal) * 100))}
					<button
						type="button"
						aria-label={`${item.label}: ${item.value}${valueSuffix}`}
						onpointerenter={() => (activeIdx = i)}
						onpointerleave={() => (activeIdx = null)}
						onfocus={() => (activeIdx = i)}
						onblur={() => (activeIdx = null)}
						class="group flex h-full flex-1 flex-col items-center justify-end gap-1 focus-visible:outline-none"
					>
						<span class={cn('font-mono text-[10px] font-bold tabular-nums transition-opacity', activeIdx === i ? 'opacity-100 text-foreground' : 'opacity-0 text-muted-foreground sm:group-hover:opacity-100')}>
							{item.value.toLocaleString()}{valueSuffix}
						</span>
						<span
							class={cn(
								'block w-full max-w-[44px] rounded-t-[var(--radius-control)] transition-all duration-300 group-focus-visible:ring-2 group-focus-visible:ring-ring',
								activeIdx !== null && activeIdx !== i && 'opacity-50',
							)}
							style="height: {pct}%; background-color: {item.color ?? 'var(--primary)'};"
						></span>
					</button>
				{/each}
			</div>
			<div class="flex gap-2">
				{#each items as item (item.label)}
					<span class="flex-1 truncate text-center text-[10px] font-medium text-muted-foreground">{item.label}</span>
				{/each}
			</div>
		</div>
	{/if}
</div>
