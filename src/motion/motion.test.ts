import { render, fireEvent } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import SearchBar from '../components/SearchBar.svelte';
import { Button } from '../components/ui/button/index.js';
import Reveal from './Reveal.svelte';
import ParallaxBand from './ParallaxBand.svelte';
import ScrollScene from './ScrollScene.svelte';

describe('HiAi-UI motion & micro-interactions', () => {
	it('SearchBar expands on focus and stays expanded while query is non-empty', async () => {
		const { container, getByPlaceholderText } = render(SearchBar, {
			placeholder: 'Search docs...',
			expandOnFocus: true,
			compactClass: 'sm:w-52',
			expandedClass: 'sm:w-80',
		});

		const wrapper = container.querySelector('[data-slot="search-bar"]') as HTMLElement;
		const input = getByPlaceholderText('Search docs...') as HTMLInputElement;
		expect(wrapper.getAttribute('data-expanded')).toBe('false');
		expect(wrapper.className).toContain('sm:w-52');

		await fireEvent.focus(input);
		expect(wrapper.getAttribute('data-expanded')).toBe('true');
		expect(wrapper.className).toContain('sm:w-80');

		await fireEvent.input(input, { target: { value: 'carousel' } });
		await fireEvent.blur(input);
		expect(wrapper.getAttribute('data-expanded')).toBe('true');

		await fireEvent.keyDown(input, { key: 'Escape' });
		expect(input.value).toBe('');
		expect(wrapper.getAttribute('data-expanded')).toBe('false');
	});

	it('SearchBar supports modal trigger mode with zero kbd hotkey hints', async () => {
		let opened = 0;
		const { container, getByRole } = render(SearchBar, {
			mode: 'modal',
			size: 'sm',
			placeholder: 'Search',
			ariaLabel: 'Search',
			onOpenModal: () => {
				opened += 1;
			},
		});

		const btn = getByRole('button', { name: 'Search' });
		expect(btn.getAttribute('data-mode')).toBe('modal');
		expect(container.querySelector('kbd')).toBeNull();
		await fireEvent.click(btn);
		expect(opened).toBe(1);
	});

	it('Button renders tactile hiai-btn-motion class', () => {
		const { container } = render(Button, {});
		const btn = container.querySelector('button');
		expect(btn?.className).toContain('hiai-btn-motion');
	});

	it('Reveal sets preset and scroll-driven data attributes', () => {
		const { container } = render(Reveal, {
			preset: 'clip-reveal',
			mode: 'scroll-driven',
		});
		const el = container.querySelector('[data-slot="reveal"]');
		expect(el?.getAttribute('data-preset')).toBe('clip-reveal');
		expect(el?.getAttribute('data-scroll-reveal')).toBe('clip-reveal');
	});

	it('ParallaxBand renders background, midground, and foreground layers', () => {
		const { container } = render(ParallaxBand, { depth: 'deep' });
		const band = container.querySelector('[data-slot="parallax-band"]');
		expect(band?.getAttribute('data-depth')).toBe('deep');
		expect(band?.querySelector('[data-parallax-layer="bg"]')).not.toBeNull();
		expect(band?.querySelector('[data-parallax-layer="mid"]')).not.toBeNull();
		expect(band?.querySelector('[data-parallax-layer="fg"]')).not.toBeNull();
	});

	it('ScrollScene renders stage, progress readout, and milestone callouts', () => {
		const { container } = render(ScrollScene, {
			title: 'Scroll Demo',
			highlights: [
				{ at: 0.1, label: '01 · Entry', detail: 'Starts smoothly' },
				{ at: 0.5, label: '02 · Lock', detail: 'Settles flat' },
			],
		});
		const scene = container.querySelector('[data-slot="scroll-scene"]');
		expect(scene).not.toBeNull();
		expect(container.querySelectorAll('[data-unlocked]').length).toBe(2);
		expect(container.querySelector('canvas')).not.toBeNull();
	});
});
