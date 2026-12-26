<!--
  @hiai-gg/hiai-ui/chrome — CookieConsentBanner
  Granular cookie consent banner with 3 layout variants (`floating`, `bar`, `card`),
  expandable category toggles synced via cookie-consent.ts, and zero hardcoded domains.
-->
<script lang="ts">
	import { onDestroy } from 'svelte';
	import { Cookie, ShieldCheck, SlidersHorizontal, X } from 'lucide-svelte';
	import { Switch } from '../components/ui/switch/index.js';
	import { portal } from '../lib/portal.js';
	import { cn } from '../lib/utils.js';
	import {
		COOKIE_CONSENT_STORAGE_KEY,
		DEFAULT_COOKIE_PREFS,
		readCookiePreferences,
		saveCookiePreferences,
		subscribeCookiePreferences,
		type CookiePreferences,
	} from './cookie-consent.js';

	interface Props {
		storageKey?: string;
		open?: boolean;
		variant?: 'bar' | 'card' | 'floating';
		position?: 'bottom-left' | 'bottom-right';
		title?: string;
		description?: string;
		acceptLabel?: string;
		rejectLabel?: string;
		customizeLabel?: string;
		saveLabel?: string;
		policyHref?: string;
		policyLabel?: string;
		onDecision?: (choice: 'accepted' | 'rejected' | 'custom') => void;
		onSavePreferences?: (prefs: CookiePreferences) => void;
		class?: string;
	}

	let {
		storageKey = COOKIE_CONSENT_STORAGE_KEY,
		open = $bindable<boolean | undefined>(undefined),
		variant = 'floating',
		position = 'bottom-left',
		title = 'Cookie preferences',
		description = 'We use essential cookies to keep this site working and optional cookies for preferences, analytics, and campaigns.',
		acceptLabel = 'Accept all',
		rejectLabel = 'Essential only',
		customizeLabel = 'Customize',
		saveLabel = 'Save preferences',
		policyHref,
		policyLabel = 'Cookie policy',
		onDecision,
		onSavePreferences,
		class: className = '',
	}: Props = $props();

	let autoVisible = $state(false);
	let customizing = $state(false);
	let preferences = $state(DEFAULT_COOKIE_PREFS.preferences);
	let analytics = $state(DEFAULT_COOKIE_PREFS.analytics);
	let marketing = $state(DEFAULT_COOKIE_PREFS.marketing);

	let visible = $derived(open !== undefined ? open : autoVisible);
	let activeCategoryCount = $derived(1 + (preferences ? 1 : 0) + (analytics ? 1 : 0) + (marketing ? 1 : 0));
	let bannerEl = $state<HTMLDivElement | null>(null);

	$effect(() => {
		if (!visible || typeof window === 'undefined') return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				e.preventDefault();
				closeBanner();
			}
		};
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	});

	$effect(() => {
		if (typeof document === 'undefined') return;
		const root = document.documentElement;
		if (!visible || !bannerEl) {
			root.style.setProperty('--cookie-banner-offset', '0px');
			return;
		}
		const update = () => {
			if (!bannerEl) {
				root.style.setProperty('--cookie-banner-offset', '0px');
				return;
			}
			const rect = bannerEl.getBoundingClientRect();
			const isDesktop = window.innerWidth >= 1024;
			// Floating centered pill clears corner FABs horizontally on desktop; bar & card push FABs up
			const needsOffset = variant !== 'floating' || !isDesktop;
			root.style.setProperty(
				'--cookie-banner-offset',
				needsOffset ? `${Math.ceil(rect.height + 10)}px` : '0px',
			);
		};
		update();
		const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
		ro?.observe(bannerEl);
		window.addEventListener('resize', update, { passive: true });
		return () => {
			ro?.disconnect();
			window.removeEventListener('resize', update);
			root.style.setProperty('--cookie-banner-offset', '0px');
		};
	});

	$effect(() => {
		if (typeof window === 'undefined') return;
		const existing = readCookiePreferences(storageKey);
		if (existing) {
			preferences = existing.preferences;
			analytics = existing.analytics;
			marketing = existing.marketing;
			autoVisible = false;
		} else {
			autoVisible = true;
		}
	});

	const unsub = subscribeCookiePreferences((prefs, key) => {
		if (key !== storageKey) return;
		if (!prefs) {
			preferences = DEFAULT_COOKIE_PREFS.preferences;
			analytics = DEFAULT_COOKIE_PREFS.analytics;
			marketing = DEFAULT_COOKIE_PREFS.marketing;
			if (open === undefined) autoVisible = true;
		} else {
			preferences = prefs.preferences;
			analytics = prefs.analytics;
			marketing = prefs.marketing;
			autoVisible = false;
		}
	});
	onDestroy(unsub);

	function closeBanner() {
		customizing = false;
		if (open !== undefined) {
			open = false;
		} else {
			autoVisible = false;
		}
	}

	function commit(next: Omit<CookiePreferences, 'essential' | 'updatedAt'>) {
		const saved = saveCookiePreferences(next, storageKey);
		closeBanner();
		onDecision?.(saved.decision);
		onSavePreferences?.(saved);
	}

	function acceptAll() {
		preferences = true;
		analytics = true;
		marketing = true;
		commit({ preferences: true, analytics: true, marketing: true, decision: 'accepted' });
	}

	function essentialOnly() {
		preferences = false;
		analytics = false;
		marketing = false;
		commit({ preferences: false, analytics: false, marketing: false, decision: 'rejected' });
	}

	function saveCustom() {
		commit({ preferences, analytics, marketing, decision: 'custom' });
	}

	const wrapperClass = $derived(
		variant === 'bar'
			? 'fixed inset-x-0 px-3 sm:px-4'
			: variant === 'card'
				? cn(
						'fixed w-[min(420px,calc(100vw-1.5rem))]',
						position === 'bottom-right' ? 'right-3 sm:right-4' : 'left-3 sm:left-4',
					)
				: 'fixed inset-x-3 mx-auto max-w-3xl',
	);
