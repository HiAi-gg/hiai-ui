<script lang="ts">
	import { Home, Layers, Sparkles, ShoppingBag, Newspaper, Settings, Compass, Code2 } from 'lucide-svelte';
	import { ThemeModeToggle, ThemeCustomizer, getThemeContext } from '../theme/index.js';
	import { MobileBottomDock, BottomSheet, MobileDrawer, type MobileDockItem } from '../mobile/index.js';
	import { FloatingDock, FloatingContacts, ScrollToTop, CompareTray, type CompareItem } from '../floating/index.js';
	import { Emoji, BUILTIN_EMOJI_PACKS } from '../emoji/index.js';
	import { Flag } from '../flags/index.js';
	import { ProductCard, CompareButton, BookmarkButton } from '../commerce/index.js';
	import { TickerStrip, LeadStory, ProvenanceNote } from '../content/index.js';
	import { ReadingProgress } from '../chrome/index.js';
	import { Reveal } from '../motion/index.js';
	import { GlowBlobs } from '../fx/index.js';
	import Alert from '../components/ui/alert/Alert.svelte';
	import ProgressBar from '../components/ui/feedback/ProgressBar.svelte';
	import Disclosure from '../components/ui/disclosure/Disclosure.svelte';
	import Field from '../components/ui/field/Field.svelte';
	import Breadcrumbs from '../components/ui/navigation/Breadcrumbs.svelte';

	const theme = getThemeContext();

	let activeSection = $state('overview');
	let drawerOpen = $state(false);
	let sheetOpen = $state(false);
	let locale = $state<'en' | 'pt' | 'ru'>('en');
	let saved = $state(false);
	let compareItems = $state<CompareItem[]>([]);
	let activeEmojiPack = $state('dotto');
	let emojiSize = $state(36);
	let copiedEmoji = $state<string | null>(null);

	const currentEmojiMeta = $derived(
		BUILTIN_EMOJI_PACKS.find((p) => p.id === activeEmojiPack) ?? BUILTIN_EMOJI_PACKS[0],
	);

	function selectEmojiPack(id: string) {
		activeEmojiPack = id;
		theme?.setEmojiSet(id);
	}

	async function copyShortcode(id: string) {
		try {
			await navigator.clipboard.writeText(`<Emoji name="${id}" set="${activeEmojiPack}" />`);
			copiedEmoji = id;
			setTimeout(() => {
				if (copiedEmoji === id) copiedEmoji = null;
			}, 1400);
		} catch {
			// clipboard unavailable
		}
	}

	const COPY = {
		en: {
			title: 'Unified Design System Playground',
			subtitle: 'Test 4-axis themes (mode × style × palette × font), EN/PT/RU typography, mobile bottom dock, floating stack, and OSS components.',
		},
		pt: {
			title: 'Playground do Sistema de Design',
			subtitle: 'Teste temas em 4 eixos, tipografia com acentuação (ã, õ, ç, é, ê, ô, à), menu inferior móvel e componentes reutilizáveis.',
		},
		ru: {
			title: 'Витрина единой дизайн-системы',
			subtitle: 'Проверьте 4 оси темизации, кириллицу и латиницу, нижний мобильный док, плавающий стек и базовые компоненты.',
		},
	} as const;

	const dockItems: MobileDockItem[] = [
		{ id: 'overview', label: 'Overview', icon: Home },
		{ id: 'styles', label: 'Styles', icon: Sparkles },
		{ id: 'controls', label: 'Controls', icon: Layers },
		{ id: 'commerce', label: 'Commerce', icon: ShoppingBag, badge: 2 },
		{ id: 'editorial', label: 'Editorial', icon: Newspaper },
		{ id: 'mobile', label: 'Mobile', icon: Compass },
		{ id: 'editor', label: 'Editor', icon: Code2 },
		{ id: 'settings', label: 'Settings', icon: Settings },
	];

	function toggleCompare(item: CompareItem) {
		if (compareItems.some((c) => c.id === item.id)) {
			compareItems = compareItems.filter((c) => c.id !== item.id);
		} else {
			compareItems = [...compareItems, item];
		}
	}
