import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import MobileBottomDock from './MobileBottomDock.svelte';
import FloatingDock from '../floating/FloatingDock.svelte';
import FloatingContacts from '../floating/FloatingContacts.svelte';
import HeaderNav from '../components/header/HeaderNav.svelte';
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

	it('renders compact floating-icons pill and supports dismissible close + restore', async () => {
		const { container } = render(MobileBottomDock, {
			props: {
				items,
				activeId: 'home',
				variant: 'floating-icons',
				dismissible: true,
				mobileOnly: false,
				publishOffset: false,
			},
		});
		expect(container.querySelector('[data-variant="floating-icons"]')).not.toBeNull();
		const closeBtn = container.querySelector('[data-slot="mobile-dock-close"]') as HTMLButtonElement;
		expect(closeBtn).not.toBeNull();

		await fireEvent.click(closeBtn);
		const restore = container.querySelector('[data-slot="mobile-bottom-dock-restore"] button') as HTMLButtonElement;
		expect(restore).not.toBeNull();

		await fireEvent.click(restore);
		expect(container.querySelector('[data-variant="floating-icons"]')).not.toBeNull();
	});
});

describe('HeaderNav desktop dropdown & mega-menu', () => {
	it('opens dropdown and mega-menu panels, triggers onSelect, and dismisses on Escape and outside pointerdown', async () => {
		let picked = '';
		const { getByRole, queryByRole } = render(HeaderNav, {
			props: {
				openOnHover: false,
				items: [
					{
						id: 'docs',
						label: 'Docs',
						children: [
							{ label: 'Getting started', description: 'Quick setup', onSelect: () => { picked = 'start'; } },
						],
					},
					{
						id: 'mega',
						label: 'Explore',
						groups: [
							{ title: 'Group A', items: [{ label: 'Studio', href: '#studio' }] },
							{ title: 'Group B', items: [{ label: 'Shop', href: '#shop' }] },
						],
					},
				],
			},
		});

		const docsTrigger = getByRole('button', { name: 'Docs' });
		await fireEvent.click(docsTrigger);
		expect(getByRole('menu', { name: 'Docs' })).toBeTruthy();

		await fireEvent.click(getByRole('menuitem', { name: /Getting started/i }));
		expect(picked).toBe('start');
		expect(queryByRole('menu', { name: 'Docs' })).toBeNull();

		const megaTrigger = getByRole('button', { name: 'Explore' });
		await fireEvent.click(megaTrigger);
		expect(getByRole('menu', { name: 'Explore' })).toBeTruthy();

		await fireEvent.keyDown(window, { key: 'Escape' });
		expect(queryByRole('menu', { name: 'Explore' })).toBeNull();

		await fireEvent.click(megaTrigger);
		expect(getByRole('menu', { name: 'Explore' })).toBeTruthy();
		await fireEvent.pointerDown(document.body);
		expect(queryByRole('menu', { name: 'Explore' })).toBeNull();
	});
});

describe('FloatingContacts dismissal & placement contract', () => {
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

	it('supports bottom-left placement standalone and inside FloatingDock', () => {
		const r1 = render(FloatingContacts, {
			props: {
				position: 'bottom-left',
				standalone: true,
				channels: { email: 'hi@example.com' },
			},
		});
		const root1 = r1.container.querySelector('[data-slot="floating-contacts"]');
		expect(root1?.getAttribute('data-position')).toBe('bottom-left');
		expect(root1?.className).toContain('items-start');
		expect(root1?.className).toContain('left-4');
		cleanup();

		const { container } = render(FloatingDock, {
			props: { position: 'bottom-left' },
		});
		const dock = container.querySelector('[data-slot="floating-dock"]');
		expect(dock?.getAttribute('data-position')).toBe('bottom-left');
		expect(dock?.className).toContain('left-4');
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
