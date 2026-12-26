<!--
  @hiai-gg/hiai-ui/charts — DonutChart
  Zero-dependency SVG donut/ring chart with center KPI readout and interactive legend.
-->
<script lang="ts">
	import { cn } from '../lib/utils.js';

	export interface DonutSegment {
		label: string;
		value: number;
		color?: string;
	}

	const DEFAULT_COLORS = ['#127d77', '#6366f1', '#ec4899', '#f59e0b', '#0ea5e9', '#10b981'];

	interface Props {
		segments: ReadonlyArray<DonutSegment>;
		size?: number;
		strokeWidth?: number;
		centerLabel?: string;
		valueSuffix?: string;
		ariaLabel?: string;
		class?: string;
	}

	let {
		segments,
		size = 160,
		strokeWidth = 22,
		centerLabel = 'Total',
		valueSuffix = '',
		ariaLabel = 'Donut chart',
		class: className = '',
	}: Props = $props();

	let activeIdx = $state<number | null>(null);

	const HOVER_GROW = 4;
	const PAD = Math.ceil(HOVER_GROW / 2) + 4;
	const total = $derived(segments.reduce((s, x) => s + Math.max(0, x.value), 0));
	const r = $derived(Math.max(8, (size - strokeWidth) / 2 - PAD));
	const circumference = $derived(2 * Math.PI * r);

	const arcs = $derived.by(() => {
		let offset = 0;
		return segments.map((seg, i) => {
			const val = Math.max(0, seg.value);
			const frac = total > 0 ? val / total : 0;
			const len = frac * circumference;
			const start = offset;
			offset += len;
			return {
				...seg,
				color: seg.color ?? DEFAULT_COLORS[i % DEFAULT_COLORS.length],
				pct: total > 0 ? Math.round(frac * 100) : 0,
				dasharray: `${Math.max(0, len - 2)} ${circumference}`,
				dashoffset: -start,
			};
		});
	});

	const activeSeg = $derived(activeIdx !== null ? arcs[activeIdx] : null);
</script>

<div class={cn('flex flex-col items-center gap-4 sm:flex-row sm:items-center', className)} data-slot="donut-chart">
	<div class="relative shrink-0" style="width: {size}px; height: {size}px;">
		<svg width={size} height={size} viewBox="0 0 {size} {size}" role="img" aria-label={ariaLabel} class="-rotate-90 overflow-visible">
			<circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--muted)" stroke-width={strokeWidth} />
			{#each arcs as arc, i (arc.label)}
				<circle
					cx={size / 2}
					cy={size / 2}
					r={r}
					fill="none"
					stroke={arc.color}
					stroke-width={activeIdx === i ? strokeWidth + HOVER_GROW : strokeWidth}
					stroke-dasharray={arc.dasharray}
					stroke-dashoffset={arc.dashoffset}
					class="cursor-pointer transition-all duration-200"
					opacity={activeIdx !== null && activeIdx !== i ? 0.45 : 1}
					role="presentation"
					onpointerenter={() => (activeIdx = i)}
					onpointerleave={() => (activeIdx = null)}
				/>
			{/each}
		</svg>
		<div class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
			<span class="font-mono text-xl font-extrabold tabular-nums text-foreground" data-slot="donut-center-value">
				{activeSeg ? `${activeSeg.value.toLocaleString()}${valueSuffix}` : `${total.toLocaleString()}${valueSuffix}`}
			</span>
			<span class="max-w-[72%] truncate text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
				{activeSeg ? activeSeg.label : centerLabel}
			</span>
		</div>
	</div>

	<ul class="w-full min-w-0 space-y-1.5 text-xs">
		{#each arcs as arc, i (arc.label)}
			<li>
				<button
					type="button"
					onpointerenter={() => (activeIdx = i)}
					onpointerleave={() => (activeIdx = null)}
					onfocus={() => (activeIdx = i)}
					onblur={() => (activeIdx = null)}
					class={cn(
						'flex w-full items-center justify-between gap-2 rounded-[var(--radius-control)] px-2 py-1 text-left transition-colors',
						activeIdx === i ? 'bg-accent text-accent-foreground' : 'hover:bg-muted/60',
					)}
				>
					<span class="flex min-w-0 items-center gap-2">
						<span class="h-2.5 w-2.5 shrink-0 rounded-full" style="background-color: {arc.color};" aria-hidden="true"></span>
						<span class="truncate font-medium text-foreground">{arc.label}</span>
					</span>
					<span class="shrink-0 font-mono font-semibold tabular-nums text-muted-foreground">{arc.pct}%</span>
				</button>
			</li>
		{/each}
	</ul>
</div>
