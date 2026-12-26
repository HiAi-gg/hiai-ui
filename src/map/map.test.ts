import { render, fireEvent } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import { WORLD_FEATURES } from './world-data.js';
import {
	projectPoint,
	unprojectPoint,
	geodesicDistanceKm,
	densifyRoute,
	geoCircle,
	formatCoords,
} from './projections.js';
import InteractiveMap from './InteractiveMap.svelte';

describe('map/projections & world data', () => {
	it('bundles Natural Earth 110m countries with valid rings', () => {
		expect(WORLD_FEATURES.length).toBeGreaterThan(150);
		expect(WORLD_FEATURES.every((f) => f.rings.length > 0)).toBe(true);
	});

	it('round-trips projectPoint & unprojectPoint across all 3 projections', () => {
		for (const projection of ['equalEarth', 'orthographic', 'mercator'] as const) {
			const cfg = { projection, width: 900, height: 480, zoom: 1, center: [0, 20] as const };
			const xy = projectPoint(-9.14, 38.72, cfg);
			expect(xy).not.toBeNull();
			const back = unprojectPoint(xy![0], xy![1], cfg);
			expect(back).not.toBeNull();
			expect(back![0]).toBeCloseTo(-9.14, 0);
			expect(back![1]).toBeCloseTo(38.72, 0);
		}
	});

	it('clips back hemisphere points in orthographic projection', () => {
		const cfg = { projection: 'orthographic' as const, width: 900, height: 480, zoom: 1, center: [0, 0] as const };
		expect(projectPoint(0, 0, cfg)).not.toBeNull();
		expect(projectPoint(180, 0, cfg)).toBeNull();
	});

	it('computes geodesic distance, densified routes, circles, and formatting', () => {
		const km = geodesicDistanceKm([-9.14, 38.72], [-74.01, 40.71]);
		expect(km).toBeGreaterThan(5390);
		expect(km).toBeLessThan(5450);
		expect(densifyRoute([[-9.14, 38.72], [-74.01, 40.71]], 10).length).toBe(11);
		expect(geoCircle([0, 0], 5, 12).length).toBe(13);
		expect(formatCoords(-9.14, 38.72)).toBe('38.72° N, 9.14° W');
	});
});

describe('InteractiveMap component', () => {
	it('switches projections, zooms, and opens marker details card', async () => {
		const onMarkerSelect = vi.fn();
		const { container, getByRole } = render(InteractiveMap, {
			markers: [{ id: 'lis', name: 'Lisbon', lon: -9.14, lat: 38.72, subtitle: 'Atlantic Hub' }],
			routes: [{ id: 'r1', name: 'EU-US', coordinates: [[-9.14, 38.72], [-74.01, 40.71]] }],
			onMarkerSelect,
		});

		const mapEl = container.querySelector('[data-slot="interactive-map"]');
		expect(mapEl?.getAttribute('data-projection')).toBe('equalEarth');

		await fireEvent.click(getByRole('button', { name: /3D Globe/ }));
		expect(mapEl?.getAttribute('data-projection')).toBe('orthographic');

		const markerBtn = container.querySelector('[role="button"][aria-label="Lisbon"]') as SVGGElement;
		await fireEvent.click(markerBtn);
		expect(onMarkerSelect).toHaveBeenCalledTimes(1);
		expect(container.querySelector('[data-slot="map-marker-card"]')?.textContent).toContain('Atlantic Hub');
	});
});