</script>

{#if visible}
	<div
		bind:this={bannerEl}
		use:portal
		role="dialog"
		aria-label={title}
		data-slot="cookie-consent-banner"
		data-variant={variant}
		class={cn('pointer-events-none', wrapperClass, className)}
		style="z-index: var(--z-popover, 80); bottom: calc(0.75rem + var(--bottom-nav-offset, 0px) + var(--compare-tray-offset, 0px) + env(safe-area-inset-bottom));"
	>
		<div
			class={cn(
				'hiai-popover-surface pointer-events-auto relative p-4 text-popover-foreground shadow-2xl',
				variant === 'bar' && 'mx-auto max-w-6xl rounded-[var(--radius-panel)]',
				variant === 'card' && 'rounded-[var(--radius-panel)]',
				variant === 'floating' && 'rounded-[var(--radius-panel)]',
			)}
		>
			<button
				type="button"
				onclick={closeBanner}
				aria-label="Close cookie preferences"
				data-slot="cookie-banner-close"
				class="absolute right-2.5 top-2.5 inline-flex h-7 w-7 items-center justify-center rounded-full border border-transparent text-muted-foreground transition-colors hover:border-border hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
			>
				<X class="h-4 w-4" aria-hidden="true" />
			</button>

			<div class="flex flex-col gap-3 pr-8 {variant === 'card' ? '' : 'md:flex-row md:items-center md:justify-between'}">
				<div class="flex items-start gap-3">
					<div class="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-border bg-accent text-primary">
						<Cookie class="h-5 w-5" aria-hidden="true" />
					</div>
					<div class="space-y-1">
						<div class="flex flex-wrap items-center gap-2">
							<h2 class="text-sm font-bold text-foreground">{title}</h2>
							<span class="inline-flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold text-accent-foreground tabular-nums">
								<ShieldCheck class="h-3 w-3" aria-hidden="true" />
								{activeCategoryCount}/4 active
							</span>
						</div>
						<p class="text-xs leading-relaxed text-muted-foreground">
							{description}
							{#if policyHref}
								<a href={policyHref} class="ml-1 font-medium text-primary underline hover:opacity-85">{policyLabel}</a>
							{/if}
						</p>
					</div>
				</div>

				<div class="flex flex-wrap items-center gap-2 {variant === 'card' ? 'pt-1' : 'shrink-0'}">
					<button
						type="button"
						aria-expanded={customizing}
						onclick={() => (customizing = !customizing)}
						class="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
					>
						<SlidersHorizontal class="h-3.5 w-3.5" aria-hidden="true" />
						<span>{customizeLabel}</span>
					</button>
					<button
						type="button"
						onclick={essentialOnly}
						class="rounded-[var(--radius-control)] border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
					>{rejectLabel}</button>
					<button
						type="button"
						onclick={acceptAll}
						class="rounded-[var(--radius-control)] bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
					>{acceptLabel}</button>
				</div>
			</div>

			{#if customizing}
				<div class="mt-4 grid gap-2.5 border-t border-border pt-4 {variant === 'card' ? 'grid-cols-1' : 'sm:grid-cols-2'}">
					<div class="flex items-center justify-between gap-3 rounded-[var(--radius-control)] border border-border bg-muted/40 px-3 py-2.5">
						<div class="space-y-0.5">
							<div class="flex items-center gap-2 text-xs font-semibold text-foreground">
								<span>Essential</span>
								<span class="rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-medium text-accent-foreground">Always on</span>
							</div>
							<p class="text-[11px] text-muted-foreground">Security, session state, and consent memory.</p>
						</div>
						<Switch checked={true} disabled={true} ariaLabel="Essential cookies always on" />
					</div>

					<div class="flex items-center justify-between gap-3 rounded-[var(--radius-control)] border border-border bg-card px-3 py-2.5">
						<div class="space-y-0.5">
							<div class="text-xs font-semibold text-foreground">Preferences</div>
							<p class="text-[11px] text-muted-foreground">Theme mode, style, palette, and language.</p>
						</div>
						<Switch bind:checked={preferences} ariaLabel="Preference cookies" />
					</div>

					<div class="flex items-center justify-between gap-3 rounded-[var(--radius-control)] border border-border bg-card px-3 py-2.5">
						<div class="space-y-0.5">
							<div class="text-xs font-semibold text-foreground">Analytics</div>
							<p class="text-[11px] text-muted-foreground">Anonymous aggregated usage & speed metrics.</p>
						</div>
						<Switch bind:checked={analytics} ariaLabel="Analytics cookies" />
					</div>

					<div class="flex items-center justify-between gap-3 rounded-[var(--radius-control)] border border-border bg-card px-3 py-2.5">
						<div class="space-y-0.5">
							<div class="text-xs font-semibold text-foreground">Marketing</div>
							<p class="text-[11px] text-muted-foreground">Attribution for campaigns and referrals.</p>
						</div>
						<Switch bind:checked={marketing} ariaLabel="Marketing cookies" />
					</div>

					<div class="flex justify-end gap-2 pt-1 {variant === 'card' ? '' : 'sm:col-span-2'}">
						<button
							type="button"
							onclick={() => (customizing = false)}
							class="rounded-[var(--radius-control)] border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted"
						>Cancel</button>
						<button
							type="button"
							onclick={saveCustom}
							class="rounded-[var(--radius-control)] bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground hover:opacity-90"
						>{saveLabel}</button>
					</div>
				</div>
			{/if}
		</div>
	</div>
{/if}
