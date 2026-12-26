<script lang="ts">
	import { toast } from 'svelte-sonner';
	import { Cookie, RotateCcw, ExternalLink, Terminal, Globe, Copy, BookOpen, Download, Code } from 'lucide-svelte';
	import { LegalTabs, resetCookiePreferences } from '../../chrome/index.js';
	import { Button } from '../../components/ui/button/index.js';
	import { rovingTabindex } from '../../lib/interactions/keyboard.js';

	interface Props {
		basePath: string;
		onOpenCookieBanner: (v: 'floating' | 'bar' | 'card') => void;
	}

	let { basePath, onOpenCookieBanner }: Props = $props();
	let integrationTab = $state<'gemini' | 'claude' | 'chatgpt' | 'mcp' | 'native'>('gemini');

	const AI_SNIPPETS: Readonly<Record<'gemini' | 'claude' | 'chatgpt' | 'mcp' | 'native', string>> = {
		gemini: `// Google Gemini API (@google/genai) + MCP + GEMINI.md
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const rules = await fetch('https://hiai.gg/ui/GEMINI.md').then((r) => r.text());

const res = await ai.interactions.create({
  model: 'gemini-2.5-flash',
  input: 'Create a HiAi-UI Liquid Glass carousel with Acid Cyber palette.',
  system_instruction: rules,
  tools: [{ type: 'mcp_server', name: 'hiai_ui_docs', url: 'https://your-mcp-host/mcp' }],
});`,
		claude: `# Claude Code / Claude Desktop / Claude Projects
curl -sSL https://hiai.gg/ui/CLAUDE.md -o CLAUDE.md

// .mcp.json
{
  "mcpServers": {
    "hiai-ui-docs": { "type": "http", "url": "https://your-mcp-host.example.com/mcp" }
  }
}`,
		chatgpt: `# ChatGPT Custom GPT / Actions Setup
1. Actions -> Import from URL: https://hiai.gg/ui/openapi.json
2. Knowledge -> Upload: https://hiai.gg/ui/SKILL.md and https://hiai.gg/ui/design-tokens.json
3. System prompt rule:
   "Use @hiai-gg/hiai-ui 4-axis tokens, HiAi/HiAi-UI spelling, /carousel, /commerce, and lazy /editor."`,
		mcp: `// Universal MCP Server resources (Claude, Gemini, Antigravity, Cursor)
const manifest = await fetch('https://hiai.gg/ui/hiai-ui-manifest.json').then(r => r.json());
const tokens   = await fetch('https://hiai.gg/ui/design-tokens.json').then(r => r.json());
const skill    = await fetch('https://hiai.gg/ui/SKILL.md').then(r => r.text());`,
		native: `// Native Mobile App Readiness Matrix
// 1. Capacitor / Tauri Mobile (WebView):
//    READY NOW -> bun add @hiai-gg/hiai-ui @hiai-gg/hiai-sdk
//    Includes safe-area insets, touch swipe actions, 44px targets, overscroll-contain.
// 2. React Native / Expo:
//    CONTRACTS + TOKENS -> @hiai-gg/hiai-sdk/contracts + design-tokens.json
// 3. SwiftUI / Kotlin Compose / Flutter:
//    TOKENS READY -> import https://hiai.gg/ui/design-tokens.json via Style Dictionary.`,
	};

	const SUBPATH_API = [
		{ path: '@hiai-gg/hiai-ui/theme', desc: 'ThemeProvider, ThemeScope, ThemeCustomizer, 38 palettes (76 schemes), 13 fonts, scrollbars' },
		{ path: '@hiai-gg/hiai-ui/hotspot', desc: 'HotspotImage synchronized photo pins + accessible list, crop-safe 0..1 coords & drag reorder' },
		{ path: '@hiai-gg/hiai-ui/studio', desc: 'TemplatePicker, SortableList (drag-and-drop + keyboard), ViewportSwitcher, SectionInspector, RevisionHistory' },
		{ path: '@hiai-gg/hiai-ui/discover', desc: 'DiscoverCard & DevicePreviewGallery for curated showcase reviews' },
		{ path: '@hiai-gg/hiai-ui/directory', desc: 'ActiveFilterChips, DirectoryBusinessCard & DirectoryResourceCard' },
		{ path: '@hiai-gg/hiai-ui/travel', desc: 'TourCard, ItineraryTimeline & TourInquiryForm' },
		{ path: '@hiai-gg/hiai-ui/carousel', desc: 'Carousel, MediaCarousel (photo/video/quote/card + lightbox), CarouselMenu, CarouselPagination' },
		{ path: '@hiai-gg/hiai-ui/map', desc: 'Zero-dep InteractiveMap (Equal Earth, 3D Globe, Mercator), geodesic routes & picker' },
		{ path: '@hiai-gg/hiai-ui/charts', desc: 'Zero-dep Sparkline, BarChart, DonutChart, TimeRangeSelector' },
		{ path: '@hiai-gg/hiai-ui/commerce', desc: 'ProductCard, ServiceCard, ProductDetail, ServiceDetail, CartDrawer, ComparisonMatrix, ColorWallTile' },
		{ path: '@hiai-gg/hiai-ui/interactions', desc: 'swipe, rovingTabindex, focusTrap, registerShortcuts, isEditableTarget' },
		{ path: '@hiai-gg/hiai-sdk/geo', desc: 'Zod geospatial contracts, WGS-84 geodesic distance, azimuth, arcs & circles' },
		{ path: '@hiai-gg/hiai-ui/styles/all-styles.css', desc: '11 styles: hiai, glass, material, minimal, brutal, editorial, cyber, pop, chamfer, clay, wire' },
		{ path: '@hiai-gg/hiai-ui/editor', desc: 'DocsMint.com TipTap v3.35 editor (Visual, Markdown, JSON) + synced HiAiEmoji node' },
		{ path: '@hiai-gg/hiai-ui/emoji', desc: '7 lazy-loaded emoji packs (incl. Lark 60 unified SVGs from Lark.Tours)' },
		{ path: '@hiai-gg/hiai-ui/flags', desc: 'Inline SVG flags with round/square/rect shapes & glass finish' },
		{ path: '@hiai-gg/hiai-ui/mobile', desc: 'MobileBottomDock (3 variants), BottomSheet (swipe ↓), MobileDrawer (5 variants, swipe ↔), Sheet (4-side)' },
		{ path: '@hiai-gg/hiai-ui/floating', desc: 'FloatingDock, FloatingContacts, Feedback & AI Assistant (3 modes)' },
		{ path: '@hiai-gg/hiai-ui/chrome', desc: 'HeaderNav (dropdown/mega-menu), GeoBanner, SearchBar, SearchModal, ShareLinks, AnalyticsGtm, CookieConsentBanner, LegalTabs, PrivacyDataPanel, AgeGate, SeoHead (OG + Twitter), SplitPane' },
		{ path: '@hiai-gg/hiai-ui/content', desc: 'Chip, MetaLabel, MetaRow, Timeline, ArticleGrid, CalendarGrid, FaqAccordion, NewsletterBanner, TelemetryBar, AffiliateDisclosure, TicketPanel' },
		{ path: '@hiai-gg/hiai-ui/auth', desc: 'Backend-agnostic AuthSignInForm & AuthSignUpForm' },
		{ path: '@hiai-gg/hiai-ui/sections', desc: 'HeroSection, FeatureGrid, PricingSection, CtaSection, StatsSection, TestimonialsSection, ProblemSolutionSection' },
		{ path: '@hiai-gg/hiai-ui/motion', desc: 'Reveal, ParallaxBand, Tilt3dCard, MarqueeStrip' },
		{ path: '@hiai-gg/hiai-ui/fx', desc: 'GlowBlobs, MeshBackdrop, VideoShowcase, AudioPlayer, NoiseOverlay' },
		{ path: '@hiai-gg/hiai-ui/vite', desc: 'hiaiUi() Lucide deep-import optimizer for fast dev startup' },
	] as const;

	async function copyText(text: string, label = 'Copied!') {
		try {
			await navigator.clipboard.writeText(text);
			toast.success(label);
		} catch {
			toast.error('Clipboard unavailable');
		}
	}
