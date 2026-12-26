<script lang="ts">
	import { toast } from 'svelte-sonner';
	import { InteractiveMap, formatCoords, type MapMarker, type MapRoute, type MapProjection } from '../../map/index.js';
	import { Sparkline, AreaChart, BarChart, DonutChart, TimeRangeSelector } from '../../charts/index.js';
	import { FileDropzone, CalendarGrid, CodeBlock, type CalendarEvent } from '../../content/index.js';
	import { SplitPane, PwaInstallPrompt } from '../../chrome/index.js';
	import { Button } from '../../components/ui/button/index.js';

	let projection = $state<MapProjection>('equalEarth');
	let pickMode = $state(false);
	let autoSpin = $state(false);
	let pickedText = $state<string | null>(null);
	let timeRange = $state('24h');
	let showPwaPreview = $state(true);
	let splitRatio = $state(48);

	const HUB_MARKERS: ReadonlyArray<MapMarker> = [
		{ id: 'lis', name: 'Lisbon', lon: -9.14, lat: 38.72, badge: 'EU', subtitle: 'Atlantic edge hub & design studio.' },
		{ id: 'lon', name: 'London', lon: -0.13, lat: 51.51, badge: 'UK', subtitle: 'Core API & partner relay.' },
		{ id: 'nyc', name: 'New York', lon: -74.01, lat: 40.71, badge: 'US', subtitle: 'North America CDN cluster.' },
		{ id: 'gru', name: 'São Paulo', lon: -46.63, lat: -23.55, badge: 'BR', subtitle: 'LATAM primary POP (PT-BR).' },
		{ id: 'dxb', name: 'Dubai', lon: 55.27, lat: 25.2, badge: 'MENA', subtitle: 'RTL & regional node.' },
		{ id: 'tyo', name: 'Tokyo', lon: 139.69, lat: 35.69, badge: 'APAC', subtitle: 'East Asia low-latency edge.' },
	];

	const ROUTES: ReadonlyArray<MapRoute> = [
		{ id: 'lis-nyc', name: 'Lisbon → New York', coordinates: [[-9.14, 38.72], [-74.01, 40.71]] },
		{ id: 'lis-gru', name: 'Lisbon → São Paulo', coordinates: [[-9.14, 38.72], [-46.63, -23.55]], dashed: true },
		{ id: 'lon-dxb', name: 'London → Dubai', coordinates: [[-0.13, 51.51], [55.27, 25.2]] },
		{ id: 'dxb-tyo', name: 'Dubai → Tokyo', coordinates: [[55.27, 25.2], [139.69, 35.69]], dashed: true },
	];

	const CHART_DATA: Readonly<Record<string, { line: number[]; labels: string[]; bars: { label: string; value: number }[]; donut: { label: string; value: number }[] }>> = {
		'15m': {
			line: [42, 48, 45, 51, 58, 54, 62, 60, 68, 66],
			labels: ['0m', '2m', '4m', '6m', '8m', '10m', '12m', '13m', '14m', 'Now'],
			bars: [{ label: 'UI', value: 64 }, { label: 'SDK', value: 52 }, { label: 'Map', value: 38 }, { label: 'Editor', value: 44 }],
			donut: [{ label: 'Web', value: 62 }, { label: 'Mobile', value: 26 }, { label: 'API', value: 12 }],
		},
		'1h': {
			line: [120, 148, 134, 162, 190, 178, 210, 196, 224, 240],
			labels: ['50m', '45m', '40m', '35m', '30m', '25m', '20m', '15m', '10m', 'Now'],
			bars: [{ label: 'UI', value: 210 }, { label: 'SDK', value: 165 }, { label: 'Map', value: 112 }, { label: 'Editor', value: 140 }],
			donut: [{ label: 'Web', value: 58 }, { label: 'Mobile', value: 28 }, { label: 'API', value: 14 }],
		},
		'6h': {
			line: [320, 380, 410, 390, 460, 520, 490, 580, 610, 595],
			labels: ['6h', '5h', '4h', '3h', '2.5h', '2h', '1.5h', '1h', '30m', 'Now'],
			bars: [{ label: 'UI', value: 580 }, { label: 'SDK', value: 420 }, { label: 'Map', value: 290 }, { label: 'Editor', value: 340 }],
			donut: [{ label: 'Web', value: 54 }, { label: 'Mobile', value: 31 }, { label: 'API', value: 15 }],
		},
		'24h': {
			line: [840, 920, 1080, 990, 1240, 1380, 1290, 1510, 1620, 1590],
			labels: ['00h', '03h', '06h', '09h', '12h', '15h', '18h', '20h', '22h', 'Now'],
			bars: [{ label: 'UI', value: 1480 }, { label: 'SDK', value: 1120 }, { label: 'Map', value: 780 }, { label: 'Editor', value: 940 }],
			donut: [{ label: 'Web', value: 52 }, { label: 'Mobile', value: 33 }, { label: 'API', value: 15 }],
		},
		'7d': {
			line: [5200, 5800, 6400, 6100, 7200, 7900, 8450],
			labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
			bars: [{ label: 'UI', value: 8400 }, { label: 'SDK', value: 6200 }, { label: 'Map', value: 4100 }, { label: 'Editor', value: 5300 }],
			donut: [{ label: 'Web', value: 49 }, { label: 'Mobile', value: 35 }, { label: 'API', value: 16 }],
		},
		'30d': {
			line: [19000, 22500, 24800, 23900, 28100, 31400, 34200, 36800],
			labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8'],
			bars: [{ label: 'UI', value: 34200 }, { label: 'SDK', value: 26800 }, { label: 'Map', value: 18400 }, { label: 'Editor', value: 21900 }],
			donut: [{ label: 'Web', value: 47 }, { label: 'Mobile', value: 36 }, { label: 'API', value: 17 }],
		},
	};

	const activeData = $derived(CHART_DATA[timeRange] ?? CHART_DATA['24h']);

	const now = new Date();
	const y = now.getFullYear();
	const m = String(now.getMonth() + 1).padStart(2, '0');
	const SAMPLE_EVENTS: ReadonlyArray<CalendarEvent> = [
		{ id: 'ev1', date: `${y}-${m}-08`, title: 'Design Review', time: '10:00', tone: 'primary' },
		{ id: 'ev2', date: `${y}-${m}-15`, title: 'v1.8 Release', time: '14:00', tone: 'success' },
		{ id: 'ev3', date: `${y}-${m}-22`, title: 'Audit Window', time: '09:00', tone: 'warning' },
		{ id: 'ev4', date: `${y}-${m}-26`, title: 'Token Sync', time: '16:30', tone: 'primary' },
	];

	const GEO_CODE = `import { InteractiveMap } from '@hiai-gg/hiai-ui/map';
import { geodesicDistanceKm, formatCoords } from '@hiai-gg/hiai-sdk/geo';

const km = Math.round(geodesicDistanceKm([-9.14, 38.72], [-74.01, 40.71]));
console.log(km, formatCoords(-9.14, 38.72)); // 5416 "38.72° N, 9.14° W"`;
</script>

