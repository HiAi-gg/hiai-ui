<!--
  @hiai-gg/hiai-ui/map — InteractiveMap
  Zero-dependency, theme-reactive SVG world map & 3D Orthographic Globe.
  Supports Equal Earth, 3D Globe, and Mercator projections, geodesic routes with
  computed km distances, interactive markers, radius rings, location picker mode,
  pointer drag pan/rotate, wheel-free clean page scrolling, and keyboard navigation.
-->
<script lang="ts">
	import { Globe, Grid3x3, MapPin, Minus, Pause, Play, Plus, RotateCcw, X } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';
	import { WORLD_FEATURES } from './world-data.js';
	import {
		densifyRoute,
		formatCoords,
		generateGraticule,
		geoCircle,
		getMapScale,
		lineToSvgPath,
		projectPoint,
		ringToSvgPath,
		routeDistanceKm,
		unprojectPoint,
		type MapMarker,
		type MapProjection,
		type MapRoute,
	} from './projections.js';

	export interface MapRadiusRing {
		center: readonly [number, number];
		radiusDeg: number;
		label?: string;
	}

	interface Props {
		projection?: MapProjection;
		markers?: ReadonlyArray<MapMarker>;
		routes?: ReadonlyArray<MapRoute>;
		radiusRings?: ReadonlyArray<MapRadiusRing>;
		center?: [number, number];
		zoom?: number;
		showGraticule?: boolean;
		showProjectionSwitcher?: boolean;
		showControls?: boolean;
		showHud?: boolean;
		autoSpin?: boolean;
		wheelZoom?: boolean;
		pickMode?: boolean;
		selectedMarkerId?: string | null;
		onMarkerSelect?: (marker: MapMarker) => void;
		onCountrySelect?: (country: { id: string; name: string }) => void;
		onPick?: (coords: { lon: number; lat: number }) => void;
		heightClass?: string;
		ariaLabel?: string;
		class?: string;
	}

	let {
		projection = $bindable<MapProjection>('equalEarth'),
		markers = [],
		routes = [],
		radiusRings = [],
		center = $bindable<[number, number]>([10, 18]),
		zoom = $bindable(1),
		showGraticule = $bindable(true),
		showProjectionSwitcher = true,
		showControls = true,
		showHud = true,
		autoSpin = $bindable(false),
		wheelZoom = true,
		pickMode = false,
		selectedMarkerId = $bindable<string | null>(null),
		onMarkerSelect,
		onCountrySelect,
		onPick,
		heightClass = 'h-[380px] sm:h-[460px]',
		ariaLabel = 'Interactive world map',
		class: className = '',
	}: Props = $props();

	const VIEW_W = 900;
	const VIEW_H = 480;
	const GRATICULE_LINES = generateGraticule(30);

	let mapContainerEl = $state<HTMLDivElement | null>(null);
	let svgEl = $state<SVGSVGElement | null>(null);
	let hoveredCountry = $state<{ id: string; name: string } | null>(null);
	let selectedCountryId = $state<string | null>(null);
	let cursorCoords = $state<[number, number] | null>(null);
	let pickedCoords = $state<[number, number] | null>(null);
	let hoveredRoute = $state<{ id: string; name: string; km: number } | null>(null);
	let isDragging = $state(false);
	let prefersReduced = $state(false);

	// Non-reactive drag tracking
	let dragPointerId: number | null = null;
	let dragStartX = 0;
	let dragStartY = 0;
	let dragStartCenter: [number, number] = [10, 18];
	let dragMoved = false;

	const cfg = $derived({
		projection,
		width: VIEW_W,
		height: VIEW_H,
		zoom,
		center,
	});

	const sphereRadius = $derived(getMapScale(cfg));

	const renderedCountries = $derived(
		WORLD_FEATURES.map((f) => ({
			id: f.id,
			name: f.name,
			d: f.rings.map((r) => ringToSvgPath(r, cfg)).filter(Boolean).join(' '),
		})).filter((c) => c.d.length > 0),
	);

	const graticulePaths = $derived(
		showGraticule ? GRATICULE_LINES.map((line) => lineToSvgPath(line, cfg)).filter(Boolean) : [],
	);

	const renderedRoutes = $derived(
		routes.map((rt) => ({
			...rt,
			d: lineToSvgPath(densifyRoute(rt.coordinates, 24), cfg),
			km: Math.round(routeDistanceKm(rt.coordinates)),
		})),
	);

	const renderedRings = $derived(
		radiusRings.map((ring) => ({
			label: ring.label,
			d: ringToSvgPath(geoCircle(ring.center, ring.radiusDeg, 36), cfg),
		})),
	);

	const renderedMarkers = $derived(
		markers
			.map((m) => {
				const xy = projectPoint(m.lon, m.lat, cfg);
				return xy ? { marker: m, x: xy[0], y: xy[1] } : null;
			})
			.filter((x): x is { marker: MapMarker; x: number; y: number } => x !== null),
	);

	const pickedXY = $derived(pickedCoords ? projectPoint(pickedCoords[0], pickedCoords[1], cfg) : null);
	const activeMarker = $derived(markers.find((m) => m.id === selectedMarkerId) ?? null);

	function normLon(lon: number): number {
		let l = lon;
		while (l > 180) l -= 360;
		while (l < -180) l += 360;
		return l;
	}

	function clientToSvg(clientX: number, clientY: number): [number, number] | null {
		if (!svgEl) return null;
		const rect = svgEl.getBoundingClientRect();
		if (rect.width === 0 || rect.height === 0) return null;
		return [((clientX - rect.left) / rect.width) * VIEW_W, ((clientY - rect.top) / rect.height) * VIEW_H];
	}

	function onPointerDown(e: PointerEvent) {
		if (e.pointerType === 'mouse' && e.button !== 0) return;
		if (e.target instanceof Element && e.target.closest('[data-map-control]')) return;
		dragPointerId = e.pointerId;
		dragStartX = e.clientX;
		dragStartY = e.clientY;
		dragStartCenter = [center[0], center[1]];
		dragMoved = false;
	}

	function onPointerMove(e: PointerEvent) {
		const xy = clientToSvg(e.clientX, e.clientY);
		if (xy) {
			cursorCoords = unprojectPoint(xy[0], xy[1], cfg);
		}
		if (dragPointerId === null || e.pointerId !== dragPointerId) return;
		const dx = e.clientX - dragStartX;
		const dy = e.clientY - dragStartY;
		if (Math.hypot(dx, dy) > 5) {
			dragMoved = true;
			isDragging = true;
		}
		if (isDragging) {
			const sens = (projection === 'orthographic' ? 0.34 : 0.38) / Math.max(0.7, zoom);
			center = [
				normLon(dragStartCenter[0] - dx * sens),
				Math.max(-68, Math.min(68, dragStartCenter[1] + dy * sens)),
			];
		}
	}

	function onPointerUp(e: PointerEvent) {
		if (dragPointerId === null || e.pointerId !== dragPointerId) return;
		const wasMoved = dragMoved;
		dragPointerId = null;
		isDragging = false;
		dragMoved = false;

		if (!wasMoved && pickMode) {
			const xy = clientToSvg(e.clientX, e.clientY);
			if (xy) {
				const coords = unprojectPoint(xy[0], xy[1], cfg);
				if (coords) {
					pickedCoords = coords;
					onPick?.({ lon: Number(coords[0].toFixed(4)), lat: Number(coords[1].toFixed(4)) });
				}
			}
		}
	}

	function adjustZoom(factor: number) {
		zoom = Math.max(0.8, Math.min(6, Number((zoom * factor).toFixed(2))));
	}

	$effect(() => {
		if (!wheelZoom || !mapContainerEl || typeof window === 'undefined') return;
		const el = mapContainerEl;
		const onWheel = (e: WheelEvent) => {
			e.preventDefault();
			const factor = e.deltaY < 0 ? 1.16 : 1 / 1.16;
			const nextZoom = Math.max(0.8, Math.min(6, Number((zoom * factor).toFixed(2))));
			if (nextZoom === zoom) return;
			if (e.deltaY < 0) {
				const xy = clientToSvg(e.clientX, e.clientY);
				if (xy) {
					const target = unprojectPoint(xy[0], xy[1], cfg);
					if (target) {
						center = [
							normLon(center[0] + (target[0] - center[0]) * 0.14),
							Math.max(-68, Math.min(68, center[1] + (target[1] - center[1]) * 0.14)),
						];
					}
				}
			}
			zoom = nextZoom;
		};
		el.addEventListener('wheel', onWheel, { passive: false });
		return () => el.removeEventListener('wheel', onWheel);
	});

	function resetView() {
		center = [10, 18];
		zoom = 1;
		selectedMarkerId = null;
		selectedCountryId = null;
	}

	function handleKeyDown(e: KeyboardEvent) {
		if (e.target instanceof HTMLElement && e.target.closest('button, a, input')) {
			if (e.key !== 'Escape') return;
		}
		const step = 12 / Math.max(0.8, zoom);
		if (e.key === 'Escape' && selectedMarkerId) {
			selectedMarkerId = null;
		} else if (e.key === 'ArrowLeft') {
			e.preventDefault();
			center = [normLon(center[0] - step), center[1]];
		} else if (e.key === 'ArrowRight') {
			e.preventDefault();
			center = [normLon(center[0] + step), center[1]];
		} else if (e.key === 'ArrowUp') {
			e.preventDefault();
			center = [center[0], Math.min(68, center[1] + step)];
		} else if (e.key === 'ArrowDown') {
			e.preventDefault();
			center = [center[0], Math.max(-68, center[1] - step)];
		} else if (e.key === '+' || e.key === '=') {
			e.preventDefault();
			adjustZoom(1.25);
		} else if (e.key === '-') {
			e.preventDefault();
			adjustZoom(0.8);
		} else if (e.key === '0') {
			e.preventDefault();
			resetView();
		}
	}

	$effect(() => {
		if (typeof window === 'undefined') return;
		const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
		prefersReduced = Boolean(mq?.matches);
		const onChange = (ev: MediaQueryListEvent) => {
			prefersReduced = ev.matches;
		};
		mq?.addEventListener?.('change', onChange);
		return () => mq?.removeEventListener?.('change', onChange);
	});

	$effect(() => {
		if (!autoSpin || projection !== 'orthographic' || isDragging || prefersReduced || typeof window === 'undefined') {
			return;
		}
		let raf = 0;
		let last = performance.now();
		const tick = (now: number) => {
			const dt = Math.min(0.08, (now - last) / 1000);
			last = now;
			center = [normLon(center[0] + dt * 14), center[1]];
			raf = requestAnimationFrame(tick);
		};
		raf = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(raf);
	});
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<div
	bind:this={mapContainerEl}
	role="region"
	aria-label={ariaLabel}
	tabindex="0"
	onkeydown={handleKeyDown}
	data-slot="interactive-map"
	data-projection={projection}
	class={cn(
		'hiai-surface relative w-full overflow-hidden rounded-[var(--radius-panel)] select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
		heightClass,
		pickMode ? 'cursor-crosshair' : isDragging ? 'cursor-grabbing' : 'cursor-grab',
		className,
	)}
	style="touch-action: none;"
	onpointerdown={onPointerDown}
	onpointermove={onPointerMove}
	onpointerup={onPointerUp}
	onpointercancel={onPointerUp}
	onpointerleave={() => {
		hoveredCountry = null;
		hoveredRoute = null;
		cursorCoords = null;
	}}
