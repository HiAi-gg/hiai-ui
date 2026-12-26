<!-- LegalTabs.svelte — Shared 3-tab Privacy / Terms / Cookies page. -->
<!-- Features pill tabs with icons, optional URL hash sync (#privacy / #terms / #cookies), -->
<!-- live granular Cookie Preferences Manager inside the Cookies tab, and zero $app/* coupling -->
<!-- so it works identically in SvelteKit routes, embedded previews, and Vitest. -->

<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { Shield, FileText, Cookie, RotateCcw, Check } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';
	import type { LegalContentModel, LegalPageType } from '../lib/legal-types.js';
	import { Switch } from '../components/ui/switch/index.js';
	import {
		COOKIE_CONSENT_STORAGE_KEY,
		DEFAULT_COOKIE_PREFS,
		readCookiePreferences,
		resetCookiePreferences,
		saveCookiePreferences,
		subscribeCookiePreferences,
		type CookieDecision,
	} from '../chrome/cookie-consent.js';
	import LegalPage from './LegalPage.svelte';

	interface Props {
		appName: string;
		contactEmail: string;
		effectiveDate?: string;
		legalContent?: LegalContentModel | null;
		defaultTab?: LegalPageType;
		/** Optional localStorage key for persisting the active tab. */
		storageKey?: string;
		/** Storage key shared with CookieConsentBanner */
		cookieStorageKey?: string;
		/** Sync active tab to URL hash (#privacy / #terms / #cookies). Set false for inline demos. */
		syncHash?: boolean;
		/** Show interactive cookie preference switches inside the Cookies tab. */
		showCookieManager?: boolean;
		/** Optional localized tab labels */
		labels?: Partial<Record<LegalPageType, string>>;
		onCookieSaved?: (decision: CookieDecision) => void;
		onCookieReset?: () => void;
		class?: string;
	}

	const {
		appName,
		contactEmail,
		effectiveDate,
		legalContent,
		defaultTab = 'privacy',
		storageKey,
		cookieStorageKey = COOKIE_CONSENT_STORAGE_KEY,
		syncHash = true,
		showCookieManager = true,
		labels,
		onCookieSaved,
		onCookieReset,
		class: className,
	}: Props = $props();

	const TAB_IDS: readonly LegalPageType[] = ['privacy', 'terms', 'cookies'] as const;

	const FALLBACK_LABELS: Record<LegalPageType, string> = {
		privacy: 'Privacy Policy',
		terms: 'Terms of Service',
		cookies: 'Cookie Policy',
	};

	const TAB_ICONS: Record<LegalPageType, any> = {
		privacy: Shield,
		terms: FileText,
		cookies: Cookie,
	};

	function isLegalPageType(value: unknown): value is LegalPageType {
		return typeof value === 'string' && (TAB_IDS as readonly string[]).includes(value);
	}

	function tabLabel(id: LegalPageType): string {
		if (labels?.[id]) return labels[id]!;
		const anchor = legalContent?.anchors?.find((a) => a.id === id);
		return anchor?.label?.trim() || FALLBACK_LABELS[id];
	}

	const tabs = $derived(TAB_IDS.map((id) => ({ id, label: tabLabel(id), Icon: TAB_ICONS[id] })));

	// svelte-ignore state_referenced_locally
	let activeTab: LegalPageType = $state(defaultTab);

	// Granular cookie preferences state synced with CookieConsentBanner
	let prefEnabled = $state(DEFAULT_COOKIE_PREFS.preferences);
	let analyticsEnabled = $state(DEFAULT_COOKIE_PREFS.analytics);
	let marketingEnabled = $state(DEFAULT_COOKIE_PREFS.marketing);
	let storedDecision = $state<CookieDecision | null>(null);
	let justSaved = $state(false);

	function syncFromStore() {
		const existing = readCookiePreferences(cookieStorageKey);
		if (existing) {
			prefEnabled = existing.preferences;
			analyticsEnabled = existing.analytics;
			marketingEnabled = existing.marketing;
			storedDecision = existing.decision;
		} else {
			prefEnabled = DEFAULT_COOKIE_PREFS.preferences;
			analyticsEnabled = DEFAULT_COOKIE_PREFS.analytics;
			marketingEnabled = DEFAULT_COOKIE_PREFS.marketing;
			storedDecision = null;
		}
	}

	const unsub = subscribeCookiePreferences((_prefs, key) => {
		if (key === cookieStorageKey) syncFromStore();
	});
	onDestroy(unsub);

	function setTab(id: LegalPageType): void {
		if (activeTab === id) return;
		activeTab = id;
		if (syncHash && typeof window !== 'undefined') {
			try {
				const url = new URL(window.location.href);
				url.hash = id;
				window.history.replaceState(window.history.state, '', url.toString());
			} catch {
				window.location.hash = id;
			}
		}
		if (storageKey && typeof window !== 'undefined') {
			try {
				window.localStorage.setItem(storageKey, id);
			} catch {
				// ignore
			}
		}
	}

	function handleSaveCookies() {
		const decision: CookieDecision =
			prefEnabled && analyticsEnabled && marketingEnabled
				? 'accepted'
				: !prefEnabled && !analyticsEnabled && !marketingEnabled
					? 'rejected'
					: 'custom';
		saveCookiePreferences(
			{
				preferences: prefEnabled,
				analytics: analyticsEnabled,
				marketing: marketingEnabled,
				decision,
			},
			cookieStorageKey,
		);
		storedDecision = decision;
		justSaved = true;
		setTimeout(() => (justSaved = false), 1600);
		onCookieSaved?.(decision);
	}

	function handleResetCookies() {
		resetCookiePreferences(cookieStorageKey);
		syncFromStore();
		onCookieReset?.();
	}

	onMount(() => {
		if (typeof window === 'undefined') return;
		syncFromStore();

		if (syncHash) {
			const hash = window.location.hash?.replace(/^#/, '');
			if (isLegalPageType(hash)) {
				activeTab = hash;
				return;
			}
		}
		if (storageKey) {
			try {
				const stored = window.localStorage.getItem(storageKey);
				if (isLegalPageType(stored)) activeTab = stored;
			} catch {
				// ignore
			}
		}
	});
</script>

<div class={cn('legal-tabs w-full', className)} data-slot="legal-tabs">
	<!-- 3-tab segmented control -->
	<div class="mb-5 flex justify-center">
		<div
			class="inline-flex max-w-full flex-wrap items-center justify-center gap-1 rounded-[var(--radius-panel)] border border-border bg-muted/70 p-1 sm:rounded-full"
			role="tablist"
			aria-label="Legal documents"
		>
			{#each tabs as tab (tab.id)}
				{@const isActive = activeTab === tab.id}
				{@const TabIcon = tab.Icon}
				<button
					type="button"
					role="tab"
					id={`legal-tab-${tab.id}`}
					aria-selected={isActive}
					aria-controls={`legal-panel-${tab.id}`}
					onclick={() => setTab(tab.id)}
					class={cn(
						'inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs font-medium transition-colors sm:rounded-full sm:px-4 sm:text-sm',
						'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
						isActive
							? 'bg-primary text-primary-foreground shadow-sm'
							: 'text-muted-foreground hover:text-foreground',
					)}
				>
					<TabIcon class="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
					<span class="whitespace-nowrap">{tab.label}</span>
				</button>
			{/each}
		</div>
	</div>

	<!-- Tab panel -->
	<div
		class="hiai-surface rounded-[var(--radius-panel)] p-5 sm:p-8"
		role="tabpanel"
		id={`legal-panel-${activeTab}`}
		aria-labelledby={`legal-tab-${activeTab}`}
	>
		{#if activeTab === 'cookies' && showCookieManager}
			<div
				class="mx-auto mb-8 max-w-3xl space-y-4 rounded-[var(--radius-card)] border border-border bg-muted/40 p-5"
				data-slot="cookie-manager"
			>
				<div class="flex flex-wrap items-center justify-between gap-2">
					<div>
						<h2 class="text-base font-semibold text-foreground">Manage cookie preferences</h2>
						<p class="text-xs text-muted-foreground">
							Changes sync immediately with the consent banner.
						</p>
					</div>
					<span class="rounded-full border border-border bg-card px-2.5 py-0.5 text-[11px] font-medium capitalize text-muted-foreground">
						Status: {storedDecision ?? 'not set'}
					</span>
				</div>

				<div class="grid gap-2.5 sm:grid-cols-2">
					<div class="flex items-center justify-between gap-3 rounded-[var(--radius-control)] border border-border bg-card px-3 py-2.5">
						<div>
							<div class="text-xs font-semibold text-foreground">Essential</div>
							<div class="text-[11px] text-muted-foreground">Required for core site functions.</div>
						</div>
						<Switch checked={true} disabled={true} ariaLabel="Essential cookies" />
					</div>
					<div class="flex items-center justify-between gap-3 rounded-[var(--radius-control)] border border-border bg-card px-3 py-2.5">
						<div>
							<div class="text-xs font-semibold text-foreground">Preferences</div>
							<div class="text-[11px] text-muted-foreground">Theme, style, palette & language.</div>
						</div>
						<Switch bind:checked={prefEnabled} ariaLabel="Preference cookies" />
					</div>
					<div class="flex items-center justify-between gap-3 rounded-[var(--radius-control)] border border-border bg-card px-3 py-2.5">
						<div>
							<div class="text-xs font-semibold text-foreground">Analytics</div>
							<div class="text-[11px] text-muted-foreground">Anonymous aggregated telemetry.</div>
						</div>
						<Switch bind:checked={analyticsEnabled} ariaLabel="Analytics cookies" />
					</div>
					<div class="flex items-center justify-between gap-3 rounded-[var(--radius-control)] border border-border bg-card px-3 py-2.5">
						<div>
							<div class="text-xs font-semibold text-foreground">Marketing</div>
							<div class="text-[11px] text-muted-foreground">Referral and campaign attribution.</div>
						</div>
						<Switch bind:checked={marketingEnabled} ariaLabel="Marketing cookies" />
					</div>
				</div>

				<div class="flex flex-wrap items-center justify-end gap-2 pt-1">
					<button
						type="button"
						onclick={handleResetCookies}
						class="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted"
					>
						<RotateCcw class="h-3.5 w-3.5" aria-hidden="true" />
						<span>Reset consent</span>
					</button>
					<button
						type="button"
						onclick={handleSaveCookies}
						class="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground hover:opacity-90"
					>
						{#if justSaved}
							<Check class="h-3.5 w-3.5" aria-hidden="true" />
							<span>Saved!</span>
						{:else}
							<span>Save preferences</span>
						{/if}
					</button>
				</div>
			</div>
		{/if}

		{#key activeTab}
			<LegalPage
				{appName}
				{contactEmail}
				pageType={activeTab}
				{effectiveDate}
				{legalContent}
				class="py-2"
			/>
		{/key}
	</div>
</div>
