import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import GeoBanner from './GeoBanner.svelte';

beforeEach(() => {
	window.localStorage.clear();
});

afterEach(() => {
	cleanup();
});

describe('GeoBanner', () => {
	it('renders message, flag, switch button, stay button, and dismiss button', () => {
		const { getByRole, getByText, container } = render(GeoBanner, {
			props: {
				message: 'You are viewing Europe (EUR). Switch to Brazil (BRL)?',
				switchLabel: 'Switch to Brazil',
				stayLabel: 'Stay here',
				flagCode: 'br',
				lang: 'pt-BR',
				variant: 'accent',
			},
		});

		const banner = container.querySelector('[data-slot="geo-banner"]');
		expect(banner).not.toBeNull();
		expect(banner?.getAttribute('data-variant')).toBe('accent');
		expect(banner?.getAttribute('lang')).toBe('pt-BR');
		expect(getByText('You are viewing Europe (EUR). Switch to Brazil (BRL)?')).toBeTruthy();
		expect(getByRole('button', { name: 'Switch to Brazil' })).toBeTruthy();
		expect(getByRole('button', { name: 'Stay here' })).toBeTruthy();
		expect(getByRole('button', { name: 'Dismiss region banner' })).toBeTruthy();
	});

	it('renders an anchor link when switchHref is provided', () => {
		const onSwitch = vi.fn();
		const { getByRole } = render(GeoBanner, {
			props: {
				message: 'Switch region?',
				switchLabel: 'Go to BR',
				switchHref: 'https://example.com/br',
				onSwitch,
			},
		});

		const link = getByRole('link', { name: 'Go to BR' });
		expect(link.getAttribute('href')).toBe('https://example.com/br');
	});

	it('fires onSwitch and closes when switch button has no href', async () => {
		const onSwitch = vi.fn();
		const { getByRole, container } = render(GeoBanner, {
			props: {
				message: 'Switch to US?',
				switchLabel: 'Switch to US',
				onSwitch,
			},
		});

		await fireEvent.click(getByRole('button', { name: 'Switch to US' }));
		expect(onSwitch).toHaveBeenCalledTimes(1);
		await waitFor(() => {
			expect(container.querySelector('[data-slot="geo-banner"]')).toBeNull();
		});
	});

	it('dismisses via stay button, close button, and Escape key', async () => {
		const onStay = vi.fn();
		const first = render(GeoBanner, {
			props: {
				message: 'Switch region?',
				switchLabel: 'Switch',
				stayLabel: 'Keep EU',
				onStay,
			},
		});
		await fireEvent.click(first.getByRole('button', { name: 'Keep EU' }));
		expect(onStay).toHaveBeenCalledTimes(1);
		await waitFor(() => {
			expect(first.container.querySelector('[data-slot="geo-banner"]')).toBeNull();
		});
		cleanup();

		const second = render(GeoBanner, {
			props: {
				message: 'Switch region?',
				switchLabel: 'Switch',
				dismissLabel: 'Close geo notice',
				onStay,
			},
		});
		await fireEvent.click(second.getByRole('button', { name: 'Close geo notice' }));
		expect(onStay).toHaveBeenCalledTimes(2);
		await waitFor(() => {
			expect(second.container.querySelector('[data-slot="geo-banner"]')).toBeNull();
		});
		cleanup();

		const third = render(GeoBanner, {
			props: {
				message: 'Switch region?',
				switchLabel: 'Switch',
				onStay,
			},
		});
		const banner = third.container.querySelector('[data-slot="geo-banner"]')!;
		await fireEvent.keyDown(banner, { key: 'Escape' });
		expect(onStay).toHaveBeenCalledTimes(3);
		await waitFor(() => {
			expect(third.container.querySelector('[data-slot="geo-banner"]')).toBeNull();
		});
	});

	it('persists dismissal in localStorage when storageKey is set and stays hidden on re-mount', async () => {
		const key = 'test-geo-banner-pref';
		const first = render(GeoBanner, {
			props: {
				message: 'Switch region?',
				switchLabel: 'Switch',
				storageKey: key,
			},
		});

		await fireEvent.click(first.getByRole('button', { name: 'Stay here' }));
		expect(window.localStorage.getItem(key)).toBe('stay');
		cleanup();

		const second = render(GeoBanner, {
			props: {
				message: 'Switch region?',
				switchLabel: 'Switch',
				storageKey: key,
			},
		});
		await waitFor(() => {
			expect(second.container.querySelector('[data-slot="geo-banner"]')).toBeNull();
		});
	});
});