>
	<svg
		bind:this={svgEl}
		viewBox="0 0 {VIEW_W} {VIEW_H}"
		preserveAspectRatio="xMidYMid meet"
		class="block h-full w-full"
		aria-hidden="true"
	>
		<!-- Ocean backdrop -->
		{#if projection === 'orthographic'}
			<circle
				cx={VIEW_W / 2}
				cy={VIEW_H / 2}
				r={sphereRadius}
				fill="color-mix(in oklch, var(--primary) 10%, var(--background))"
				stroke="var(--border)"
				stroke-width="1.5"
			/>
		{:else}
			<rect width={VIEW_W} height={VIEW_H} fill="color-mix(in oklch, var(--primary) 5%, var(--background))" />
		{/if}

		<!-- Graticule -->
		{#if showGraticule}
			<g fill="none" stroke="var(--border)" stroke-opacity="0.55" stroke-width="0.65">
				{#each graticulePaths as d, i (i)}
					<path {d} />
				{/each}
			</g>
		{/if}

		<!-- Countries -->
		<g>
			{#each renderedCountries as country (country.id)}
				{@const isHovered = hoveredCountry?.id === country.id}
				{@const isSelected = selectedCountryId === country.id}
				<path
					d={country.d}
					fill={isSelected
						? 'color-mix(in oklch, var(--primary) 42%, var(--card))'
						: isHovered
							? 'color-mix(in oklch, var(--primary) 24%, var(--card))'
							: 'color-mix(in oklch, var(--foreground) 11%, var(--card))'}
					stroke="var(--border)"
					stroke-width={isSelected || isHovered ? '1.2' : '0.6'}
					class="transition-colors duration-150"
					role="presentation"
					onpointerenter={() => (hoveredCountry = { id: country.id, name: country.name })}
					onpointerleave={() => {
						if (hoveredCountry?.id === country.id) hoveredCountry = null;
					}}
					onclick={() => {
						if (pickMode) return;
						selectedCountryId = country.id;
						onCountrySelect?.({ id: country.id, name: country.name });
					}}
				/>
			{/each}
		</g>

		<!-- Radius Rings -->
		{#each renderedRings as ring, i (i)}
			{#if ring.d}
				<path
					d={ring.d}
					fill="color-mix(in oklch, var(--primary) 12%, transparent)"
					stroke="var(--primary)"
					stroke-dasharray="4 3"
					stroke-width="1.2"
				/>
			{/if}
		{/each}

		<!-- Geodesic Routes -->
		{#each renderedRoutes as rt (rt.id)}
			{#if rt.d}
				<path
					d={rt.d}
					fill="none"
					stroke={rt.color ?? 'var(--primary)'}
					stroke-width={hoveredRoute?.id === rt.id ? '3' : '2'}
					stroke-dasharray={rt.dashed ? '6 4' : undefined}
					stroke-linecap="round"
					role="presentation"
					onpointerenter={() => (hoveredRoute = { id: rt.id, name: rt.name, km: rt.km })}
					onpointerleave={() => {
						if (hoveredRoute?.id === rt.id) hoveredRoute = null;
					}}
				/>
			{/if}
		{/each}

		<!-- Picked Coordinate Pin -->
		{#if pickedXY}
			<g transform="translate({pickedXY[0]}, {pickedXY[1]})">
				<circle r="10" fill="var(--primary)" fill-opacity="0.22" />
				<circle r="4.5" fill="var(--primary)" stroke="var(--background)" stroke-width="2" />
			</g>
		{/if}

		<!-- Markers -->
		{#each renderedMarkers as item (item.marker.id)}
			{@const active = selectedMarkerId === item.marker.id}
			<g
				transform="translate({item.x}, {item.y})"
				class="cursor-pointer"
				data-map-control="true"
				role="button"
				tabindex="0"
				aria-label={item.marker.name}
				onclick={(e) => {
					e.stopPropagation();
					selectedMarkerId = item.marker.id;
					onMarkerSelect?.(item.marker);
				}}
				onkeydown={(e) => {
					if (e.key === 'Enter' || e.key === ' ') {
						e.preventDefault();
						selectedMarkerId = item.marker.id;
						onMarkerSelect?.(item.marker);
					}
				}}
			>
				<circle r={active ? 13 : 9} fill={item.marker.color ?? 'var(--primary)'} fill-opacity={active ? 0.3 : 0.18} />
				<circle
					r={active ? 6 : 4.5}
					fill={item.marker.color ?? 'var(--primary)'}
					stroke="var(--background)"
					stroke-width="2"
				/>
				<text
					y="-11"
					text-anchor="middle"
					fill="var(--foreground)"
					font-size="10.5"
					font-weight="700"
					style="paint-order: stroke; stroke: var(--background); stroke-width: 3px; stroke-linejoin: round;"
				>
					{item.marker.name}
				</text>
			</g>
		{/each}
	</svg>

	<!-- Top-left Projection Switcher -->
	{#if showProjectionSwitcher}
		<div
			data-map-control="true"
			class="absolute left-3 top-3 inline-flex flex-wrap items-center gap-1 rounded-[var(--radius-control)] border border-[var(--surface-border)] bg-[var(--surface-bg)]/90 p-1 text-xs shadow-sm backdrop-blur-md"
			role="group"
			aria-label="Map projection"
		>
			{#each [
				{ id: 'equalEarth', label: 'Equal Earth' },
				{ id: 'orthographic', label: '3D Globe' },
				{ id: 'mercator', label: 'Mercator' },
			] as proj (proj.id)}
				<button
					type="button"
					aria-pressed={projection === proj.id}
					onclick={() => (projection = proj.id as MapProjection)}
					class={cn(
						'inline-flex min-h-[28px] items-center gap-1 rounded-[var(--radius-control)] px-2.5 text-[11px] font-semibold transition-colors',
						projection === proj.id
							? 'bg-primary text-primary-foreground'
							: 'text-muted-foreground hover:text-foreground',
					)}
					style="touch-action: manipulation;"
				>
					{#if proj.id === 'orthographic'}
						<Globe class="h-3 w-3" aria-hidden="true" />
					{/if}
					<span>{proj.label}</span>
				</button>
			{/each}
		</div>
	{/if}

	<!-- Right Controls Dock -->
	{#if showControls}
		<div
			data-map-control="true"
			class="absolute right-3 top-3 flex flex-col gap-1.5"
		>
			<button
				type="button"
				onclick={() => adjustZoom(1.3)}
				aria-label="Zoom in"
				data-slot="map-zoom-in"
				class="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] border border-[var(--surface-border)] bg-[var(--surface-bg)]/90 text-foreground shadow-sm backdrop-blur-md hover:border-primary"
				style="touch-action: manipulation;"
			>
				<Plus class="h-4 w-4" aria-hidden="true" />
			</button>
			<button
				type="button"
				onclick={() => adjustZoom(0.77)}
				aria-label="Zoom out"
				data-slot="map-zoom-out"
				class="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] border border-[var(--surface-border)] bg-[var(--surface-bg)]/90 text-foreground shadow-sm backdrop-blur-md hover:border-primary"
				style="touch-action: manipulation;"
			>
				<Minus class="h-4 w-4" aria-hidden="true" />
			</button>
			<button
				type="button"
				onclick={() => (showGraticule = !showGraticule)}
				aria-pressed={showGraticule}
				aria-label="Toggle graticule grid"
				class={cn(
					'inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] border bg-[var(--surface-bg)]/90 shadow-sm backdrop-blur-md hover:border-primary',
					showGraticule ? 'border-primary text-primary' : 'border-[var(--surface-border)] text-muted-foreground',
				)}
				style="touch-action: manipulation;"
			>
				<Grid3x3 class="h-4 w-4" aria-hidden="true" />
			</button>
			{#if projection === 'orthographic'}
				<button
					type="button"
					onclick={() => (autoSpin = !autoSpin)}
					aria-pressed={autoSpin}
					aria-label={autoSpin ? 'Pause globe spin' : 'Spin globe'}
					class={cn(
						'inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] border bg-[var(--surface-bg)]/90 shadow-sm backdrop-blur-md hover:border-primary',
						autoSpin ? 'border-primary text-primary' : 'border-[var(--surface-border)] text-muted-foreground',
					)}
					style="touch-action: manipulation;"
				>
					{#if autoSpin}
						<Pause class="h-3.5 w-3.5" aria-hidden="true" />
					{:else}
						<Play class="h-3.5 w-3.5 translate-x-px" aria-hidden="true" />
					{/if}
				</button>
			{/if}
			<button
				type="button"
				onclick={resetView}
				aria-label="Reset map view"
				class="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] border border-[var(--surface-border)] bg-[var(--surface-bg)]/90 text-foreground shadow-sm backdrop-blur-md hover:border-primary"
				style="touch-action: manipulation;"
			>
				<RotateCcw class="h-3.5 w-3.5" aria-hidden="true" />
			</button>
		</div>
	{/if}

	<!-- Active Marker Popup Card -->
	{#if activeMarker}
		<div
			data-map-control="true"
			data-slot="map-marker-card"
			class="hiai-popover-surface absolute bottom-12 left-3 z-20 w-[min(280px,calc(100%-1.5rem))] space-y-1.5 rounded-[var(--radius-card)] p-3.5 text-xs"
		>
			<div class="flex items-start justify-between gap-2">
				<div class="flex items-center gap-1.5">
					<MapPin class="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
					<span class="text-sm font-bold text-foreground">{activeMarker.name}</span>
					{#if activeMarker.badge}
						<span class="rounded-full bg-accent px-1.5 py-0.5 text-[9px] font-bold uppercase text-accent-foreground">
							{activeMarker.badge}
						</span>
					{/if}
				</div>
				<button
					type="button"
					onclick={() => (selectedMarkerId = null)}
					aria-label="Close marker details"
					class="inline-flex h-6 w-6 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
				>
					<X class="h-3.5 w-3.5" aria-hidden="true" />
				</button>
			</div>
			{#if activeMarker.subtitle}
				<p class="text-muted-foreground">{activeMarker.subtitle}</p>
			{/if}
			<div class="font-mono text-[10px] text-muted-foreground tabular-nums">
				{formatCoords(activeMarker.lon, activeMarker.lat)}
			</div>
			{#if activeMarker.href}
				<a href={activeMarker.href} class="inline-block font-semibold text-primary underline">Open details →</a>
			{/if}
		</div>
	{/if}

	<!-- Bottom Live HUD -->
	{#if showHud}
		<div
			data-map-control="true"
			class="pointer-events-none absolute inset-x-3 bottom-2.5 flex flex-wrap items-center justify-between gap-2 text-[10px] font-medium"
		>
			<div class="inline-flex items-center gap-2 rounded-full border border-[var(--surface-border)] bg-[var(--surface-bg)]/90 px-2.5 py-1 text-foreground backdrop-blur-md">
				<span class="font-mono tabular-nums">{zoom.toFixed(1)}×</span>
				{#if hoveredRoute}
					<span class="text-primary">• {hoveredRoute.name}: {hoveredRoute.km.toLocaleString()} km</span>
				{:else if hoveredCountry}
					<span class="text-primary">• {hoveredCountry.name}</span>
				{:else if pickMode}
					<span class="text-primary">• Click map to pick coordinates</span>
				{:else}
					<span class="text-muted-foreground">• Drag to {projection === 'orthographic' ? 'rotate' : 'pan'}{wheelZoom ? ' · Scroll to zoom' : ''}</span>
				{/if}
			</div>
			{#if cursorCoords}
				<span class="rounded-full border border-[var(--surface-border)] bg-[var(--surface-bg)]/90 px-2.5 py-1 font-mono text-foreground tabular-nums backdrop-blur-md">
					{formatCoords(cursorCoords[0], cursorCoords[1])}
				</span>
			{/if}
		</div>
	{/if}
</div>