<section id="map-data" class="scroll-mt-24 space-y-8">
	<div class="flex flex-wrap items-end justify-between gap-3">
		<div class="space-y-1">
			<h2 class="text-xl font-bold text-foreground sm:text-2xl">World Map, 3D Globe, Charts &amp; App Kits</h2>
			<p class="max-w-2xl text-xs text-muted-foreground sm:text-sm">
				Zero-dependency interactive maps &amp; SVG charts absorbed into <code>@hiai-gg/hiai-ui/map</code>, <code>/charts</code>, and <code>@hiai-gg/hiai-sdk/geo</code> — plus productivity kits (Dropzone, Calendar, SplitPane, CodeBlock, PWA Prompt).
			</p>
		</div>
		<div class="flex flex-wrap gap-2">
			<Button size="sm" variant={pickMode ? 'default' : 'outline'} onclick={() => (pickMode = !pickMode)}>
				{pickMode ? 'Pick Mode: ON' : 'Pick Location'}
			</Button>
			{#if projection === 'orthographic'}
				<Button size="sm" variant="outline" aria-pressed={autoSpin} onclick={() => (autoSpin = !autoSpin)}>
					{autoSpin ? 'Pause Spin' : 'Auto-Spin'}
				</Button>
			{/if}
		</div>
	</div>

	<!-- 1. InteractiveMap (Equal Earth / 3D Globe / Mercator) -->
	<div class="space-y-3">
		<InteractiveMap
			bind:projection
			bind:autoSpin
			{pickMode}
			markers={HUB_MARKERS}
			routes={ROUTES}
			radiusRings={[{ center: [-9.14, 38.72], radiusDeg: 10, label: 'EU Radius' }]}
			onMarkerSelect={(mk) => toast.info(`${mk.name} (${formatCoords(mk.lon, mk.lat)})`)}
			onCountrySelect={(c) => toast.info(`Selected country: ${c.name}`)}
			onPick={(coords) => {
				pickedText = formatCoords(coords.lon, coords.lat, 3);
				toast.success(`Picked ${pickedText}`);
			}}
		/>
		{#if pickedText}
			<p class="text-xs text-muted-foreground">Last picked coordinates: <strong class="font-mono text-foreground">{pickedText}</strong></p>
		{/if}
		<p class="text-[11px] text-muted-foreground">
			Zero runtime map dependencies · Vector geometry from
			<a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer" class="underline hover:text-primary">Natural Earth 110m (Public Domain / CC0)</a>.
		</p>
	</div>

	<!-- 2. Charts (@hiai-gg/hiai-ui/charts) -->
	<div class="hiai-surface space-y-5 p-5" data-slot="card">
		<div class="flex flex-wrap items-center justify-between gap-3">
			<div>
				<h3 class="text-base font-bold text-foreground">Data Visualization (<code>@hiai-gg/hiai-ui/charts</code>)</h3>
				<p class="text-xs text-muted-foreground">Zero-dependency theme-reactive SVG charts with interactive hover &amp; keyboard inspection.</p>
			</div>
			<TimeRangeSelector bind:value={timeRange} />
		</div>

		<div class="grid gap-5 lg:grid-cols-3">
			<div class="space-y-2 rounded-[var(--radius-card)] border border-border bg-muted/25 p-4">
				<Sparkline title="Active Sessions" data={activeData.line} labels={activeData.labels} height={140} showDots={true} showMinMax={true} />
			</div>
			<div class="space-y-2 rounded-[var(--radius-card)] border border-border bg-muted/25 p-4">
				<div class="text-xs font-semibold text-muted-foreground">Subpath Usage</div>
				<BarChart items={activeData.bars} height={130} />
			</div>
			<div class="flex items-center rounded-[var(--radius-card)] border border-border bg-muted/25 p-4">
				<DonutChart segments={activeData.donut} size={128} strokeWidth={18} centerLabel="Share" valueSuffix="%" />
			</div>
		</div>

		<div class="rounded-[var(--radius-card)] border border-border bg-muted/25 p-4">
			<AreaChart
				title="Traffic vs API Conversions (1:1 SVG — zero dot distortion)"
				labels={activeData.labels}
				series={[
					{ id: 'web', label: 'Web', data: activeData.line },
					{ id: 'api', label: 'API', data: activeData.line.map((v) => Math.round(v * 0.58)), color: '#6366f1' },
				]}
				height={200}
			/>
		</div>
	</div>

	<!-- 3. Productivity & Chrome Components -->
	<div class="grid gap-5 lg:grid-cols-12">
		<div class="lg:col-span-7">
			<CalendarGrid
				events={SAMPLE_EVENTS}
				onSelectEvent={(ev) => toast.info(`${ev.title} (${ev.date}${ev.time ? ` · ${ev.time}` : ''})`)}
			/>
		</div>
		<div class="flex flex-col gap-4 lg:col-span-5">
			<div class="hiai-surface space-y-3 p-4" data-slot="card">
				<h3 class="text-sm font-bold text-foreground">FileDropzone</h3>
				<FileDropzone maxFiles={4} maxSizeMb={10} onChange={(files) => toast.info(`${files.length} file(s) staged`)} />
			</div>
			{#if showPwaPreview}
				<PwaInstallPrompt
					appName="HiAi-UI"
					preview={true}
					onInstall={() => toast.success('PWA install triggered!')}
					onDismiss={() => (showPwaPreview = false)}
				/>
			{:else}
				<Button size="sm" variant="outline" onclick={() => (showPwaPreview = true)}>Restore PWA Install Banner</Button>
			{/if}
		</div>
	</div>

	<!-- 4. Resizable SplitPane + CodeBlock -->
	<div class="space-y-3">
		<div class="flex items-center justify-between">
			<h3 class="text-sm font-bold uppercase tracking-wider text-muted-foreground">Resizable SplitPane &amp; CodeBlock</h3>
			<span class="font-mono text-xs text-muted-foreground">Split: {splitRatio}% / {100 - splitRatio}%</span>
		</div>
		<div class="min-h-[300px] md:h-[220px]">
			<SplitPane bind:ratio={splitRatio} stackOnMobile={true}>
				{#snippet first()}
					<div class="flex h-full flex-col justify-center gap-2 p-5">
						<h4 class="text-sm font-bold text-foreground">Drag the divider to resize</h4>
						<p class="text-xs text-muted-foreground">
							Absorbed from <code>HiAi-Observe</code>. Double-click the divider to reset cleanly to 50/50.
						</p>
					</div>
				{/snippet}
				{#snippet second()}
					<div class="h-full p-3">
						<CodeBlock filename="map-example.ts" language="ts" code={GEO_CODE} showLineNumbers={true} class="h-full" />
					</div>
				{/snippet}
			</SplitPane>
		</div>
	</div>
</section>
