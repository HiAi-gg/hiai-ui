<script lang="ts">
	import { base } from '$app/paths';
	import { ArrowLeft, Cookie } from 'lucide-svelte';
	import { toast } from 'svelte-sonner';
	import { ThemeModeToggle, ThemeCustomizer } from '../../theme/index.js';
	import { HiAiUiLogo } from '../../icons/index.js';
	import { LegalTabs, PrivacyDataPanel, CookieConsentBanner, SeoHead, resetCookiePreferences } from '../../chrome/index.js';
	import { Button } from '../../components/ui/button/index.js';

	let bannerOpen = $state(false);
</script>

<SeoHead
	title="HiAi-UI Legal Center — Privacy, Terms & Cookies"
	description="Shared 3-tab legal page template for @hiai-gg/hiai-ui with hash routing (#privacy, #terms, #cookies) and live cookie consent sync."
	canonical="https://hiai.gg/ui/legal"
/>

<div class="min-h-screen bg-background text-foreground">
	<header
		class="sticky top-0 border-b border-[var(--surface-border)] bg-[var(--surface-bg)] backdrop-blur-md"
		style="z-index: var(--z-header, 40);"
	>
		<div class="mx-auto flex h-14 max-w-5xl items-center justify-between gap-2 px-3 sm:px-4">
			<div class="flex min-w-0 items-center gap-2">
				<a
					href="{base}/"
					aria-label="Back to HiAi-UI"
					class="inline-flex h-8 shrink-0 items-center gap-1 rounded-full border border-border bg-card px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary hover:text-foreground sm:px-3"
				>
					<ArrowLeft class="h-3.5 w-3.5" aria-hidden="true" />
					<span class="hidden sm:inline">HiAi-UI</span>
				</a>
				<a href="{base}/" class="flex min-w-0 items-center gap-2 rounded-md transition-opacity hover:opacity-80">
					<HiAiUiLogo size={24} />
					<span class="truncate text-sm font-bold tracking-tight text-foreground">Legal Center</span>
				</a>
			</div>

			<div class="flex shrink-0 items-center gap-1.5 sm:gap-2">
				<Button size="sm" variant="outline" onclick={() => (bannerOpen = true)} aria-label="Open cookie banner">
					<Cookie class="h-3.5 w-3.5 sm:mr-1.5" aria-hidden="true" />
					<span class="hidden sm:inline">Cookie banner</span>
				</Button>
				<ThemeCustomizer includeExtendedPalettes={true} />
				<ThemeModeToggle allowSystem={true} />
			</div>
		</div>
	</header>

	<main class="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:py-12">
		<div class="space-y-2 text-center">
			<h1 class="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
				Privacy, Terms & Cookies
			</h1>
			<p class="mx-auto max-w-xl text-sm text-muted-foreground">
				Shared 3-tab legal page template with URL hash routing (<code>#privacy</code>, <code>#terms</code>, <code>#cookies</code>) and live cookie preference management synced with the consent banner.
			</p>
		</div>

		<LegalTabs
			appName="HiAi-UI"
			contactEmail="legal@example.com"
			effectiveDate="2026-12-26"
			syncHash={true}
			showCookieManager={true}
			onCookieSaved={(d) => toast.success(`Cookie preferences saved (${d})`)}
			onCookieReset={() => {
				resetCookiePreferences();
				toast.info('Cookie consent reset');
			}}
		/>

		<section id="data" class="space-y-3 pt-4">
			<div class="space-y-1">
				<h2 class="text-2xl font-bold tracking-tight text-foreground">Privacy &amp; Data Controls</h2>
				<p class="text-xs text-muted-foreground">
					Reusable export &amp; Danger Zone deletion form modeled after DocsMint’s account deletion pattern.
				</p>
			</div>
			<PrivacyDataPanel
				appName="HiAi-UI"
				expectedEmail="demo@example.com"
				summaryItems={[
					{ label: 'Workspaces', value: 2 },
					{ label: 'Saved Items', value: 14 },
					{ label: 'API Tokens', value: 1 },
					{ label: 'Chat Sessions', value: 3 },
					{ label: 'Audit Logs', value: 42 },
				]}
				onExport={async () => { toast.success('Demo export request queued'); }}
				onDelete={async () => { toast.success('Demo deletion confirmation verified (no real data deleted)'); }}
			/>
		</section>
	</main>
</div>

<CookieConsentBanner
	bind:open={bannerOpen}
	variant="floating"
	policyHref="{base}/legal#cookies"
	onDecision={(d) => toast.success(`Cookie consent: ${d}`)}
/>
