import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import FeedbackWindow from './FeedbackWindow.svelte';
import AiAssistantWindow from './AiAssistantWindow.svelte';
import CookieConsentBanner from '../chrome/CookieConsentBanner.svelte';
import LegalTabs from '../components/LegalTabs.svelte';
import {
	COOKIE_CONSENT_STORAGE_KEY,
	readCookiePreferences,
	resetCookiePreferences,
} from '../chrome/cookie-consent.js';

beforeEach(() => {
	window.localStorage.clear();
});

afterEach(() => {
	cleanup();
	resetCookiePreferences();
});

describe('FeedbackWindow (3 modes + validation + submit)', () => {
	it('renders popover, modal, and fullscreen modes and submits validated payload', async () => {
		const onSubmit = vi.fn();
		const { getByRole, getByLabelText, getByText } = render(FeedbackWindow, {
			props: {
				open: true,
				mode: 'popover',
				onSubmit,
			},
		});

		expect(document.querySelector('[data-slot="feedback-window"]')?.getAttribute('data-mode')).toBe('popover');

		await fireEvent.click(getByRole('button', { name: 'Floating modal' }));
		expect(document.querySelector('[data-slot="feedback-window"]')?.getAttribute('data-mode')).toBe('modal');

		await fireEvent.click(getByRole('button', { name: 'Full screen' }));
		expect(document.querySelector('[data-slot="feedback-window"]')?.getAttribute('data-mode')).toBe('fullscreen');

		// Submit empty -> validation errors
		await fireEvent.click(getByRole('button', { name: 'Send message' }));
		expect(onSubmit).not.toHaveBeenCalled();
		expect(getByText('Enter your name.')).toBeTruthy();

		// Fill & submit
		await fireEvent.input(getByLabelText(/Name/i), { target: { value: 'Alex' } });
		await fireEvent.input(getByLabelText(/Email/i), { target: { value: 'alex@example.com' } });
		await fireEvent.input(getByLabelText(/Message/i), { target: { value: 'Great component library!' } });
		await fireEvent.click(getByRole('button', { name: 'Send message' }));

		await waitFor(() => {
			expect(onSubmit).toHaveBeenCalledTimes(1);
			expect(document.querySelector('[data-slot="feedback-success"]')).not.toBeNull();
		});
	});

	it('resolves ALL 7 built-in emoji packs and native mode uniformly inside FeedbackWindow', async () => {
		const packs = ['sensa', 'emojitwo', 'fun-emoji', 'lark', 'dotto', 'iconic-drills', 'beedii', 'native'];
		for (const pack of packs) {
			cleanup();
			const { container } = render(FeedbackWindow, {
				props: {
					open: true,
					mode: 'popover',
					emojiSet: pack,
				},
			});

			const ratingBox = container.querySelector('[data-slot="feedback-ratings"]') ?? document.querySelector('[data-slot="feedback-ratings"]');
			expect(ratingBox).not.toBeNull();

			await waitFor(() => {
				expect(ratingBox?.getAttribute('data-emoji-set')).toBe(pack);
				const buttons = ratingBox?.querySelectorAll('button') ?? [];
				expect(buttons.length).toBe(5);
			});

			// Ensure no raw shortcode text leaked
			const text = ratingBox?.textContent ?? '';
			for (const raw of ['angry', 'sad', 'thinking', 'star_struck']) {
				expect(text).not.toContain(raw);
			}
		}
	});
});

