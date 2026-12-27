import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import {
	SeoHead,
	ShareLinks,
	AnalyticsGtm,
	saveCookiePreferences,
	resetCookiePreferences,
} from '../chrome/index.js';
import { SimpleSelect } from '../components/ui/select/index.js';
import {
	Chip,
	MetaLabel,
	MetaRow,
	Timeline,
	ArticleGrid,
} from '../content/index.js';
import { Sheet } from '../mobile/index.js';
import { AuthSignInForm, AuthSignUpForm } from '../auth/index.js';
import {
	HeroSection,
	FeatureGrid,
	PricingSection,
	CtaSection,
	StatsSection,
	TestimonialsSection,
	ProblemSolutionSection,
} from '../sections/index.js';

afterEach(() => {
	cleanup();
	resetCookiePreferences();
	document.querySelectorAll('script[src*="googletagmanager.com"]').forEach((el) => el.remove());
	delete (window as unknown as { dataLayer?: unknown[] }).dataLayer;
});

function textSnippet(text: string) {
	return createRawSnippet(() => ({ render: () => `<span>${text}</span>` }));
}

describe('v1.9.0 chrome & SEO', () => {
	it('renders OpenGraph and Twitter Card meta tags from SeoHead', () => {
		render(SeoHead, {
			props: {
				title: 'HiAi-UI Demo',
				description: 'Unified design system',
				canonical: 'https://example.com/demo',
				ogImage: 'https://example.com/og.png',
				ogType: 'article',
				siteName: 'HiAi-UI',
				twitterCard: 'summary_large_image',
				twitterSite: '@hiai_example',
			},
		});
		const head = document.head;
		expect(head.querySelector('meta[property="og:type"]')?.getAttribute('content')).toBe('article');
		expect(head.querySelector('meta[property="og:site_name"]')?.getAttribute('content')).toBe('HiAi-UI');
		expect(head.querySelector('meta[property="og:image"]')?.getAttribute('content')).toBe('https://example.com/og.png');
		expect(head.querySelector('meta[name="twitter:card"]')?.getAttribute('content')).toBe('summary_large_image');
		expect(head.querySelector('meta[name="twitter:title"]')?.getAttribute('content')).toBe('HiAi-UI Demo');
		expect(head.querySelector('meta[name="twitter:image"]')?.getAttribute('content')).toBe('https://example.com/og.png');
		expect(head.querySelector('meta[name="twitter:site"]')?.getAttribute('content')).toBe('@hiai_example');
	});

	it('renders ShareLinks social anchors and copies url', async () => {
		const writeText = vi.fn().mockResolvedValue(undefined);
		Object.assign(navigator, { clipboard: { writeText } });

		const { getByLabelText } = render(ShareLinks, {
			props: { title: 'Hello', url: 'https://example.com/post' },
		});
		expect(getByLabelText('Share on X').getAttribute('href')).toContain(
			encodeURIComponent('https://example.com/post'),
		);
		expect(getByLabelText('Share on Telegram').getAttribute('href')).toContain('t.me/share/url');
		expect(getByLabelText('Share on WhatsApp').getAttribute('href')).toContain('wa.me/?text=');
		expect(getByLabelText('Share on Facebook').getAttribute('href')).toContain('facebook.com/sharer');
		expect(getByLabelText('Share on LinkedIn').getAttribute('href')).toContain('linkedin.com/sharing');

		await fireEvent.click(getByLabelText('Copy link'));
		expect(writeText).toHaveBeenCalledWith('https://example.com/post');
	});

	it('injects GTM only after analytics consent is granted', async () => {
		const key = 'hiai-test-gtm-consent';
		render(AnalyticsGtm, { props: { gtmId: 'GTM-TEST123', storageKey: key } });
		expect(document.querySelector('script[src*="googletagmanager.com"]')).toBeNull();

		saveCookiePreferences({ preferences: true, analytics: false, marketing: false, decision: 'custom' }, key);
		await Promise.resolve();
		expect(document.querySelector('script[src*="googletagmanager.com"]')).toBeNull();

		saveCookiePreferences({ preferences: true, analytics: true, marketing: false, decision: 'custom' }, key);
		await Promise.resolve();
		const script = document.querySelector('script[src*="googletagmanager.com"]') as HTMLScriptElement | null;
		expect(script).not.toBeNull();
		expect(script?.src).toContain('GTM-TEST123');
	});
});

