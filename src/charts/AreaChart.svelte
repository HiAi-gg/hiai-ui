<!--
  @hiai-gg/hiai-ui/charts — AreaChart
  Multi-series responsive SVG area/line chart with 1:1 ResizeObserver pixels
  (zero dot distortion, zero edge clipping), interactive legend toggles, and y-axis ticks.
-->
<script lang="ts">
	import { cn } from '../lib/utils.js';

	export interface AreaChartSeries {
		id: string;
		label: string;
		data: ReadonlyArray<number>;
		color?: string;
	}

	const DEFAULT_COLORS = ['var(--primary)', '#6366f1', '#ec4899', '#f59e0b', '#0ea5e9'];

	interface Props {
		series: ReadonlyArray<AreaChartSeries>;
		labels: ReadonlyArray<string>;
		height?: number;
		valueSuffix?: string;
		title?: string;
		ariaLabel?: string;
		class?: string;
	}

	let {
		series,
		labels,
		height = 220,
		valueSuffix = '',
		title,
		ariaLabel = 'Multi-series area chart',
		class: className = '',
	}: Props = $props();

	let wrapEl = $state<HTMLDivElement | null>(null);
	let svgWidth = $state(560);
	let activeIdx = $state<number | null>(null);
	let hiddenIds = $state<Record<string, boolean>>({});
	const uid = Math.random().toString(36).slice(2, 8);

	const PAD_LEFT = 46;
	const PAD_RIGHT = 18;
	const PAD_TOP = 18;
	const PAD_BOTTOM = 28;

	$effect(() => {
		if (!wrapEl || typeof ResizeObserver === 'undefined') return;
		const ro = new ResizeObserver((entries) => {
			const w = entries[0]?.contentRect.width ?? 0;
			if (w > 80) svgWidth = Math.round(w);
		});
		ro.observe(wrapEl);
		return () => ro.disconnect();
	});

	const visibleSeries = $derived(series.filter((s) => !hiddenIds[s.id]));
	const allValues = $derived(visibleSeries.flatMap((s) => [...s.data]));
	const yMax = $derived(Math.max(1, ...allValues, 0) * 1.12);
	const plotW = $derived(Math.max(40, svgWidth - PAD_LEFT - PAD_RIGHT));
	const plotH = $derived(Math.max(40, height - PAD_TOP - PAD_BOTTOM));
	const baseY = $derived(PAD_TOP + plotH);

	const yTicks = $derived([0, 0.25, 0.5, 0.75, 1].map((t) => ({
		y: PAD_TOP + plotH * (1 - t),
		val: Math.round(yMax * t),
	})));

	const renderedSeries = $derived(
		visibleSeries.map((s, si) => {
			const color = s.color ?? DEFAULT_COLORS[si % DEFAULT_COLORS.length];
			const pts = s.data.map((val, i) => {
				const x = s.data.length <= 1 ? PAD_LEFT + plotW / 2 : PAD_LEFT + (i / (s.data.length - 1)) * plotW;
				const y = PAD_TOP + plotH - (val / yMax) * plotH;
				return { x, y, val };
			});
			const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
			const areaPath =
				pts.length > 1
					? `${linePath} L${pts[pts.length - 1].x.toFixed(1)},${baseY} L${pts[0].x.toFixed(1)},${baseY} Z`
					: '';
			return { ...s, color, pts, linePath, areaPath };
		}),
	);

	function handlePointerMove(e: PointerEvent) {
		if (labels.length === 0) return;
		const rect = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
		if (rect.width <= 0) return;
		const relX = ((e.clientX - rect.left) / rect.width) * svgWidth;
		const clamped = Math.max(0, Math.min(1, (relX - PAD_LEFT) / plotW));
		activeIdx = Math.round(clamped * Math.max(0, labels.length - 1));
	}

	function toggleSeries(id: string) {
		hiddenIds = { ...hiddenIds, [id]: !hiddenIds[id] };
	}
</script>

