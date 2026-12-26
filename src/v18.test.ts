import { render, fireEvent } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import Sparkline from './charts/Sparkline.svelte';
import AreaChart from './charts/AreaChart.svelte';
import HotspotImage from './hotspot/HotspotImage.svelte';
import SortableList from './studio/SortableList.svelte';
import PrivacyDataPanel from './chrome/PrivacyDataPanel.svelte';
import AiAssistantWindow from './floating/AiAssistantWindow.svelte';
import DirectoryResourceCard from './directory/DirectoryResourceCard.svelte';
import TourInquiryForm from './travel/TourInquiryForm.svelte';
import ThemeScope from './theme/ThemeScope.svelte';
import ProductCard from './commerce/ProductCard.svelte';
import { THEME_STYLES } from './theme/palettes.js';
import { computeDropIndex, reorderList } from './lib/interactions/sortable.js';

describe('HiAi-UI v1.8 verification', () => {
	it('registers 11 surface styles including chamfer, clay, and wire', () => {
		const ids = THEME_STYLES.map((s) => s.id);
		expect(ids).toHaveLength(11);
		expect(ids).toContain('chamfer');
		expect(ids).toContain('clay');
		expect(ids).toContain('wire');
	});

	it('Sparkline and AreaChart do NOT use preserveAspectRatio="none"', () => {
		const sp = render(Sparkline, { data: [10, 20, 15, 30], labels: ['A', 'B', 'C', 'D'], showDots: true });
		expect(sp.container.querySelector('svg')?.getAttribute('preserveAspectRatio')).toBe('xMidYMid meet');

		const ac = render(AreaChart, {
			labels: ['Mon', 'Tue', 'Wed'],
			series: [{ id: 's1', label: 'Web', data: [10, 25, 18] }],
		});
		expect(ac.container.querySelector('svg')?.getAttribute('preserveAspectRatio')).toBe('xMidYMid meet');
	});

	it('ThemeScope isolates theme attributes without mutating documentElement', () => {
		const prevStyle = document.documentElement.getAttribute('data-style');
		const { container } = render(ThemeScope, { mode: 'dark', style: 'chamfer', palette: 'cobalt-pro' });
		const scope = container.querySelector('[data-theme-scope]');
		expect(scope?.getAttribute('data-style')).toBe('chamfer');
		expect(scope?.getAttribute('data-mode')).toBe('dark');
		expect(scope?.classList.contains('dark')).toBe(true);
		expect(document.documentElement.getAttribute('data-style')).toBe(prevStyle);
	});

	it('HotspotImage shows verification alert after photo version change and confirms positions', async () => {
		const onConfirmPositions = vi.fn();
		const { getByText, queryByTestId, container } = render(HotspotImage, {
			src: 'https://example.com/photo-v2.jpg',
			alt: 'Demo table',
			imageVersion: 2,
			hotspotsVerifiedVersion: 1,
			items: [{ id: 'i1', label: 'Kettle', variantId: 'v1', x: 0.4, y: 0.5 }],
			onConfirmPositions,
		});
		expect(container.querySelector('[data-slot="hotspot-verify-banner"]')).not.toBeNull();
		await fireEvent.click(getByText('Confirm positions'));
		expect(onConfirmPositions).toHaveBeenCalledWith(2);
		expect(queryByTestId('missing')).toBeNull();
	});

	it('SortableList moves items via button controls', async () => {
		const onReorder = vi.fn();
		const { getByLabelText } = render(SortableList, {
			items: [
				{ id: 'a', label: 'Hero', type: 'hero' },
				{ id: 'b', label: 'Grid', type: 'grid' },
			],
			onReorder,
		});
		await fireEvent.click(getByLabelText('Move Hero down'));
		expect(onReorder).toHaveBeenCalledTimes(1);
		expect(onReorder.mock.calls[0][0].map((x: { id: string }) => x.id)).toEqual(['b', 'a']);
	});

	it('PrivacyDataPanel keeps delete disabled until email, phrase, and both checkboxes match', async () => {
		const onDelete = vi.fn();
		const { container, getByPlaceholderText, getAllByRole } = render(PrivacyDataPanel, {
			expectedEmail: 'demo@example.com',
			confirmationPhrase: 'DELETE MY ACCOUNT',
			onDelete,
		});
		const btn = container.querySelector('[data-slot="privacy-delete-submit"]') as HTMLButtonElement;
		expect(btn.disabled).toBe(true);

		await fireEvent.input(getByPlaceholderText('Type your account email'), { target: { value: 'demo@example.com' } });
		await fireEvent.input(getByPlaceholderText('DELETE MY ACCOUNT'), { target: { value: 'DELETE MY ACCOUNT' } });
		const checkboxes = getAllByRole('checkbox');
		await fireEvent.click(checkboxes[0]);
		expect(btn.disabled).toBe(true);
		await fireEvent.click(checkboxes[1]);
		expect(btn.disabled).toBe(false);
		await fireEvent.click(btn);
		expect(onDelete).toHaveBeenCalledWith({ email: 'demo@example.com', phrase: 'DELETE MY ACCOUNT' });
	});

	it('AiAssistantWindow opens Clear & Delete Data panel', async () => {
		const { container } = render(AiAssistantWindow, { open: true, mode: 'modal' });
		const trigger = document.body.querySelector('[aria-label="Clear or delete assistant data"]') as HTMLButtonElement;
		expect(trigger).not.toBeNull();
		await fireEvent.click(trigger);
		expect(document.body.querySelector('[data-slot="ai-clear-data-panel"]')).not.toBeNull();
		expect(container).toBeTruthy();
	});

	it('DirectoryResourceCard hides Apply button when intakeStatus is unknown', () => {
		const { queryByText, getByText } = render(DirectoryResourceCard, {
			entry: {
				id: 'r1',
				title: 'Fellowship',
				resourceType: 'Fellowship',
				region: 'Global',
				terms: 'TBD',
				deadlineAt: null,
				intakeStatus: 'unknown',
				sourceName: 'Registry',
				sourceUrl: 'https://example.com',
				applyUrl: 'https://example.com/apply',
				verifiedAt: '2026-12-01',
			},
		});
		expect(queryByText('Apply')).toBeNull();
		expect(getByText('Submissions unavailable')).toBeTruthy();
	});

	it('TourInquiryForm submits with phone only and no calendar dates', async () => {
		const onSubmit = vi.fn().mockResolvedValue({ receiptRef: 'RCPT-42' });
		const { getByPlaceholderText, getByText } = render(TourInquiryForm, {
			tourId: 't1',
			tourTitle: 'Coast Escape',
			onSubmit,
		});
		await fireEvent.input(getByPlaceholderText('Alex Rivera'), { target: { value: 'Ana' } });
		await fireEvent.input(getByPlaceholderText('+351 900 000 000'), { target: { value: '+351111222' } });
		await fireEvent.click(getByText('Send inquiry'));
		expect(onSubmit).toHaveBeenCalledTimes(1);
		expect(onSubmit.mock.calls[0][0].email).toBeUndefined();
		expect(onSubmit.mock.calls[0][0].marketingConsent).toBe(false);
	});

	it('ProductCard supports editorial variant, disabled seller offer, disclosure, and favorite toggle', async () => {
		const onToggleFavorite = vi.fn();
		const onAction = vi.fn();
		const { container, getByText } = render(ProductCard, {
			title: 'Ceramic Kettle',
			price: '€68.00',
			variant: 'editorial',
			offerUnavailable: true,
			affiliateDisclosure: 'Affiliate link disclosure.',
			favorite: true,
			onToggleFavorite,
			onAction,
		});
		expect(container.querySelector('[data-variant="editorial"]')).not.toBeNull();
		const actionBtn = container.querySelector('[data-slot="product-action"]') as HTMLButtonElement;
		expect(actionBtn.disabled).toBe(true);
		expect(getByText('Affiliate link disclosure.')).toBeTruthy();
		const favBtn = container.querySelector('[data-slot="product-favorite"]') as HTMLButtonElement;
		expect(favBtn.getAttribute('aria-pressed')).toBe('true');
		await fireEvent.click(favBtn);
		expect(onToggleFavorite).toHaveBeenCalledTimes(1);
	});

	it('reorderList and computeDropIndex handle edge cases cleanly', () => {
		const arr = ['a', 'b', 'c', 'd'];
		expect(reorderList(arr, 0, 2)).toEqual(['b', 'c', 'a', 'd']);
		expect(reorderList(arr, 3, 0)).toEqual(['d', 'a', 'b', 'c']);
		expect(reorderList(arr, 1, 1)).toEqual(arr);
		expect(reorderList(arr, -1, 2)).toEqual(arr);

		const rects = [
			{ top: 0, height: 40 },
			{ top: 44, height: 40 },
			{ top: 88, height: 40 },
		];
		expect(computeDropIndex(rects, 10)).toBe(0);
		expect(computeDropIndex(rects, 55)).toBe(1);
		expect(computeDropIndex(rects, 150)).toBe(3);
	});
});
