import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
import Flag from './Flag.svelte';

afterEach(cleanup);

describe('Flag shapes & glass finish', () => {
	it('supports round, square, and rect shapes with slice preserveAspectRatio', () => {
		const round = render(Flag, { props: { code: 'en', size: 20, shape: 'round' } });
		const roundEl = round.container.querySelector('[data-flag="gb"]') as HTMLElement;
		expect(roundEl.getAttribute('data-flag-shape')).toBe('round');
		expect(roundEl.style.width).toBe('20px');
		expect(roundEl.style.height).toBe('20px');
		expect(roundEl.style.borderRadius).toBe('9999px');

		const sq = render(Flag, { props: { code: 'pt', size: 20, shape: 'square' } });
		const sqEl = sq.container.querySelector('[data-flag="pt"]') as HTMLElement;
		expect(sqEl.getAttribute('data-flag-shape')).toBe('square');
		expect(sqEl.style.width).toBe('20px');
		expect(sqEl.style.height).toBe('20px');
		expect(sqEl.style.borderRadius).not.toBe('9999px');

		const rect = render(Flag, { props: { code: 'ru', size: 20, shape: 'rect' } });
		const rectEl = rect.container.querySelector('[data-flag="ru"]') as HTMLElement;
		expect(rectEl.getAttribute('data-flag-shape')).toBe('rect');
		expect(rectEl.style.width).toBe('28px');
		expect(rectEl.style.height).toBe('20px');
		expect(rectEl.innerHTML).toContain('preserveAspectRatio="xMidYMid slice"');
	});

	it('renders glass specular overlay when finish="glass"', () => {
		const glass = render(Flag, { props: { code: 'en', size: 24, shape: 'rect', finish: 'glass' } });
		const el = glass.container.querySelector('[data-flag="gb"]') as HTMLElement;
		expect(el.getAttribute('data-flag-finish')).toBe('glass');
		expect(el.classList.contains('hiai-flag-glass')).toBe(true);
		expect(el.innerHTML).toContain('linear-gradient');
	});
});