<div bind:this={wrapEl} class={cn('flex w-full min-w-0 flex-col gap-3', className)} data-slot="area-chart">
	<div class="flex flex-wrap items-center justify-between gap-2">
		{#if title}
			<span class="text-xs font-semibold text-foreground">{title}</span>
		{/if}
		<div class="flex flex-wrap items-center gap-1.5" role="group" aria-label="Chart series legend">
			{#each series as s, si (s.id)}
				{@const color = s.color ?? DEFAULT_COLORS[si % DEFAULT_COLORS.length]}
				{@const off = Boolean(hiddenIds[s.id])}
				<button
					type="button"
					aria-pressed={!off}
					onclick={() => toggleSeries(s.id)}
					class={cn(
						'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-opacity',
						off ? 'border-border bg-muted/40 text-muted-foreground opacity-55 line-through' : 'border-border bg-card text-foreground',
					)}
				>
					<span class="h-2 w-2 rounded-full" style="background-color: {color};" aria-hidden="true"></span>
					<span>{s.label}</span>
					{#if activeIdx !== null && s.data[activeIdx] !== undefined && !off}
						<span class="font-mono font-bold tabular-nums">{s.data[activeIdx].toLocaleString()}{valueSuffix}</span>
					{/if}
				</button>
			{/each}
		</div>
	</div>

	<svg
		viewBox="0 0 {svgWidth} {height}"
		preserveAspectRatio="xMidYMid meet"
		style="height: {height}px;"
		role="img"
		aria-label={ariaLabel}
		class="block w-full"
		onpointermove={handlePointerMove}
		onpointerleave={() => (activeIdx = null)}
	>
		<defs>
			{#each renderedSeries as rs (rs.id)}
				<linearGradient id="area-{uid}-{rs.id}" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0%" stop-color={rs.color} stop-opacity="0.24" />
					<stop offset="100%" stop-color={rs.color} stop-opacity="0.01" />
				</linearGradient>
			{/each}
		</defs>

		{#each yTicks as tick (tick.val)}
			<line x1={PAD_LEFT} y1={tick.y} x2={svgWidth - PAD_RIGHT} y2={tick.y} stroke="var(--border)" stroke-opacity="0.55" stroke-width="1" stroke-dasharray={tick.val === 0 ? undefined : '3 3'} />
			<text x={PAD_LEFT - 8} y={tick.y + 3.5} text-anchor="end" font-size="10" fill="var(--muted-foreground)">
				{tick.val.toLocaleString()}
			</text>
		{/each}

		{#each renderedSeries as rs (rs.id)}
			{#if rs.areaPath}
				<path d={rs.areaPath} fill="url(#area-{uid}-{rs.id})" />
			{/if}
			{#if rs.linePath}
				<path d={rs.linePath} fill="none" stroke={rs.color} stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
			{/if}
		{/each}

		{#if activeIdx !== null && labels[activeIdx] !== undefined}
			{@const cx = labels.length <= 1 ? PAD_LEFT + plotW / 2 : PAD_LEFT + (activeIdx / (labels.length - 1)) * plotW}
			<line x1={cx} y1={PAD_TOP} x2={cx} y2={baseY} stroke="var(--border)" stroke-width="1.2" stroke-dasharray="2 2" />
			{#each renderedSeries as rs (rs.id)}
				{#if rs.pts[activeIdx]}
					<circle cx={rs.pts[activeIdx].x} cy={rs.pts[activeIdx].y} r="4.5" fill={rs.color} stroke="var(--card)" stroke-width="2" />
				{/if}
			{/each}
		{/if}

		{#if labels.length > 0}
			{@const step = Math.max(1, Math.ceil(labels.length / 6))}
			{#each labels as lbl, i (i)}
				{#if i === 0 || i === labels.length - 1 || i % step === 0}
					{@const lx = labels.length <= 1 ? PAD_LEFT + plotW / 2 : PAD_LEFT + (i / (labels.length - 1)) * plotW}
					<text
						x={lx}
						y={height - 8}
						text-anchor={i === 0 ? 'start' : i === labels.length - 1 ? 'end' : 'middle'}
						font-size="10"
						fill="var(--muted-foreground)"
					>
						{lbl}
					</text>
				{/if}
			{/each}
		{/if}
	</svg>
</div>
