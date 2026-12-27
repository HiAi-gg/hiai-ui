import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import { page } from './fixtures/app-state.js';
import { findActiveNavHref, normalizeNavPath } from '../lib/nav-active.js';
import AdminSidebar from '../components/AdminSidebar.svelte';
import AdminHeader from '../components/AdminHeader.svelte';
import ThemeToggle from '../components/ThemeToggle.svelte';
import StatusBadge from '../components/StatusBadge.svelte';
import Pagination from '../components/Pagination.svelte';
import Sonner from '../components/ui/sonner/sonner.svelte';
import type { NavGroup } from '../lib/types.js';

afterEach(() => {
	cleanup();
	document.documentElement.classList.remove('dark');
	document.documentElement.removeAttribute('data-mode');
	document.documentElement.style.cssText = '';
	localStorage.clear();
});

describe('v1.10.0 AdminSidebar & active nav fixes (#5)', () => {
	const groups: NavGroup[] = [
		{
			label: 'Main',
			items: [
				{ label: 'Overview', href: '/' },
				{ label: 'CRM', href: '/crm' },
				{ label: 'CRM Leads', href: '/crm/leads' },
				{ label: 'CRM Forms', href: '/crm-forms' },
				{ label: 'Disabled', href: '/crm/leads/secret', disabled: true },
			],
		},
	];

	it('normalizes trailing slashes, queries, and hashes', () => {
		expect(normalizeNavPath('/')).toBe('/');
		expect(normalizeNavPath('/crm/')).toBe('/crm');
		expect(normalizeNavPath('/crm/?tab=1#top')).toBe('/crm');
	});

	it('matches longest segment boundary without activating / everywhere or /crm on /crm-forms', () => {
		expect(findActiveNavHref('/', groups)).toBe('/');
		expect(findActiveNavHref('/other', groups)).toBeNull();
		expect(findActiveNavHref('/crm', groups)).toBe('/crm');
		expect(findActiveNavHref('/crm/42', groups)).toBe('/crm');
		expect(findActiveNavHref('/crm-forms', groups)).toBe('/crm-forms');
		expect(findActiveNavHref('/crm/leads', groups)).toBe('/crm/leads');
		expect(findActiveNavHref('/crm/leads/99', groups)).toBe('/crm/leads');
		expect(findActiveNavHref('/crm/leads/secret', groups)).toBe('/crm/leads');
	});

	it('drops import * from lucide-svelte and hardcoded Powered by HiAi-Admin', () => {
		const src = readFileSync(resolve(process.cwd(), 'src/components/AdminSidebar.svelte'), 'utf8');
		expect(src).not.toMatch(/import\s+\*\s+as\s+\w+\s+from\s+['"]lucide-svelte['"]/);
		expect(src).not.toContain('Powered by HiAi-Admin');
	});

	it('renders AdminSidebar with longest-segment aria-current and no default HiAi-Admin branding', () => {
		page.url = new URL('https://example.com/crm-forms');
		const { getByRole, container } = render(AdminSidebar, {
			props: { appName: 'Studio', groups },
		});
		expect(getByRole('link', { name: 'CRM Forms' }).getAttribute('aria-current')).toBe('page');
		expect(getByRole('link', { name: 'CRM' }).getAttribute('aria-current')).toBeNull();
		expect(getByRole('link', { name: 'Overview' }).getAttribute('aria-current')).toBeNull();
		expect(container.textContent).not.toContain('Powered by HiAi-Admin');
		expect(container.querySelector('[data-testid="sidebar-footer"]')).toBeNull();
	});
});

describe('v1.10.0 AdminHeader fixes (#5)', () => {
	it('renders sidebar toggle button when onToggleSidebar is provided and uses accessible breadcrumb separator', async () => {
		const onToggleSidebar = vi.fn();
		const { container, getByRole } = render(AdminHeader, {
			props: {
				onToggleSidebar,
				breadcrumbs: [
					{ label: 'Home', href: '/', current: false },
					{ label: 'Settings', href: '/settings', current: true },
				],
			},
		});
		const toggleBtn = getByRole('button', { name: 'Toggle navigation' });
		expect(toggleBtn.getAttribute('data-slot')).toBe('sidebar-toggle');
		await fireEvent.click(toggleBtn);
		expect(onToggleSidebar).toHaveBeenCalledTimes(1);

		const sep = Array.from(container.querySelectorAll('nav[aria-label="Breadcrumb"] li')).find(
			(li) => li.textContent?.trim() === '/',
		);
		expect(sep?.className).toContain('text-muted-foreground');
		expect(sep?.className).not.toContain('text-muted-foreground/50');
	});
});

describe('v1.10.0 ThemeToggle, Sonner & destructive contrast fixes (#5)', () => {
	it('toggles dark class and data-mode without stamping inline palette CSS vars', async () => {
		Object.defineProperty(window, 'matchMedia', {
			writable: true,
			value: vi.fn().mockReturnValue({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }),
		});

		const { getByRole } = render(ThemeToggle, { props: { storageKey: 'test-v110-theme' } });
		const btn = getByRole('button', { name: 'Toggle theme' });
		await fireEvent.click(btn);
		await new Promise((r) => setTimeout(r, 10));

		expect(document.documentElement.classList.contains('dark')).toBe(true);
		expect(document.documentElement.getAttribute('data-mode')).toBe('dark');
		expect(document.documentElement.style.getPropertyValue('--primary')).toBe('');
		expect(document.documentElement.style.getPropertyValue('--background')).toBe('');
	});

	it('updates dark --destructive tokens to accessible lightness in tokens.css', () => {
		const css = readFileSync(resolve(process.cwd(), 'src/styles/tokens.css'), 'utf8');
		expect(css).toContain('--destructive: oklch(0.7 0.17 25);');
		expect(css).toContain('--destructive-foreground: oklch(0.18 0.03 25);');
	});

	it('does not hardcode theme="system" in Sonner', () => {
		const src = readFileSync(resolve(process.cwd(), 'src/components/ui/sonner/sonner.svelte'), 'utf8');
		expect(src).not.toContain('theme="system"');
		render(Sonner, { props: { position: 'bottom-right' } });
	});
});

describe('v1.10.0 StatusBadge label & Pagination (#5)', () => {
	it('renders custom label when passed and falls back to status key otherwise', () => {
		const view1 = render(StatusBadge, { props: { status: 'past_due', label: 'Atrasado' } });
		expect(view1.getByText('Atrasado')).toBeTruthy();
		expect(view1.container.querySelector('[data-status="past_due"]')).not.toBeNull();
		cleanup();

		const view2 = render(StatusBadge, { props: { status: 'published' } });
		expect(view2.getByText('published')).toBeTruthy();
	});

	it('renders Pagination window with ellipsis, disabled bounds, and onPageChange callback', async () => {
		const onPageChange = vi.fn();
		const { getByRole, container } = render(Pagination, {
			props: { page: 1, totalItems: 200, pageSize: 20, showSummary: true, onPageChange },
		});
		expect(getByRole('button', { name: 'Previous' }).hasAttribute('disabled')).toBe(true);
		expect(container.querySelector('[aria-current="page"]')?.textContent?.trim()).toBe('1');
		expect(container.textContent).toContain('Page 1 of 10');

		await fireEvent.click(getByRole('button', { name: 'Next' }));
		expect(onPageChange).toHaveBeenCalledWith(2);

		await fireEvent.click(getByRole('button', { name: 'Page 10' }));
		expect(onPageChange).toHaveBeenCalledWith(10);
	});

	it('renders SSR links when buildHref is supplied', () => {
		const { getByRole } = render(Pagination, {
			props: { page: 3, totalPages: 5, buildHref: (p) => `/posts?page=${p}` },
		});
		expect(getByRole('link', { name: 'Previous' }).getAttribute('href')).toBe('/posts?page=2');
		expect(getByRole('link', { name: 'Page 3' }).getAttribute('aria-current')).toBe('page');
		expect(getByRole('link', { name: 'Next' }).getAttribute('href')).toBe('/posts?page=4');
	});
});
