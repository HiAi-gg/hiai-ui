<!--
  @hiai-gg/hiai-ui/charts — Sparkline
  Zero-dependency responsive SVG line + area chart with interactive point inspection.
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
		valueSuffix?: string;
		title?: string;
		ariaLabel?: string;
		class?: string;
	}

	let {
		data,
		labels = [],
		color = 'var(--primary)',
		height = 120,
		showArea = true,
		showDots = false,
		valueSuffix = '',
		title,
		ariaLabel = 'Line chart',
		class: className = '',
	}: Props = $props();

	const W = 400;
	const H = 120;
	const PAD_X = 8;
	const PAD_Y = 12;
	const uid = Math.random().toString(36).slice(2, 8);

	let activeIdx = $state<number | null>(null);

	const stats = $derived.by(() => {
		if (data.length === 0) return { min: 0, max: 1, latest: 0 };
		const min = Math.min(...data);
		const max = Math.max(...data);
		return { min, max: max === min ? min + 1 : max, latest: data[data.length - 1] };
	});

	const points = $derived(
		data.map((val, i) => {
			const x = data.length === 1 ? W / 2 : PAD_X + (i / (data.length - 1)) * (W - PAD_X * 2);
			const norm = (val - stats.min) / (stats.max - stats.min);
			const y = H - PAD_Y - norm * (H - PAD_Y * 2);
			return { x, y, val, label: labels[i] ?? `#${i + 1}` };
		}),
	);

	const linePath = $derived(
		points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '),
	);

	const areaPath = $derived(
		points.length > 1
			? `${linePath} L${points[points.length - 1].x.toFixed(1)},${H - PAD_Y} L${points[0].x.toFixed(1)},${H - PAD_Y} Z`
			: '',
	);

	const readout = $derived(activeIdx !== null && points[activeIdx] ? points[activeIdx] : points[points.length - 1]);

	function handlePointerMove(e: PointerEvent) {
		if (points.length === 0) return;
		const rect = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
		if (rect.width <= 0) return;
		const relX = ((e.clientX - rect.left) / rect.width) * W;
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

<div class={cn('flex flex-col gap-2', className)} data-slot="sparkline">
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
		viewBox="0 0 {W} {H}"
		preserveAspectRatio="none"
		style="height: {height}px;"
		role="img"
		aria-label={ariaLabel}
		class="w-full overflow-visible"
		onpointermove={handlePointerMove}
		onpointerleave={() => (activeIdx = null)}
	>
		<defs>
			<linearGradient id="spark-grad-{uid}" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0%" stop-color={color} stop-opacity="0.28" />
				<stop offset="100%" stop-color={color} stop-opacity="0" />
			</linearGradient>
		</defs>

		<!-- Subtle baseline -->
		<line x1={PAD_X} y1={H - PAD_Y} x2={W - PAD_X} y2={H - PAD_Y} stroke="var(--border)" stroke-width="1" stroke-dasharray="3 3" />

		{#if showArea && areaPath}
			<path d={areaPath} fill="url(#spark-grad-{uid})" />
		{/if}

		{#if linePath}
			<path d={linePath} fill="none" stroke={color} stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" />
		{/if}

		{#if showDots}
			{#each points as p, i (i)}
				<circle cx={p.x} cy={p.y} r={activeIdx === i ? 4.5 : 2.5} fill={color} stroke="var(--card)" stroke-width="1.5" />
			{/each}
		{:else if activeIdx !== null && points[activeIdx]}
			{@const p = points[activeIdx]}
			<line x1={p.x} y1={PAD_Y} x2={p.x} y2={H - PAD_Y} stroke="var(--border)" stroke-width="1" />
			<circle cx={p.x} cy={p.y} r="4.5" fill={color} stroke="var(--card)" stroke-width="2" />
		{/if}
	</svg>
</div>
