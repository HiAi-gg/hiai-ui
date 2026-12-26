import { render, fireEvent } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import Sparkline from './Sparkline.svelte';
import BarChart from './BarChart.svelte';
import DonutChart from './DonutChart.svelte';
import TimeRangeSelector from './TimeRangeSelector.svelte';

describe('charts suite', () => {
	it('renders Sparkline with latest readout', () => {
		const { container } = render(Sparkline, {
			title: 'Traffic',
			data: [10, 25, 42],
			labels: ['A', 'B', 'C'],
		});
		expect(container.querySelector('[data-slot="sparkline-readout"]')?.textContent).toContain('42');
	});

	it('renders vertical and horizontal BarChart', () => {
		const { container: v } = render(BarChart, { items: [{ label: 'UI', value: 80 }, { label: 'SDK', value: 40 }] });
		expect(v.querySelector('[data-slot="bar-chart"]')?.getAttribute('data-orientation')).toBe('vertical');

		const { container: h } = render(BarChart, {
			orientation: 'horizontal',
			items: [{ label: 'UI', value: 80 }],
			valueSuffix: '%',
		});
		expect(h.textContent).toContain('80%');
	});

	it('renders DonutChart with total center KPI and hover clearance padding', () => {
		const size = 128;
		const strokeWidth = 18;
		const { container } = render(DonutChart, {
			segments: [{ label: 'Web', value: 60 }, { label: 'Mobile', value: 40 }],
			size,
			strokeWidth,
			centerLabel: 'Total',
		});
		expect(container.querySelector('[data-slot="donut-center-value"]')?.textContent?.trim()).toBe('100');
		const circle = container.querySelector('svg circle');
		const r = Number(circle?.getAttribute('r') ?? 0);
		// Hover grows stroke by +4px (+2px outer edge); verify full clearance inside viewBox.
		expect(r + (strokeWidth + 4) / 2).toBeLessThanOrEqual(size / 2);
		expect(container.querySelector('svg')?.classList.contains('overflow-visible')).toBe(true);
	});

	it('switches TimeRangeSelector value on click', async () => {
		const onChange = vi.fn();
		const { getByRole } = render(TimeRangeSelector, { value: '24h', onChange });
		const btn7d = getByRole('radio', { name: '7d' });
		await fireEvent.click(btn7d);
		expect(onChange).toHaveBeenCalledWith('7d');
		expect(btn7d.getAttribute('aria-checked')).toBe('true');
	});
});
