<!--
  @hiai-gg/hiai-ui/charts — Sparkline
  Zero-dependency responsive SVG line + area chart with 1:1 ResizeObserver
  coordinate mapping so strokes never clip and circular dots never stretch.
-->
<script lang="ts">
	import { cn } from '../lib/utils.js';

	interface Props {
		data: ReadonlyArray<number>;
		labels?: ReadonlyArray<string>;
		color?: string;
		height?: number;
		showArea?: boolean;
		showDots?: boolean;
		showGrid?: boolean;
		showMinMax?: boolean;
		valueSuffix?: string;
		title?: string;
		ariaLabel?: string;
		class?: string;
	}

	let {
		data,
		labels = [],
		color = 'var(--primary)',
		height = 136,
		showArea = true,
		showDots = false,
		showGrid = true,
		showMinMax = false,
		valueSuffix = '',
		title,
		ariaLabel = 'Line chart',
		class: className = '',
	}: Props = $props();

	let wrapEl = $state<HTMLDivElement | null>(null);
	let svgWidth = $state(400);
	let activeIdx = $state<number | null>(null);
	const uid = Math.random().toString(36).slice(2, 8);

	const PAD_X = 18;
	const PAD_TOP = 18;
	const PAD_BOTTOM = 22;

	$effect(() => {
		if (!wrapEl || typeof ResizeObserver === 'undefined') return;
		const ro = new ResizeObserver((entries) => {
			const w = entries[0]?.contentRect.width ?? 0;
			if (w > 40) svgWidth = Math.round(w);
		});
		ro.observe(wrapEl);
		return () => ro.disconnect();
	});

	const stats = $derived.by(() => {
		if (data.length === 0) return { min: 0, max: 1, latest: 0 };
		const min = Math.min(...data);
		const max = Math.max(...data);
		return { min, max: max === min ? min + 1 : max, latest: data[data.length - 1] };
	});

	const plotW = $derived(Math.max(40, svgWidth - PAD_X * 2));
	const plotH = $derived(Math.max(30, height - PAD_TOP - PAD_BOTTOM));

	const points = $derived(
		data.map((val, i) => {
			const x = data.length === 1 ? svgWidth / 2 : PAD_X + (i / (data.length - 1)) * plotW;
			const norm = (val - stats.min) / (stats.max - stats.min);
			const y = PAD_TOP + plotH - norm * plotH;
			return { x, y, val, label: labels[i] ?? `#${i + 1}` };
		}),
	);

	const linePath = $derived(
		points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '),
	);

	const baseY = $derived(PAD_TOP + plotH);

	const areaPath = $derived(
		points.length > 1
			? `${linePath} L${points[points.length - 1].x.toFixed(1)},${baseY} L${points[0].x.toFixed(1)},${baseY} Z`
			: '',
	);

	const readout = $derived(activeIdx !== null && points[activeIdx] ? points[activeIdx] : points[points.length - 1]);

	function handlePointerMove(e: PointerEvent) {
		if (points.length === 0) return;
		const rect = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
		if (rect.width <= 0) return;
		const relX = ((e.clientX - rect.left) / rect.width) * svgWidth;
		let best = 0;
		let bestDist = Infinity;
		for (let i = 0; i < points.length; i++) {
			const d = Math.abs(points[i].x - relX);
			if (d < bestDist) {
				bestDist = d;
				best = i;
			}
		}
		activeIdx = best;
	}
</script>

<div bind:this={wrapEl} class={cn('flex w-full min-w-0 flex-col gap-2', className)} data-slot="sparkline">
	{#if title || readout}
		<div class="flex items-baseline justify-between gap-2 text-xs">
			<span class="font-semibold text-muted-foreground">{title ?? ''}</span>
			{#if readout}
				<span class="font-mono font-bold tabular-nums text-foreground" data-slot="sparkline-readout">
					{readout.val.toLocaleString()}{valueSuffix}
					<span class="ml-1 font-sans text-[10px] font-normal text-muted-foreground">{readout.label}</span>
				</span>
			{/if}
		</div>
	{/if}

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
			<linearGradient id="spark-grad-{uid}" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0%" stop-color={color} stop-opacity="0.26" />
				<stop offset="100%" stop-color={color} stop-opacity="0" />
			</linearGradient>
		</defs>

		{#if showGrid}
			<line x1={PAD_X} y1={PAD_TOP} x2={svgWidth - PAD_X} y2={PAD_TOP} stroke="var(--border)" stroke-opacity="0.45" stroke-width="1" stroke-dasharray="2 4" />
			<line x1={PAD_X} y1={PAD_TOP + plotH / 2} x2={svgWidth - PAD_X} y2={PAD_TOP + plotH / 2} stroke="var(--border)" stroke-opacity="0.45" stroke-width="1" stroke-dasharray="2 4" />
		{/if}
		<line x1={PAD_X} y1={baseY} x2={svgWidth - PAD_X} y2={baseY} stroke="var(--border)" stroke-width="1" stroke-dasharray="3 3" />

		{#if showArea && areaPath}
			<path d={areaPath} fill="url(#spark-grad-{uid})" />
		{/if}

		{#if linePath}
			<path d={linePath} fill="none" stroke={color} stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" />
		{/if}

		{#if showDots}
			{#each points as p, i (i)}
				<circle cx={p.x} cy={p.y} r={activeIdx === i ? 5 : 3.2} fill={color} stroke="var(--card)" stroke-width="1.75" />
			{/each}
		{:else if activeIdx !== null && points[activeIdx]}
			{@const p = points[activeIdx]}
			<line x1={p.x} y1={PAD_TOP} x2={p.x} y2={baseY} stroke="var(--border)" stroke-width="1" />
			<circle cx={p.x} cy={p.y} r="5" fill={color} stroke="var(--card)" stroke-width="2" />
		{/if}

		{#if labels.length > 1}
			<text x={PAD_X} y={height - 6} font-size="10" fill="var(--muted-foreground)" text-anchor="start">{labels[0]}</text>
			<text x={svgWidth - PAD_X} y={height - 6} font-size="10" fill="var(--muted-foreground)" text-anchor="end">{labels[labels.length - 1]}</text>
		{/if}
	</svg>

	{#if showMinMax && data.length > 0}
		<div class="flex items-center justify-between font-mono text-[10px] text-muted-foreground tabular-nums">
			<span>Min: {Math.min(...data).toLocaleString()}{valueSuffix}</span>
			<span>Max: {Math.max(...data).toLocaleString()}{valueSuffix}</span>
		</div>
	{/if}
</div>