</script>

<ReadingProgress />

<div class="relative min-h-screen pb-28">
	<header class="sticky top-0 z-[var(--z-header)] border-b border-[var(--surface-border)] bg-[var(--surface-bg)] backdrop-blur-md">
		<div class="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4">
			<div class="flex items-center gap-2.5">
				<Emoji name="sparkles" size={20} />
				<span class="font-bold tracking-tight text-foreground">HiAi UI</span>
				<span class="rounded-full bg-accent px-2 py-0.5 text-[11px] font-semibold text-accent-foreground">v1.0 alpha</span>
			</div>

			<div class="flex items-center gap-2">
				<div class="hidden items-center gap-1 rounded-[var(--radius-control)] border border-border p-0.5 sm:flex">
					{#each ['en', 'pt', 'ru'] as code (code)}
						<button
							type="button"
							onclick={() => (locale = code as 'en' | 'pt' | 'ru')}
							class="inline-flex items-center gap-1 rounded-[var(--radius-control)] px-2 py-1 text-xs font-medium uppercase transition-colors {locale === code ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}"
						>
							<Flag {code} size={13} decorative />
							{code}
						</button>
					{/each}
				</div>
				<ThemeCustomizer includeExtendedPalettes={true} />
				<ThemeModeToggle allowSystem={true} />
			</div>
		</div>
	</header>

	<TickerStrip
		label="Live"
		items={[
			'4-axis theming: mode × style × palette × font',
			'24 WCAG AA dual-mode palettes (48 schemes)',
			'9 EN / PT / RU font presets',
			'Extracted DocsMint TipTap v3.35 editor',
			'Pluggable EmojiRegistry (zero bundled packs)',
		]}
	/>

	<main class="mx-auto max-w-6xl space-y-12 px-4 py-10">
		<section class="relative overflow-hidden rounded-[var(--radius-panel)] border border-[var(--surface-border)] bg-[var(--surface-bg)] p-8">
			<GlowBlobs />
			<div class="relative space-y-4">
				<Breadcrumbs items={[{ label: 'HiAi UI', href: '#' }, { label: 'Playground' }]} />
				<h1 class="text-3xl font-extrabold tracking-tight text-foreground sm:text-5xl">
					{COPY[locale].title}
				</h1>
				<p class="max-w-2xl text-base text-muted-foreground sm:text-lg">
					{COPY[locale].subtitle}
				</p>
				<div class="flex flex-wrap items-center gap-2.5 pt-2">
					<button
						type="button"
						onclick={() => (sheetOpen = true)}
						class="rounded-[var(--radius-control)] bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
					>Open BottomSheet</button>
					<button
						type="button"
						onclick={() => (drawerOpen = true)}
						class="rounded-[var(--radius-control)] border border-[var(--surface-border)] bg-card px-4 py-2 text-sm font-medium text-foreground hover:bg-accent"
					>Open MobileDrawer</button>
					{#if theme}
						<span class="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">
							{theme.resolvedMode} · {theme.style} · {theme.palette} · {theme.font}
						</span>
					{/if}
				</div>
			</div>
		</section>

		<Reveal>
			<section class="grid gap-4 md:grid-cols-2">
				<div class="hiai-surface space-y-4 p-5" data-slot="card">
					<h2 class="text-lg font-semibold text-foreground">Feedback & Controls</h2>
					<Alert variant="info" title="OSS Hygiene Active">
						All 48 palette combinations pass WCAG AA contrast verification.
					</Alert>
					<ProgressBar label="Migration readiness" value={82} showValue />
					<Field label="Email address" forId="pg-email" description="Validates EN/PT/RU input gracefully">
						<input
							id="pg-email"
							type="email"
							placeholder="you@example.com"
							class="h-10 w-full rounded-[var(--radius-control)] border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
						/>
					</Field>
					<Disclosure title="Pluggable Emoji Registry">
						Use <code>registerEmojiSet()</code> from <code>@hiai-gg/hiai-ui/emoji</code> to plug any custom SVG, WebP, or component emoji pack.
					</Disclosure>
				</div>

				<div class="hiai-surface space-y-4 p-5" data-slot="card">
					<h2 class="text-lg font-semibold text-foreground">Editorial & Citation</h2>
					<LeadStory
						kicker="Architecture"
						title="One design core across docs, admin dashboards, commerce, and newsrooms"
						summary="Switching data-style swaps every card, popover, header, and bottom dock cleanly without duplicating components."
						author="HiAi Design Core"
						date="2026-12-25"
					/>
					<ProvenanceNote source="DocsMint Editor Extraction" updatedAt="v1.0" href="https://docsmint.com" />
				</div>
			</section>
		</Reveal>

		<Reveal delayMs={60}>
			<section id="emoji-showcase" class="hiai-surface space-y-5 p-6" data-slot="card">
				<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
					<div class="space-y-1">
						<h2 class="text-xl font-bold text-foreground">Emoji Collections ({BUILTIN_EMOJI_PACKS.length} live packs)</h2>
						<p class="text-xs text-muted-foreground">
							Click any emoji to copy its component tag. Switching tabs also updates the global <code>ThemeProvider</code> emoji set.
						</p>
					</div>
					<label class="flex items-center gap-2 text-xs text-muted-foreground">
						<span>Size: <strong class="tabular-nums text-foreground">{emojiSize}px</strong></span>
						<input
							type="range"
							min="20"
							max="64"
							step="4"
							bind:value={emojiSize}
							class="w-28 accent-primary"
						/>
					</label>
				</div>

				<div class="flex flex-wrap gap-2">
					{#each BUILTIN_EMOJI_PACKS as pack (pack.id)}
						<button
							type="button"
							onclick={() => selectEmojiPack(pack.id)}
							class="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors {activeEmojiPack === pack.id ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-foreground hover:bg-accent'}"
						>
							<Emoji name={pack.catalog[0]?.id ?? 'sparkles'} set={pack.id} size={16} />
							<span>{pack.label}</span>
							<span class="opacity-75">{pack.countLabel}</span>
						</button>
					{/each}
				</div>

				<div class="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] border border-border bg-muted/50 px-3.5 py-2.5 text-xs">
					<div class="space-y-0.5">
						<div class="font-semibold text-foreground">
							{currentEmojiMeta.label} — <span class="font-normal text-muted-foreground">{currentEmojiMeta.description}</span>
						</div>
						<div class="text-muted-foreground">
							Author: <span class="text-foreground">{currentEmojiMeta.author}</span> · License: <span class="font-medium text-foreground">{currentEmojiMeta.license}</span>
						</div>
					</div>
					<a
						href={currentEmojiMeta.sourceUrl}
						target="_blank"
						rel="noopener noreferrer"
						class="font-medium text-primary underline"
					>Source ↗</a>
				</div>

				<div class="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10">
					{#each currentEmojiMeta.catalog.slice(0, 60) as item (item.id)}
						<button
							type="button"
							onclick={() => copyShortcode(item.id)}
							title={item.label}
							class="flex flex-col items-center justify-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-card p-2.5 transition-colors hover:border-primary hover:bg-accent"
						>
							<Emoji name={item.id} set={currentEmojiMeta.id} size={emojiSize} />
							<span class="w-full truncate text-center text-[10px] text-muted-foreground">
								{copiedEmoji === item.id ? 'Copied!' : item.id}
							</span>
						</button>
					{/each}
				</div>

				{#if currentEmojiMeta.catalog.length > 60}
					<p class="text-xs text-muted-foreground">
						Showing first 60 of {currentEmojiMeta.catalog.length} bundled items in <strong>{currentEmojiMeta.label}</strong>.
					</p>
				{/if}

				<Alert variant="warning" title="AssetPolish — Emoji Moments (CC0 1.0)">
					<code>assetpolish.com/assets/colour-emotions</code> currently returns a Hostinger parked domain page. The adapter helper <code>createAssetPolishEmojiSet(&#123; baseUrl &#125;)</code> is ready in <code>@hiai-gg/hiai-ui/emoji</code> as soon as you supply a local folder or mirror.
				</Alert>
			</section>
		</Reveal>

		<Reveal delayMs={80}>
			<section class="space-y-4">
				<div class="flex items-center justify-between">
					<h2 class="text-xl font-bold text-foreground">Commerce Primitives</h2>
					<BookmarkButton {saved} onToggle={() => (saved = !saved)} />
				</div>
				<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{#each [
						{ id: 'kit-a', title: 'Core Kit', price: '$49', compareAtPrice: '$79', badge: 'Popular', subtitle: '4-axis tokens & Bits UI primitives' },
						{ id: 'kit-b', title: 'Editor Pack', price: '$89', badge: 'DocsMint', subtitle: 'TipTap v3.35 + Markdown + Export' },
						{ id: 'kit-c', title: 'Mobile Pack', price: '$39', subtitle: 'Scrollable dock, bottom sheet & FAB stack' },
					] as item (item.id)}
						<div class="space-y-2">
							<ProductCard
								title={item.title}
								price={item.price}
								compareAtPrice={item.compareAtPrice}
								badge={item.badge}
								subtitle={item.subtitle}
								onAction={() => toggleCompare({ id: item.id, title: item.title })}
								actionLabel="Select"
							/>
							<CompareButton
								active={compareItems.some((c) => c.id === item.id)}
								onToggle={() => toggleCompare({ id: item.id, title: item.title })}
							/>
						</div>
					{/each}
				</div>
			</section>
		</Reveal>
	</main>
</div>

<CompareTray
	items={compareItems}
	onRemove={(id) => (compareItems = compareItems.filter((c) => c.id !== id))}
	onClear={() => (compareItems = [])}
	onCompare={() => (sheetOpen = true)}
/>

<FloatingDock position="bottom-right">
	<ScrollToTop threshold={160} showProgress={true} />
	<FloatingContacts
		channels={{
			email: 'hello@example.com',
			website: 'https://docsmint.com',
		}}
		onOpenInquiry={() => (sheetOpen = true)}
	/>
</FloatingDock>

<MobileBottomDock
	items={dockItems}
	activeId={activeSection}
	variant="scrollable"
	mobileOnly={false}
	showMenuTrigger={true}
	onMenuTrigger={() => (drawerOpen = true)}
	onSelect={(item) => (activeSection = item.id)}
/>

<MobileDrawer bind:open={drawerOpen} title="Navigation">
	<div class="space-y-1">
		{#each dockItems as item (item.id)}
			<button
				type="button"
				onclick={() => {
					activeSection = item.id;
					drawerOpen = false;
				}}
				class="flex w-full items-center justify-between rounded-[var(--radius-control)] px-3 py-2 text-left text-sm font-medium {activeSection === item.id ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-muted'}"
			>
				<span>{item.label}</span>
				{#if item.badge}
					<span class="text-xs opacity-80">{item.badge}</span>
				{/if}
			</button>
		{/each}
	</div>
</MobileDrawer>

<BottomSheet bind:open={sheetOpen} title="Bottom Sheet Demo">
	<p class="text-sm text-muted-foreground">
		Press <kbd class="rounded border border-border px-1.5 py-0.5 text-xs">Esc</kbd> or tap outside to dismiss. Respects <code>safe-area-inset-bottom</code> and <code>dvh</code>.
	</p>
</BottomSheet>