</script>

<div class="space-y-6">
	<!-- Legal & Cookies -->
	<section id="legal-cookies" class="scroll-mt-24 space-y-4">
		<div class="hiai-surface flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between" data-slot="card">
			<div class="space-y-1">
				<div class="flex items-center gap-2">
					<Cookie class="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
					<h2 class="text-xl font-bold text-foreground">Cookies &amp; Shared Legal Page (3 Tabs)</h2>
				</div>
				<p class="text-xs text-muted-foreground">
					Preview all 3 cookie consent banner variants — synced live with the <strong>Cookie Policy</strong> tab below.
				</p>
			</div>
			<div class="flex flex-wrap items-center gap-2">
				{#each [
					{ id: 'floating', label: 'Floating' },
					{ id: 'bar', label: 'Bottom Bar' },
					{ id: 'card', label: 'Corner Card' },
				] as bv (bv.id)}
					<Button size="sm" variant="outline" onclick={() => onOpenCookieBanner(bv.id as 'floating' | 'bar' | 'card')}>{bv.label}</Button>
				{/each}
				<Button
					size="sm"
					variant="ghost"
					onclick={() => {
						resetCookiePreferences();
						toast.info('Cookie consent cleared');
					}}
				>
					<RotateCcw class="mr-1 h-3.5 w-3.5" aria-hidden="true" />
					Reset
				</Button>
				<a
					href="{basePath}/legal"
					class="inline-flex h-8 items-center gap-1 rounded-[var(--radius-control)] bg-primary px-3 text-xs font-semibold text-primary-foreground hover:opacity-90"
				>
					<span>/ui/legal</span>
					<ExternalLink class="h-3 w-3" aria-hidden="true" />
				</a>
			</div>
		</div>

		<LegalTabs
			appName="HiAi-UI"
			contactEmail="legal@example.com"
			effectiveDate="2026-12-26"
			syncHash={false}
			showCookieManager={true}
			onCookieSaved={(d) => toast.success(`Cookie preferences saved (${d})`)}
			onCookieReset={() => toast.info('Cookie consent reset')}
		/>
	</section>

	<!-- Integration, API & AI Skills Hub -->
	<section id="integration" class="scroll-mt-24 hiai-surface space-y-5 p-5 sm:p-6" data-slot="card">
		<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
			<div class="space-y-1">
				<div class="flex items-center gap-2">
					<Terminal class="h-5 w-5 text-primary" aria-hidden="true" />
					<h2 class="text-xl font-bold text-foreground">Integration, API, MCP &amp; AI Skills</h2>
				</div>
				<p class="text-xs text-muted-foreground">
					MIT open-source packages ready for Svelte 5 apps, Gemini, Claude, ChatGPT Actions, MCP servers, and native mobile tokens.
				</p>
			</div>
			<div class="flex flex-wrap gap-2">
				<a href="https://www.npmjs.com/package/@hiai-gg/hiai-ui" target="_blank" rel="noopener noreferrer" class="inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-card px-3 text-xs font-semibold text-foreground hover:border-primary">
					<ExternalLink class="h-3.5 w-3.5 text-primary" aria-hidden="true" /> npm UI ↗
				</a>
				<a href="https://www.npmjs.com/package/@hiai-gg/hiai-sdk" target="_blank" rel="noopener noreferrer" class="inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-card px-3 text-xs font-semibold text-foreground hover:border-primary">
					<ExternalLink class="h-3.5 w-3.5 text-primary" aria-hidden="true" /> npm SDK ↗
				</a>
				<a href="https://github.com/HiAi-gg/hiai-ui" target="_blank" rel="noopener noreferrer" class="inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-card px-3 text-xs font-semibold text-foreground hover:border-primary">
					<Globe class="h-3.5 w-3.5" aria-hidden="true" /> GitHub UI ↗
				</a>
				<a href="https://github.com/HiAi-gg/hiai-sdk" target="_blank" rel="noopener noreferrer" class="inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-card px-3 text-xs font-semibold text-foreground hover:border-primary">
					<Globe class="h-3.5 w-3.5" aria-hidden="true" /> GitHub SDK ↗
				</a>
			</div>
		</div>

		<div class="grid gap-3 md:grid-cols-2">
			<div class="min-w-0 space-y-2 rounded-[var(--radius-control)] border border-border bg-muted/40 p-3.5">
				<div class="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Install Packages</div>
				{#each [
					{ label: 'Bun', cmd: 'bun add @hiai-gg/hiai-ui @hiai-gg/hiai-sdk' },
					{ label: 'npm', cmd: 'npm install @hiai-gg/hiai-ui @hiai-gg/hiai-sdk' },
				] as inst (inst.label)}
					<div class="flex min-w-0 items-center justify-between gap-2 rounded-[var(--radius-control)] border border-border bg-card px-3 py-2 font-mono text-xs text-foreground">
						<span class="min-w-0 truncate"><span class="mr-2 text-muted-foreground">{inst.label}</span>{inst.cmd}</span>
						<button type="button" onclick={() => copyText(inst.cmd, `Copied ${inst.label} command`)} aria-label="Copy {inst.label} install command" class="shrink-0 rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground">
							<Copy class="h-3.5 w-3.5" aria-hidden="true" />
						</button>
					</div>
				{/each}
			</div>

			<div class="min-w-0 space-y-2 rounded-[var(--radius-control)] border border-border bg-muted/40 p-3.5">
				<div class="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Machine-Readable Specs &amp; Usage Rules</div>
				<div class="flex flex-wrap gap-2 pt-1">
					<a href="{basePath}/llms.txt" target="_blank" class="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground hover:border-primary"><BookOpen class="h-3.5 w-3.5 text-primary" aria-hidden="true" />llms.txt</a>
					<a href="{basePath}/SKILL.md" download="SKILL.md" class="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground hover:border-primary"><Download class="h-3.5 w-3.5 text-primary" aria-hidden="true" />SKILL.md</a>
					<a href="{basePath}/GEMINI.md" download="GEMINI.md" class="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground hover:border-primary"><Download class="h-3.5 w-3.5 text-primary" aria-hidden="true" />GEMINI.md</a>
					<a href="{basePath}/CLAUDE.md" download="CLAUDE.md" class="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground hover:border-primary"><Download class="h-3.5 w-3.5 text-primary" aria-hidden="true" />CLAUDE.md</a>
					<a href="{basePath}/openapi.json" target="_blank" class="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground hover:border-primary"><Code class="h-3.5 w-3.5 text-primary" aria-hidden="true" />openapi.json</a>
					<a href="{basePath}/design-tokens.json" target="_blank" class="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground hover:border-primary"><Code class="h-3.5 w-3.5 text-primary" aria-hidden="true" />design-tokens.json</a>
					<a href="{basePath}/hiai-ui-manifest.json" target="_blank" class="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground hover:border-primary"><Code class="h-3.5 w-3.5 text-primary" aria-hidden="true" />manifest.json</a>
				</div>
			</div>
		</div>

		<div class="overflow-x-auto rounded-[var(--radius-control)] border border-border">
			<table class="w-full text-left text-xs">
				<thead class="border-b border-border bg-muted/60 text-[11px] uppercase tracking-wider text-muted-foreground">
					<tr>
						<th class="px-3 py-2 font-semibold">Subpath Export</th>
						<th class="px-3 py-2 font-semibold">What's Included</th>
						<th class="px-3 py-2 text-right font-semibold">Copy</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-border bg-card">
					{#each SUBPATH_API as row (row.path)}
						<tr class="hover:bg-muted/30">
							<td class="whitespace-nowrap px-3 py-2 font-mono font-medium text-primary">{row.path}</td>
							<td class="px-3 py-2 text-muted-foreground">{row.desc}</td>
							<td class="px-3 py-2 text-right">
								<button type="button" onclick={() => copyText(row.path, `Copied ${row.path}`)} aria-label="Copy {row.path}" class="inline-flex h-7 w-7 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground">
									<Copy class="h-3 w-3" aria-hidden="true" />
								</button>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>

		<div class="space-y-3 rounded-[var(--radius-control)] border border-border bg-muted/30 p-4">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<div class="text-xs font-bold text-foreground">Connect Gemini, Claude, ChatGPT, MCP &amp; Native Apps</div>
				<div class="flex flex-wrap items-center gap-2">
					<div class="inline-flex flex-wrap gap-1 rounded-[var(--radius-control)] border border-border bg-card p-1 text-xs" role="tablist" use:rovingTabindex={{ orientation: 'horizontal' }}>
						{#each [
							{ id: 'gemini', label: 'Gemini' },
							{ id: 'claude', label: 'Claude' },
							{ id: 'chatgpt', label: 'ChatGPT' },
							{ id: 'mcp', label: 'MCP Server' },
							{ id: 'native', label: 'Native Mobile' },
						] as tab (tab.id)}
							<button
								type="button"
								role="tab"
								aria-selected={integrationTab === tab.id}
								onclick={() => (integrationTab = tab.id as 'gemini' | 'claude' | 'chatgpt' | 'mcp' | 'native')}
								class="rounded-[var(--radius-control)] px-2.5 py-1 font-medium transition-colors {integrationTab === tab.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}"
							>{tab.label}</button>
						{/each}
					</div>
					<Button size="sm" variant="outline" onclick={() => copyText(AI_SNIPPETS[integrationTab], `Copied ${integrationTab.toUpperCase()} snippet`)}>
						<Copy class="mr-1 h-3.5 w-3.5" aria-hidden="true" /> Copy
					</Button>
				</div>
			</div>
			<pre class="overflow-x-auto rounded-[var(--radius-control)] border border-border bg-background p-3 font-mono text-[11px] leading-relaxed text-foreground">{AI_SNIPPETS[integrationTab]}</pre>
		</div>
	</section>

	<!-- Sources, Attributions & Upstream Licenses -->
	<section id="attributions" class="scroll-mt-24 hiai-surface space-y-4 p-5 sm:p-6" data-slot="card">
		<div class="flex flex-wrap items-end justify-between gap-2">
			<div class="space-y-1">
				<h2 class="text-xl font-bold text-foreground">Sources, Attributions &amp; Upstream Licenses</h2>
				<p class="text-xs text-muted-foreground">
					Every bundled emoji pack, flag set, map dataset, editor engine, icon library, font family, and HiAi ecosystem pattern is credited below and in <code class="rounded bg-muted px-1 py-0.5 text-[11px]">NOTICE</code>.
				</p>
			</div>
			<a
				href="https://github.com/HiAi-gg/hiai-ui/blob/main/NOTICE"
				target="_blank"
				rel="noopener noreferrer"
				class="inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--surface-border)] bg-[var(--surface-bg)] px-3 text-xs font-semibold text-foreground hover:border-primary"
			>
				<BookOpen class="h-3.5 w-3.5 text-primary" aria-hidden="true" /> Full NOTICE ↗
			</a>
		</div>
		<div class="overflow-x-auto rounded-[var(--radius-control)] border border-border">
			<table class="w-full text-left text-xs">
				<thead class="border-b border-border bg-muted/60 text-[11px] uppercase tracking-wider text-muted-foreground">
					<tr>
						<th class="px-3 py-2 font-semibold">Element / Asset</th>
						<th class="px-3 py-2 font-semibold">Author / Source</th>
						<th class="px-3 py-2 font-semibold">License</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-border bg-card/70">
					<tr><td class="px-3 py-2 font-medium text-foreground">Sensa Emoji (102 SVGs)</td><td class="px-3 py-2"><a href="https://github.com/sensadesign/sensaemoji" target="_blank" rel="noopener noreferrer" class="text-primary hover:underline">Sensa Design · sensaemoji</a></td><td class="px-3 py-2 text-muted-foreground">MIT</td></tr>
					<tr><td class="px-3 py-2 font-medium text-foreground">EmojiTwo 3D (95 SVGs)</td><td class="px-3 py-2"><a href="https://emojitwo.github.io/" target="_blank" rel="noopener noreferrer" class="text-primary hover:underline">EmojiTwo Contributors</a></td><td class="px-3 py-2 text-muted-foreground">CC BY 4.0 / MIT</td></tr>
					<tr><td class="px-3 py-2 font-medium text-foreground">Lark Stickers (60 SVGs)</td><td class="px-3 py-2"><a href="https://lark.tours" target="_blank" rel="noopener noreferrer" class="text-primary hover:underline">HiAi · Lark.Tours</a></td><td class="px-3 py-2 text-muted-foreground">MIT</td></tr>
					<tr><td class="px-3 py-2 font-medium text-foreground">Dotto Pixel Emoji (96 SVGs)</td><td class="px-3 py-2"><a href="https://github.com/meritite-union/dotto-emoji" target="_blank" rel="noopener noreferrer" class="text-primary hover:underline">Henry Chandler · Meritite Union</a></td><td class="px-3 py-2 text-muted-foreground">CC BY 4.0 / MIT</td></tr>
					<tr><td class="px-3 py-2 font-medium text-foreground">Fun Emoji Set (30 presets)</td><td class="px-3 py-2"><a href="https://www.dicebear.com/styles/fun-emoji" target="_blank" rel="noopener noreferrer" class="text-primary hover:underline">Davis Uche · DiceBear</a></td><td class="px-3 py-2 text-muted-foreground">CC BY 4.0 / MIT</td></tr>
					<tr><td class="px-3 py-2 font-medium text-foreground">Iconic Drills Pack (96 SVGs)</td><td class="px-3 py-2"><a href="https://github.com/roblo3x/iconic-drills-pack" target="_blank" rel="noopener noreferrer" class="text-primary hover:underline">Roman Kuzhel</a></td><td class="px-3 py-2 text-muted-foreground">CC BY 4.0</td></tr>
					<tr><td class="px-3 py-2 font-medium text-foreground">Beedii Doodle (52 glyphs)</td><td class="px-3 py-2"><a href="https://github.com/webkul/beedii" target="_blank" rel="noopener noreferrer" class="text-primary hover:underline">Webkul Design</a></td><td class="px-3 py-2 text-muted-foreground">CC0 1.0</td></tr>
					<tr><td class="px-3 py-2 font-medium text-foreground">Inline SVG Flags</td><td class="px-3 py-2"><a href="https://github.com/HatScripts/circle-flags" target="_blank" rel="noopener noreferrer" class="text-primary hover:underline">Circle Flags · HatScripts</a></td><td class="px-3 py-2 text-muted-foreground">MIT</td></tr>
					<tr><td class="px-3 py-2 font-medium text-foreground">World Map &amp; 3D Globe</td><td class="px-3 py-2"><a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer" class="text-primary hover:underline">Natural Earth 110m</a></td><td class="px-3 py-2 text-muted-foreground">Public Domain (CC0)</td></tr>
					<tr><td class="px-3 py-2 font-medium text-foreground">Rich-Text Editor &amp; Data Deletion</td><td class="px-3 py-2"><a href="https://docsmint.com" target="_blank" rel="noopener noreferrer" class="text-primary hover:underline">DocsMint.com</a> · <a href="https://tiptap.dev" target="_blank" rel="noopener noreferrer" class="text-primary hover:underline">TipTap v3</a> · <a href="https://prosemirror.net" target="_blank" rel="noopener noreferrer" class="text-primary hover:underline">ProseMirror</a></td><td class="px-3 py-2 text-muted-foreground">MIT / BSD-3-Clause</td></tr>
					<tr><td class="px-3 py-2 font-medium text-foreground">UI Primitives &amp; Icons</td><td class="px-3 py-2"><a href="https://bits-ui.com" target="_blank" rel="noopener noreferrer" class="text-primary hover:underline">Bits UI</a> · <a href="https://shadcn-svelte.com" target="_blank" rel="noopener noreferrer" class="text-primary hover:underline">shadcn-svelte</a> · <a href="https://lucide.dev" target="_blank" rel="noopener noreferrer" class="text-primary hover:underline">Lucide</a></td><td class="px-3 py-2 text-muted-foreground">MIT / ISC</td></tr>
					<tr><td class="px-3 py-2 font-medium text-foreground">Typography (13 presets, 10 scripts)</td><td class="px-3 py-2"><a href="https://fonts.google.com" target="_blank" rel="noopener noreferrer" class="text-primary hover:underline">Google Fonts</a> (external CSS2, Noto Sans fallbacks)</td><td class="px-3 py-2 text-muted-foreground">SIL OFL 1.1 / Apache-2.0</td></tr>
					<tr><td class="px-3 py-2 font-medium text-foreground">Mobile Bottom Dock &amp; Storefront Kits</td><td class="px-3 py-2">HiAi-Sound · HiAi-Admin · Webs · <a href="https://lark.tours" target="_blank" rel="noopener noreferrer" class="text-primary hover:underline">Lark.Tours</a></td><td class="px-3 py-2 text-muted-foreground">MIT</td></tr>
				</tbody>
			</table>
		</div>
	</section>
</div>
