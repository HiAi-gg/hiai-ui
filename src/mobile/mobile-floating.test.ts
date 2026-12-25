import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import MobileBottomDock from './MobileBottomDock.svelte';
import FloatingContacts from '../floating/FloatingContacts.svelte';
import Emoji from '../emoji/Emoji.svelte';
import { createUrlEmojiSet, registerEmojiSet, unregisterEmojiSet } from '../emoji/registry.js';

afterEach(() => {
	cleanup();
	unregisterEmojiSet('unit-test-emoji');
});

describe('MobileBottomDock (HiAi-Sound pattern)', () => {
	const items = [
		{ id: 'home', label: 'Home' },
		{ id: 'docs', label: 'Docs', badge: 3 },
		{ id: 'settings', label: 'Settings' },
	];

	it('renders scrollable dock with active aria-current and menu trigger', async () => {
		let menuClicked = false;
		const { getByRole, getByText } = render(MobileBottomDock, {
			props: {
				items,
				activeId: 'docs',
				variant: 'scrollable',
				showMenuTrigger: true,
				mobileOnly: false,
				publishOffset: false,
				onMenuTrigger: () => {
					menuClicked = true;
				},
			},
		});
		const activeBtn = getByText('Docs').closest('button');
		expect(activeBtn?.getAttribute('aria-current')).toBe('page');
		await fireEvent.click(getByRole('button', { name: 'Open menu' }));
		expect(menuClicked).toBe(true);
	});

	it('renders classic bar mode cleanly', () => {
		const { container } = render(MobileBottomDock, {
			props: {
				items,
				activeId: 'home',
				variant: 'bar',
				mobileOnly: false,
				publishOffset: false,
			},
		});
		expect(container.querySelector('[data-variant="bar"]')).not.toBeNull();
	});
});

describe('FloatingContacts dismissal contract', () => {
	it('opens menu and dismisses on Escape and outside pointerdown', async () => {
		const { getByRole, queryByRole } = render(FloatingContacts, {
			props: {
				channels: { email: 'hi@example.com' },
			},
		});
		const trigger = getByRole('button', { name: 'Quick contacts' });
		await fireEvent.click(trigger);
		expect(queryByRole('menu')).not.toBeNull();

		await fireEvent.keyDown(window, { key: 'Escape' });
		expect(queryByRole('menu')).toBeNull();

		await fireEvent.click(trigger);
		expect(queryByRole('menu')).not.toBeNull();
		await fireEvent.pointerDown(document.body);
		expect(queryByRole('menu')).toBeNull();
	});
});

describe('Emoji component adapter', () => {
	it('falls back to Unicode when no custom pack is registered', () => {
		const { getByText } = render(Emoji, { props: { name: 'rocket', size: 18 } });
		expect(getByText('🚀')).toBeTruthy();
	});

	it('renders img from a registered custom emoji pack', () => {
		registerEmojiSet(
			createUrlEmojiSet({
				id: 'unit-test-emoji',
				label: 'Unit Test Pack',
				baseUrl: 'https://cdn.example.com/e',
				ext: 'svg',
				map: { rocket: '1f680' },
			}),
		);
		const { container } = render(Emoji, {
			props: { name: 'rocket', set: 'unit-test-emoji', size: 24, label: 'Launch' },
		});
		const img = container.querySelector('img');
		expect(img?.getAttribute('src')).toBe('https://cdn.example.com/e/1f680.svg');
		expect(img?.getAttribute('alt')).toBe('Launch');
	});
});