describe('v1.9.0 SimpleSelect', () => {
	it('renders label, selected option text, error alert, and visible listbox option labels on open', async () => {
		const onValueChange = vi.fn();
		const { getByRole, getByText, findAllByRole } = render(SimpleSelect, {
			props: {
				id: 'test-ss',
				label: 'Bundle',
				value: 'pro',
				options: [
					{ value: 'free', label: 'Free Tier' },
					{ value: 'pro', label: 'Pro Tier' },
				],
				error: 'Required field',
				onValueChange,
			},
		});
		expect(getByText('Bundle')).toBeTruthy();
		const trigger = getByRole('button');
		expect(trigger.textContent).toContain('Pro Tier');
		expect(getByRole('alert').textContent).toBe('Required field');

		trigger.focus();
		await fireEvent.keyDown(trigger, { key: 'ArrowDown' });
		const options = await findAllByRole('option');
		expect(options.map((o) => o.textContent?.trim())).toEqual(['Free Tier', 'Pro Tier']);
		await fireEvent.pointerUp(options[0]);
		await fireEvent.click(options[0]);
		expect(onValueChange).toHaveBeenCalledWith('free');
	});
});

describe('v1.9.0 content primitives', () => {
	it('renders Chip as button (aria-pressed) and anchor when href is provided', async () => {
		const onclick = vi.fn();
		const { getByRole } = render(Chip, {
			props: { selected: true, onclick, children: textSnippet('Filter') },
		});
		const btn = getByRole('button', { name: 'Filter' });
		expect(btn.getAttribute('aria-pressed')).toBe('true');
		await fireEvent.click(btn);
		expect(onclick).toHaveBeenCalledTimes(1);

		cleanup();
		const linkRender = render(Chip, {
			props: { href: '/docs', children: textSnippet('Docs') },
		});
		expect(linkRender.getByRole('link', { name: 'Docs' }).getAttribute('href')).toBe('/docs');
	});

	it('renders MetaLabel and MetaRow tones', () => {
		const { getByText, container } = render(MetaLabel, { props: { children: textSnippet('Status') } });
		expect(getByText('Status')).toBeTruthy();
		expect(container.querySelector('[data-slot="meta-label"]')).not.toBeNull();

		const rowView = render(MetaRow, {
			props: {
				rows: [
					{ label: 'Contrast', value: 'AA', tone: 'success' },
					{ label: 'Errors', value: '0', tone: 'danger' },
				],
			},
		});
		expect(rowView.container.querySelector('[data-tone="success"]')?.textContent).toContain('AA');
		expect(rowView.container.querySelector('[data-tone="danger"]')?.textContent).toContain('0');
	});

	it('renders Timeline with highlighted current item', () => {
		const { container, getByText } = render(Timeline, {
			props: {
				heading: 'Roadmap',
				kicker: '2026',
				items: [
					{ id: '1', period: 'Q1', title: 'Alpha', body: 'Initial tokens' },
					{ id: '2', period: 'Q2', title: 'v1.9', body: 'Complete kit', current: true },
				],
			},
		});
		expect(getByText('Roadmap')).toBeTruthy();
		expect(container.querySelectorAll('[data-current="true"]').length).toBe(1);
	});

	it('renders ArticleGrid cards, loading skeletons, empty state, and pagination', async () => {
		const onPage = vi.fn();
		const view = render(ArticleGrid, {
			props: {
				columns: 2,
				page: 1,
				totalPages: 3,
				onPage,
				articles: [
					{ title: 'First Post', href: '/p/1', excerpt: 'Intro', badge: 'News' },
					{ title: 'Second Post', href: '/p/2', date: '2026-12-26' },
				],
			},
		});
		expect(view.getByText('First Post')).toBeTruthy();
		expect(view.getByText('News')).toBeTruthy();
		await fireEvent.click(view.getByRole('button', { name: 'Next' }));
		expect(onPage).toHaveBeenCalledWith(2);

		cleanup();
		const emptyView = render(ArticleGrid, { props: { articles: [], emptyMessage: 'Nothing here' } });
		expect(emptyView.getByText('Nothing here')).toBeTruthy();

		cleanup();
		const loadingView = render(ArticleGrid, { props: { loading: true, columns: 3 } });
		expect(loadingView.container.querySelectorAll('.animate-pulse').length).toBe(3);
	});
});

