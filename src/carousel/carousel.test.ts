import { render, fireEvent } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import CarouselPagination from './CarouselPagination.svelte';
import CarouselMenu from './CarouselMenu.svelte';
import MediaCarousel, { type MediaCarouselSlide } from './MediaCarousel.svelte';

const SLIDES: ReadonlyArray<MediaCarouselSlide> = [
	{ id: 's1', kind: 'image', title: 'Photo Slide', gradient: 'linear-gradient(135deg, #000, #333)' },
	{ id: 's2', kind: 'video', title: 'Video Slide' },
	{ id: 's3', kind: 'quote', quote: 'Clean quote text', author: 'Editor' },
];

describe('CarouselPagination', () => {
	it('renders all 5 variants and sets aria-current="true" on active item', async () => {
		for (const variant of ['dots', 'bars', 'numbers', 'thumbs'] as const) {
			const onSelect = vi.fn();
			const { container } = render(CarouselPagination, {
				total: 3,
				activeIndex: 1,
				variant,
				thumbs: [{ label: 'One' }, { label: 'Two' }, { label: 'Three' }],
				onSelect,
			});
			const nav = container.querySelector('[data-slot="carousel-pagination"]');
			expect(nav?.getAttribute('data-variant')).toBe(variant);
			const active = container.querySelector('[aria-current="true"]');
			expect(active).toBeTruthy();

			const buttons = container.querySelectorAll('button');
			await fireEvent.click(buttons[2]);
			expect(onSelect).toHaveBeenCalledWith(2);
		}

		const { container: frac } = render(CarouselPagination, {
			total: 4,
			activeIndex: 1,
			variant: 'fraction',
			onSelect: vi.fn(),
		});
		expect(frac.querySelector('[data-slot="carousel-fraction"]')?.textContent).toContain('02');
		expect(frac.querySelector('[data-slot="carousel-fraction"]')?.textContent).toContain('04');
	});
});

describe('CarouselMenu', () => {
	it('renders tabs mode with aria-selected and fires onSelect', async () => {
		const onSelect = vi.fn();
		const { container, getByRole } = render(CarouselMenu, {
			items: [
				{ id: 'a', label: 'Alpha', count: 3 },
				{ id: 'b', label: 'Beta', badge: 'NEW' },
				{ id: 'c', label: 'Gamma' },
			],
			activeId: 'a',
			variant: 'pills',
			mode: 'tabs',
			onSelect,
		});

		expect(container.querySelector('[role="tablist"]')).toBeTruthy();
		const beta = getByRole('tab', { name: /Beta/ });
		expect(beta.getAttribute('aria-selected')).toBe('false');
		await fireEvent.click(beta);
		expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: 'b' }));
	});
});

describe('MediaCarousel', () => {
	it('renders ARIA carousel region, slide labels, and opens/closes Lightbox', async () => {
		const { container } = render(MediaCarousel, {
			slides: SLIDES,
			pagination: 'thumbs',
			lightbox: true,
			ariaLabel: 'Gallery',
		});

		const region = container.querySelector('[aria-roledescription="carousel"]');
		expect(region).toBeTruthy();
		const slideNodes = container.querySelectorAll('[aria-roledescription="slide"]');
		expect(slideNodes.length).toBe(3);
		expect(slideNodes[0].getAttribute('aria-label')).toBe('1 of 3');

		const lbBtn = container.querySelector('[data-slot="media-carousel-lightbox-open"]') as HTMLButtonElement;
		expect(lbBtn).toBeTruthy();
		await fireEvent.click(lbBtn);
		expect(document.body.querySelector('[data-slot="media-carousel-lightbox"]')).toBeTruthy();

		const closeBtn = document.body.querySelector('[data-slot="lightbox-close"]') as HTMLButtonElement;
		await fireEvent.click(closeBtn);
		expect(document.body.querySelector('[data-slot="media-carousel-lightbox"]')).toBeNull();
	});

	it('renders WCAG Pause/Play autoplay toggle without aria-pressed and progress bar when autoplay > 0', async () => {
		vi.useFakeTimers();
		try {
			const onChange = vi.fn();
			const { container } = render(MediaCarousel, {
				slides: SLIDES,
				loop: true,
				autoplay: 3000,
				pagination: 'dots',
				slideEffect: 'depth',
				onChange,
			});

			const toggle = container.querySelector('[data-slot="carousel-autoplay-toggle"]') as HTMLButtonElement;
			expect(toggle).not.toBeNull();
			expect(toggle.getAttribute('aria-label')).toBe('Pause autoplay');
			expect(toggle.hasAttribute('aria-pressed')).toBe(false);

			const bar = container.querySelector('[data-slot="carousel-autoplay-progress"]');
			expect(bar).not.toBeNull();
			expect(bar?.getAttribute('data-paused')).toBe('false');

			// Slide FX data attribute attached
			const slide0 = container.querySelector('[data-slide-index="0"]');
			expect(slide0?.getAttribute('data-carousel-slide-fx')).toBe('depth');

			// Pause toggles label and pauses progress bar
			await fireEvent.click(toggle);
			expect(toggle.getAttribute('aria-label')).toBe('Play autoplay');
			const pausedBar = container.querySelector('[data-slot="carousel-autoplay-progress"]');
			expect(pausedBar?.getAttribute('data-paused')).toBe('true');

			// Resume and verify circular advance through slides 0 -> 1 -> 2 -> 0
			await fireEvent.click(toggle);
			await vi.advanceTimersByTimeAsync(3050);
			expect(onChange).toHaveBeenCalledWith(1);
			await vi.advanceTimersByTimeAsync(3050);
			expect(onChange).toHaveBeenCalledWith(2);
			await vi.advanceTimersByTimeAsync(3050);
			expect(onChange).toHaveBeenCalledWith(0);
		} finally {
			vi.useRealTimers();
		}
	});
});
