import { render, fireEvent } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import ProductCard from './ProductCard.svelte';
import ServiceCard from './ServiceCard.svelte';
import ProductDetail from './ProductDetail.svelte';
import ServiceDetail from './ServiceDetail.svelte';

describe('ProductCard (enhanced)', () => {
	it('renders rating, stock pill, swatches, and quick view callback', async () => {
		const onQuickView = vi.fn();
		const { container, getByText } = render(ProductCard, {
			title: 'Studio Kit',
			price: '$49',
			rating: 4.9,
			reviewCount: 42,
			stockStatus: 'low-stock',
			variants: [{ id: 'mint', label: 'Mint', color: '#127d77' }],
			onQuickView,
		});

		expect(getByText('4.9')).toBeTruthy();
		expect(getByText('(42)')).toBeTruthy();
		expect(getByText('Low stock')).toBeTruthy();

		const qv = container.querySelector('[data-slot="product-quick-view"]') as HTMLButtonElement;
		await fireEvent.click(qv);
		expect(onQuickView).toHaveBeenCalledTimes(1);
	});
});

describe('ServiceCard', () => {
	it('renders highlights, delivery mode, and triggers booking callback', async () => {
		const onBook = vi.fn();
		const { getByText } = render(ServiceCard, {
			title: 'Migration Sprint',
			price: '$2,400',
			duration: '2 weeks',
			deliveryMode: 'Remote',
			highlights: ['Token mapping', 'CI checks'],
			onBook,
		});

		expect(getByText('Migration Sprint')).toBeTruthy();
		expect(getByText('Token mapping')).toBeTruthy();
		await fireEvent.click(getByText('Book Service'));
		expect(onBook).toHaveBeenCalledTimes(1);
	});
});

describe('ProductDetail', () => {
	it('switches variants updating price/SKU, adjusts quantity, and passes selection on add', async () => {
		const onAddToCart = vi.fn();
		const { container, getByRole } = render(ProductDetail, {
			title: 'Bundle',
			price: '$49',
			description: 'Full UI bundle.',
			media: [{ id: 'm1', kind: 'image', title: 'Cover', gradient: 'linear-gradient(#000, #333)' }],
			variants: [
				{ id: 'solo', label: 'Solo', price: '$49', sku: 'SKU-SOLO' },
				{ id: 'team', label: 'Team', price: '$149', sku: 'SKU-TEAM' },
			],
			onAddToCart,
		});

		await fireEvent.click(getByRole('radio', { name: 'Team' }));
		expect(container.querySelector('[data-slot="product-detail-price"]')?.textContent).toBe('$149');
		expect(container.querySelector('[data-slot="product-detail-sku"]')?.textContent).toContain('SKU-TEAM');

		await fireEvent.click(container.querySelector('[data-slot="qty-inc"]') as HTMLButtonElement);
		expect(container.querySelector('[data-slot="qty-value"]')?.textContent?.trim()).toBe('2');

		await fireEvent.click(container.querySelector('[data-slot="product-detail-add"]') as HTMLButtonElement);
		expect(onAddToCart).toHaveBeenCalledWith(
			expect.objectContaining({ variantId: 'team', quantity: 2, price: '$149', sku: 'SKU-TEAM' }),
		);
	});
});

describe('ServiceDetail', () => {
	it('updates estimated total live when switching tier and toggling add-ons', async () => {
		const onBook = vi.fn();
		const { container } = render(ServiceDetail, {
			title: 'UI Consulting',
			tiers: [
				{ id: 'base', name: 'Base', priceCents: 100000, summary: 'Audit', deliverables: ['Report'] },
				{ id: 'pro', name: 'Pro', priceCents: 200000, summary: 'Full', deliverables: ['Code'], recommended: true },
			],
			addons: [
				{ id: 'rush', label: 'Rush', priceCents: 50000 },
			],
			onBook,
		});

		expect(container.querySelector('[data-slot="service-detail-total"]')?.textContent).toContain('$2,000');

		await fireEvent.click(container.querySelector('[data-slot="service-addon-rush"]') as HTMLButtonElement);
		expect(container.querySelector('[data-slot="service-detail-total"]')?.textContent).toContain('$2,500');

		await fireEvent.click(container.querySelector('[data-slot="service-tier-base"]') as HTMLButtonElement);
		expect(container.querySelector('[data-slot="service-detail-total"]')?.textContent).toContain('$1,500');

		await fireEvent.click(container.querySelector('[data-slot="service-detail-book"]') as HTMLButtonElement);
		expect(onBook).toHaveBeenCalledWith({
			tierId: 'base',
			addonIds: ['rush'],
			totalCents: 150000,
		});
	});
});