describe('AiAssistantWindow (3 modes + rich responses)', () => {
	it('renders rich markdown, code block, reasoning disclosure, citations, and feedback toggle', async () => {
		const onSend = vi.fn(async () => ({
			content: '## Theme setup\n\nUse `data-style="glass"`.\n\n```ts\nconst mode = "dark";\n```\n\n- Zero FOUC\n- WCAG AA',
			thinking: 'Checked 4-axis token contract.',
			citations: [{ label: 'HiAi-UI Docs', href: 'https://hiai.gg/ui' }],
			suggestions: ['Show another example'],
		}));

		const { getByRole, getByText } = render(AiAssistantWindow, {
			props: {
				open: true,
				mode: 'modal',
				onSend,
			},
		});

		expect(document.querySelector('[data-slot="ai-assistant-window"]')?.getAttribute('data-mode')).toBe('modal');

		const input = getByRole('textbox');
		await fireEvent.input(input, { target: { value: 'How do themes work?' } });
		await fireEvent.click(getByRole('button', { name: 'Send message' }));

		await waitFor(() => {
			expect(onSend).toHaveBeenCalledTimes(1);
			expect(getByText('Theme setup')).toBeTruthy();
			expect(getByText('HiAi-UI Docs')).toBeTruthy();
			expect(getByText('Show another example')).toBeTruthy();
		});

		// Reasoning expands on click
		await fireEvent.click(getByRole('button', { name: /Reasoning/i }));
		expect(getByText('Checked 4-axis token contract.')).toBeTruthy();

		// Switch to fullscreen mode
		await fireEvent.click(getByRole('button', { name: 'Full screen' }));
		expect(document.querySelector('[data-slot="ai-assistant-window"]')?.getAttribute('data-mode')).toBe('fullscreen');

		// Feedback thumbs up toggles aria-pressed
		const helpfulBtns = document.querySelectorAll('button[aria-label="Helpful"]');
		const lastBtn = helpfulBtns[helpfulBtns.length - 1] as HTMLButtonElement;
		await fireEvent.click(lastBtn);
		expect(lastBtn.getAttribute('aria-pressed')).toBe('true');
	});
});

describe('CookieConsentBanner & LegalTabs (3 primary tabs + granular sync)', () => {
	it('switches between Privacy, Terms, and Cookies tabs and saves granular cookie preferences', async () => {
		const { getByRole, getByText } = render(LegalTabs, {
			props: {
				appName: 'HiAi-UI',
				contactEmail: 'legal@example.com',
				syncHash: false,
				showCookieManager: true,
			},
		});

		expect(getByRole('tab', { name: /Privacy Policy/i }).getAttribute('aria-selected')).toBe('true');
		await fireEvent.click(getByRole('tab', { name: /Terms of Service/i }));
		expect(getByRole('tab', { name: /Terms of Service/i }).getAttribute('aria-selected')).toBe('true');

		await fireEvent.click(getByRole('tab', { name: /Cookie Policy/i }));
		expect(getByText('Manage cookie preferences')).toBeTruthy();

		await fireEvent.click(getByRole('button', { name: /Save preferences/i }));
		expect(readCookiePreferences(COOKIE_CONSENT_STORAGE_KEY)?.decision).toBe('custom');
	});

	it('CookieConsentBanner supports customize panel and saves granular decision', async () => {
		const onDecision = vi.fn();
		const { getByRole } = render(CookieConsentBanner, {
			props: {
				open: true,
				variant: 'card',
				onDecision,
			},
		});

		expect(document.querySelector('[data-slot="cookie-consent-banner"]')?.getAttribute('data-variant')).toBe('card');
		await fireEvent.click(getByRole('button', { name: 'Customize' }));
		await fireEvent.click(getByRole('button', { name: 'Save preferences' }));

		expect(onDecision).toHaveBeenCalledWith('custom');
		expect(readCookiePreferences(COOKIE_CONSENT_STORAGE_KEY)?.essential).toBe(true);
	});

	it('AiAssistantWindow and FeedbackWindow use .hiai-popover-surface without conflicting opaque bg-popover overrides', () => {
		const aiPop = render(AiAssistantWindow, { props: { open: true, mode: 'popover' } });
		const aiEl = document.querySelector('[data-slot="ai-assistant-window"]');
		expect(aiEl?.classList.contains('hiai-popover-surface')).toBe(true);
		expect(aiEl?.classList.contains('bg-popover')).toBe(false);
		expect(aiEl?.classList.contains('shadow-2xl')).toBe(false);
		aiPop.unmount();

		const aiModal = render(AiAssistantWindow, { props: { open: true, mode: 'modal' } });
		const aiModalEl = document.querySelector('[data-slot="ai-assistant-window"][data-mode="modal"]');
		expect(aiModalEl?.classList.contains('hiai-popover-surface')).toBe(true);
		expect(aiModalEl?.classList.contains('bg-popover')).toBe(false);
		aiModal.unmount();

		const fb = render(FeedbackWindow, { props: { open: true, mode: 'popover', variant: 'default' } });
		const fbEl = document.querySelector('[data-slot="feedback-window"]');
		expect(fbEl?.classList.contains('hiai-popover-surface')).toBe(true);
		expect(fbEl?.classList.contains('bg-popover')).toBe(false);
		fb.unmount();
	});
});
