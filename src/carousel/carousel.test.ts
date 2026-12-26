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
});