describe('v1.9.0 4-side Sheet', () => {
	it.each(['top', 'right', 'bottom', 'left'] as const)(
		'renders %s Sheet with .hiai-popover-surface and closes on Escape',
		async (side) => {
			const onClose = vi.fn();
			render(Sheet, {
				props: { open: true, side, title: `Panel ${side}`, onClose, children: textSnippet('Body') },
			});
			const dialog = document.body.querySelector('[data-slot="sheet"]');
			expect(dialog?.getAttribute('data-side')).toBe(side);
			expect(dialog?.querySelector('.hiai-popover-surface')).not.toBeNull();

			await fireEvent.keyDown(window, { key: 'Escape' });
			expect(onClose).toHaveBeenCalledTimes(1);
			cleanup();
		},
	);
});

describe('v1.9.0 Auth forms', () => {
	it('submits AuthSignInForm and displays returned errors', async () => {
		const onSignIn = vi.fn().mockResolvedValue({ error: 'Invalid credentials' });
		const { getByLabelText, getByRole, findByRole } = render(AuthSignInForm, { props: { onSignIn } });
		await fireEvent.input(getByLabelText(/Email/), { target: { value: 'a@example.com' } });
		await fireEvent.input(getByLabelText(/Password/), { target: { value: 'secret123' } });
		await fireEvent.click(getByRole('button', { name: 'Sign in' }));
		expect(onSignIn).toHaveBeenCalledWith({ email: 'a@example.com', password: 'secret123' });
		expect((await findByRole('alert')).textContent).toContain('Invalid credentials');
	});

	it('submits AuthSignUpForm with optional name', async () => {
		const onSignUp = vi.fn().mockResolvedValue(undefined);
		const { getByLabelText, getByRole } = render(AuthSignUpForm, { props: { onSignUp } });
		await fireEvent.input(getByLabelText(/Name/), { target: { value: 'Alex' } });
		await fireEvent.input(getByLabelText(/Email/), { target: { value: 'alex@example.com' } });
		await fireEvent.input(getByLabelText(/Password/), { target: { value: 'strongpass' } });
		await fireEvent.click(getByRole('button', { name: 'Sign up' }));
		expect(onSignUp).toHaveBeenCalledWith({
			name: 'Alex',
			email: 'alex@example.com',
			password: 'strongpass',
		});
	});
});

describe('v1.9.0 landing sections', () => {
	it('renders all 7 section components cleanly', () => {
		const r1 = render(HeroSection, {
			props: { title: 'Hero Title', primaryCta: { label: 'Start', href: '#start' } },
		});
		expect(r1.getByText('Hero Title')).toBeTruthy();

		const r2 = render(FeatureGrid, {
			props: { items: [{ title: 'Fast', description: 'Zero bloat' }] },
		});
		expect(r2.getByText('Fast')).toBeTruthy();

		const r3 = render(PricingSection, {
			props: { plans: [{ id: 'p1', name: 'Free', price: '$0', features: ['MIT'], ctaLabel: 'Go' }] },
		});
		expect(r3.getByText('$0')).toBeTruthy();

		const r4 = render(CtaSection, { props: { title: 'Join Today', primaryCta: { label: 'Join' } } });
		expect(r4.getByText('Join Today')).toBeTruthy();

		const r5 = render(StatsSection, { props: { items: [{ value: '11', label: 'Styles' }] } });
		expect(r5.getByText('11')).toBeTruthy();

		const r6 = render(TestimonialsSection, {
			props: { items: [{ quote: 'Clean tokens', author: 'Sam', role: 'Lead' }] },
		});
		expect(r6.getByText(/Clean tokens/)).toBeTruthy();

		const r7 = render(ProblemSolutionSection, {
			props: { problems: ['Drift'], solutions: ['Tokens'] },
		});
		expect(r7.getByText('Drift')).toBeTruthy();
		expect(r7.getByText('Tokens')).toBeTruthy();
	});
});
