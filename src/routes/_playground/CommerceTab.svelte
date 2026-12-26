<script lang="ts">
	import { toast } from 'svelte-sonner';
	import { ShoppingBag, Search, Layers, ShieldCheck, Zap } from 'lucide-svelte';
	import {
		ProductCard,
		ServiceCard,
		ProductDetail,
		ServiceDetail,
		CompareButton,
		BookmarkButton,
		ColorWallTile,
		ComparisonMatrix,
		type ProductVariant,
		type ServiceTier,
		type ServiceAddon,
		type ServiceProcessStep,
	} from '../../commerce/index.js';
	import {
		TicketPanel,
		FaqAccordion,
		NewsletterBanner,
		AffiliateDisclosure,
		TelemetryBar,
		Timeline,
		ArticleGrid,
	} from '../../content/index.js';
	import {
		FeatureGrid,
		PricingSection,
		ProblemSolutionSection,
		CtaSection,
		StatsSection,
	} from '../../sections/index.js';
	import { Button } from '../../components/ui/button/index.js';
	import { GeoBanner, type GeoBannerVariant } from '../../chrome/index.js';
	import type { CompareItem } from '../../floating/index.js';
	import type { MediaCarouselSlide } from '../../carousel/index.js';

	interface Props {
		compareItems: CompareItem[];
		saved: boolean;
		cartCount: number;
		privacyHref: string;
		termsHref: string;
		onToggleCompare: (item: CompareItem) => void;
		onToggleSaved: () => void;
		onOpenCart: () => void;
		onOpenSearch: () => void;
		onOpenAgeGate: () => void;
		showNoise: boolean;
		onToggleNoise: () => void;
		onApplyPreset: (
			palette: string,
			style: 'hiai' | 'glass' | 'material' | 'minimal' | 'brutal' | 'editorial' | 'cyber' | 'pop',
			font: 'hiai' | 'travel' | 'storybook' | 'modern',
			mode?: 'light' | 'dark',
		) => void;
	}

	let {
		compareItems,
		saved,
		cartCount,
		privacyHref,
		termsHref,
		onToggleCompare,
		onToggleSaved,
		onOpenCart,
		onOpenSearch,
		onOpenAgeGate,
		showNoise,
		onToggleNoise,
		onApplyPreset,
	}: Props = $props();

	let detailViewMode = $state<'product' | 'service'>('product');
	let productModalOpen = $state(false);
	let serviceModalOpen = $state(false);
	let productQty = $state(1);
	let geoBannerOpen = $state(true);
	let geoBannerVariant = $state<GeoBannerVariant>('accent');
	let geoBannerChoice = $state<'switched' | 'stay' | null>(null);

	const PRODUCTS = [
		{
			id: 'kit-a',
			title: 'Core Design Kit',
			price: '$49',
			compareAtPrice: '$79',
			badge: 'Popular',
			subtitle: 'Tokens, 11 styles, 38 WCAG AA palettes',
			rating: 4.9,
			reviewCount: 128,
			stockStatus: 'in-stock' as const,
			variants: [
				{ id: 'mint', label: 'Mint', color: '#127d77' },
				{ id: 'cyber', label: 'Cyber', color: '#0ea5e9' },
				{ id: 'coral', label: 'Coral', color: '#e11d48' },
			],
			grad: 'linear-gradient(135deg, #0d9488 0%, #2563eb 100%)',
		},
		{
			id: 'kit-b',
			title: 'Editor Pack',
			price: '$89',
			badge: 'DocsMint',
			subtitle: 'TipTap v3.35 + Markdown + Emoji Sync',
			rating: 4.8,
			reviewCount: 64,
			stockStatus: 'low-stock' as const,
			variants: [
				{ id: 'pro', label: 'Pro' },
				{ id: 'team', label: 'Team' },
			],
			grad: 'linear-gradient(135deg, #6d28d9 0%, #ec4899 100%)',
		},
		{
			id: 'kit-c',
			title: 'Mobile & Carousel Pack',
			price: '$39',
			subtitle: 'Dock, drawer, swipe sheets & carousels',
			rating: 4.7,
			reviewCount: 52,
			stockStatus: 'preorder' as const,
			variants: [
				{ id: 'std', label: 'Web', color: '#0f172a' },
				{ id: 'app', label: 'Capacitor', color: '#06b6d4' },
			],
			grad: 'linear-gradient(135deg, #0f172a 0%, #0ea5e9 100%)',
		},
	] as const;

	const DETAIL_MEDIA: ReadonlyArray<MediaCarouselSlide> = [
		{
			id: 'pd-1',
			kind: 'image',
			badge: 'Edition 01',
			title: 'HiAi-UI Studio Bundle',
			subtitle: 'Complete Svelte 5 + Tailwind v4 component kit with 4-axis theming.',
			gradient: 'linear-gradient(135deg, #0f172a 0%, #127d77 55%, #22d3ee 100%)',
		},
		{
			id: 'pd-2',
			kind: 'video',
			badge: 'Walkthrough',
			title: 'Interactive Theme Reel',
			subtitle: 'Preview real-time style & palette switching inside the product gallery.',
		},
		{
			id: 'pd-3',
			kind: 'image',
			badge: 'Tokens',
			title: 'W3C Design Tokens JSON',
			subtitle: 'Export directly to Figma, Style Dictionary, SwiftUI, Kotlin & Flutter.',
			gradient: 'linear-gradient(135deg, #312e81 0%, #7c3aed 55%, #ec4899 100%)',
		},
	];

	const DETAIL_VARIANTS: ReadonlyArray<ProductVariant> = [
		{ id: 'solo', label: 'Solo License', color: '#127d77', price: '$49', compareAtPrice: '$79', sku: 'HIAI-SOLO-01', inStock: true },
		{ id: 'team', label: 'Team (5 seats)', color: '#6366f1', price: '$149', compareAtPrice: '$229', sku: 'HIAI-TEAM-05', inStock: true },
		{ id: 'enterprise', label: 'Org Unlimited', color: '#0f172a', price: '$399', sku: 'HIAI-ORG-UNL', inStock: true },
	];

	const SERVICE_TIERS: ReadonlyArray<ServiceTier> = [
		{
			id: 'audit',
			name: 'UI Audit',
			priceCents: 90000,
			billingLabel: 'one-time',
			summary: 'Accessibility, contrast, mobile dock & performance review with prioritized fixes.',
			deliverables: ['WCAG AA contrast audit', 'Touch & keyboard report', 'Token migration roadmap'],
		},
		{
			id: 'sprint',
			name: 'Migration Sprint',
			priceCents: 240000,
			billingLabel: '2 weeks',
			summary: 'Move your existing Svelte app onto HiAi-UI + HiAi-SDK without losing brand identity.',
			deliverables: ['Custom palette & font preset', 'Header, dock, forms & editor', 'CI OSS & a11y checks'],
			recommended: true,
		},
		{
			id: 'retainer',
			name: 'Design Partner',
			priceCents: 450000,
			billingLabel: '/ month',
			summary: 'Ongoing component authoring, reviews, and token parity across web and native apps.',
			deliverables: ['Weekly component drops', 'Dedicated Slack / Linear sync', '24h PR review SLA'],
		},
	];

	const SERVICE_ADDONS: ReadonlyArray<ServiceAddon> = [
		{ id: 'emoji-pack', label: 'Custom Brand Emoji Pack', description: '24 unified vector die-cut SVGs wired into the editor.', priceCents: 65000 },
		{ id: 'native-tokens', label: 'Native Token Pipeline', description: 'Style Dictionary build for iOS SwiftUI & Android Compose.', priceCents: 55000 },
		{ id: 'rush', label: 'Rush Delivery (5 days)', description: 'Dedicated daily check-ins and accelerated QA.', priceCents: 80000 },
		{ id: 'workshop', label: 'Team Onboarding Workshop', description: '90-minute live session covering 4-axis tokens & patterns.', priceCents: 40000 },
	];

	const SERVICE_PROCESS: ReadonlyArray<ServiceProcessStep> = [
		{ step: '01', title: 'Discovery', duration: 'Day 1', description: 'Audit current styles, palettes, typography, and unique brand widgets.' },
		{ step: '02', title: 'Token Mapping', duration: 'Days 2–4', description: 'Encode dual-mode WCAG AA palettes, font presets, and surface styles.' },
		{ step: '03', title: 'Integration', duration: 'Days 5–10', description: 'Replace chrome, forms, carousels, commerce views, and editor subpaths.' },
		{ step: '04', title: 'QA & Launch', duration: 'Days 11–14', description: 'Touch/keyboard testing, RTL checks, automated tests, and handoff docs.' },
	];
</script>

<section id="commerce" class="scroll-mt-24 space-y-8">
	<div class="flex flex-wrap items-end justify-between gap-3">
		<div class="space-y-1">
			<h2 class="text-xl font-bold text-foreground sm:text-2xl">Products, Services &amp; Reference Style Kits</h2>
			<p class="max-w-2xl text-xs text-muted-foreground sm:text-sm">
				Complete e-commerce and service-booking primitives: cards, horizontal rows, full detail pages &amp; modals, dynamic tier calculators, cart drawer, and style kits.
			</p>
		</div>
		<div class="flex items-center gap-2">
			<BookmarkButton {saved} onToggle={onToggleSaved} />
			<Button size="sm" onclick={onOpenCart}>
				<ShoppingBag class="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
				Cart ({cartCount})
			</Button>
		</div>
	</div>

	<div class="hiai-surface space-y-3 p-4 sm:p-5" data-slot="card">
		<div class="flex flex-wrap items-center justify-between gap-2">
			<div class="space-y-0.5">
				<h3 class="text-sm font-semibold text-card-foreground">Region Suggestion Banner (GeoBanner)</h3>
				<p class="text-xs text-muted-foreground">
					Prop-driven market &amp; locale prompt from <code class="rounded bg-muted px-1 py-0.5 text-[11px]">@hiai-gg/hiai-ui/chrome</code> with optional flag, <code class="rounded bg-muted px-1 py-0.5 text-[11px]">storageKey</code>, and <code class="rounded bg-muted px-1 py-0.5 text-[11px]">Escape</code> dismissal.
				</p>
			</div>
			<div class="flex flex-wrap items-center gap-1.5" role="group" aria-label="GeoBanner variant">
				{#each (['accent', 'subtle', 'surface'] as const) as v (v)}
					<button
						type="button"
						onclick={() => {
							geoBannerVariant = v;
							geoBannerOpen = true;
							geoBannerChoice = null;
						}}
						aria-pressed={geoBannerVariant === v}
						class="cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-semibold capitalize transition-colors {geoBannerVariant === v
							? 'border-primary bg-primary text-primary-foreground'
							: 'border-border bg-background text-muted-foreground hover:text-foreground'}"
					>
						{v}
					</button>
				{/each}
			</div>
		</div>

		{#if geoBannerOpen}
			<GeoBanner
				bind:open={geoBannerOpen}
				variant={geoBannerVariant}
				flagCode="br"
				lang="pt-BR"
				message="Você está vendo Europa (EUR). Mudar para Brasil (BRL)?"
				switchLabel="Mudar para Brasil"
				stayLabel="Continuar aqui"
				dismissLabel="Fechar aviso de região"
				storageKey=""
				class={geoBannerVariant === 'surface' ? '' : 'rounded-[var(--radius-lg)]'}
				onSwitch={() => {
					geoBannerChoice = 'switched';
					toast.success('Switched market preference to Brazil (BRL)');
				}}
				onStay={() => {
					geoBannerChoice = 'stay';
					toast.info('Kept Europe (EUR) market');
				}}
			/>
		{:else}
			<div class="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-lg)] border border-dashed border-border bg-muted/40 px-4 py-2.5 text-xs text-muted-foreground">
				<span>
					GeoBanner dismissed ({geoBannerChoice === 'switched' ? 'switched to Brasil / BRL' : 'staying on Europa / EUR'}).
				</span>
				<Button
					size="sm"
					variant="outline"
					onclick={() => {
						geoBannerOpen = true;
						geoBannerChoice = null;
					}}
				>
					Restore GeoBanner
				</Button>
			</div>
		{/if}
	</div>

	<!-- 1. Product Cards (vertical) -->
	<div class="space-y-3">
		<h3 class="text-sm font-bold uppercase tracking-wider text-muted-foreground">Product Cards (Ratings · Swatches · Stock · Quick View)</h3>
		<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
			{#each PRODUCTS as item (item.id)}
				{@const isSelected = compareItems.some((c) => c.id === item.id)}
				<div class="flex flex-col gap-2">
					<ProductCard
						title={item.title}
						price={item.price}
						compareAtPrice={'compareAtPrice' in item ? item.compareAtPrice : undefined}
						badge={'badge' in item ? item.badge : undefined}
						subtitle={item.subtitle}
						rating={item.rating}
						reviewCount={item.reviewCount}
						stockStatus={item.stockStatus}
						variants={item.variants}
						selected={isSelected}
						actionLabel="Select"
						selectedLabel="Selected"
						onQuickView={() => (productModalOpen = true)}
						onAction={() => onToggleCompare({ id: item.id, title: item.title, subtitle: item.price })}
					>
						{#snippet cover()}
							<div class="flex h-full w-full items-center justify-center p-6 text-white" style="background: {item.grad};">
								<div class="text-center">
									<div class="text-xl font-extrabold tracking-tight drop-shadow-sm">{item.title}</div>
									<div class="mt-1 text-xs font-medium opacity-90">{item.price}</div>
								</div>
							</div>
						{/snippet}
					</ProductCard>
					<CompareButton
						active={isSelected}
						label="Compare"
						activeLabel="Selected"
						onToggle={() => onToggleCompare({ id: item.id, title: item.title, subtitle: item.price })}
					/>
				</div>
			{/each}
		</div>
	</div>

	<!-- 2. Service Cards (tier & compact) -->
	<div class="space-y-3">
		<h3 class="text-sm font-bold uppercase tracking-wider text-muted-foreground">Service Cards (Booking · Tiers · Compact Row)</h3>
		<div class="grid gap-4 lg:grid-cols-3">
			<ServiceCard
				category="Audit"
				title="Design System Audit"
				tagline="Full WCAG AA, touch target, and bundle-size review."
				price="$900"
				billingPeriod="one-time"
				duration="3 days"
				deliveryMode="Async"
				rating={4.9}
				reviewCount={34}
				highlights={['Contrast check across light & dark', 'Keyboard & screen-reader report', 'Actionable migration checklist']}
				onDetails={() => (serviceModalOpen = true)}
				onBook={() => toast.success('Booked Design System Audit preview')}
			/>
			<ServiceCard
				layout="tier"
				featured={true}
				category="Sprint"
				badge="Most Popular"
				title="Full Migration Sprint"
				tagline="Bring your product onto HiAi-UI + HiAi-SDK without losing brand DNA."
				price="$2,400"
				billingPeriod="/ 2 weeks"
				duration="2 weeks"
				deliveryMode="Remote"
				sla="24h SLA"
				rating={5.0}
				reviewCount={19}
				highlights={['Custom palette & font presets', 'Carousels, commerce & editor setup', 'Automated Vitest + a11y suite']}
				onDetails={() => (serviceModalOpen = true)}
				onBook={() => toast.success('Requested Full Migration Sprint')}
			/>
			<ServiceCard
				category="Retainer"
				title="Dedicated UI Partner"
				tagline="Continuous component engineering & multi-app token sync."
				price="$4,500"
				billingPeriod="/ month"
				duration="Ongoing"
				deliveryMode="Hybrid"
				sla="Same-day"
				rating={4.9}
				reviewCount={11}
				highlights={['Weekly component drops', 'Native mobile token export', 'Direct Linear & PR reviews']}
				onDetails={() => (serviceModalOpen = true)}
				onBook={() => toast.success('Requested Partner call')}
			/>
		</div>
		<ServiceCard
			layout="compact"
			category="Quick Add-on"
			badge="New"
			title="Custom Brand Sticker / Emoji Pack (24 SVGs)"
			tagline="Unified die-cut vector stickers wired directly into the DocsMint editor."
			price="$650"
			billingPeriod="one-time"
			duration="5 days"
			deliveryMode="Async"
			ctaLabel="Add Pack"
			onBook={() => toast.success('Added Emoji Pack service')}
			onDetails={() => (serviceModalOpen = true)}
		/>
	</div>

	<!-- 3. Full Product & Service Detail Views -->
	<div class="space-y-4">
		<div class="flex flex-wrap items-center justify-between gap-2">
			<h3 class="text-sm font-bold uppercase tracking-wider text-muted-foreground">Full Detail Views (Inline or Modal)</h3>
			<div class="flex flex-wrap items-center gap-2">
				<div class="inline-flex rounded-[var(--radius-control)] border border-border bg-muted/50 p-1 text-xs" role="tablist">
					<button
						type="button"
						role="tab"
						aria-selected={detailViewMode === 'product'}
						onclick={() => (detailViewMode = 'product')}
						class="rounded-[var(--radius-control)] px-3 py-1 font-semibold transition-colors {detailViewMode === 'product' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}"
					>ProductDetail</button>
					<button
						type="button"
						role="tab"
						aria-selected={detailViewMode === 'service'}
						onclick={() => (detailViewMode = 'service')}
						class="rounded-[var(--radius-control)] px-3 py-1 font-semibold transition-colors {detailViewMode === 'service' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}"
					>ServiceDetail</button>
				</div>
				<Button size="sm" variant="outline" onclick={() => (detailViewMode === 'product' ? (productModalOpen = true) : (serviceModalOpen = true))}>
					Open as Modal
				</Button>
			</div>
		</div>

		{#if detailViewMode === 'product'}
			<ProductDetail
				title="HiAi-UI Studio Bundle"
				subtitle="Unified Svelte 5 design system, 11 styles, 38 WCAG AA palettes & DocsMint.com editor."
				badge="Best Seller"
				price="$49"
				compareAtPrice="$79"
				rating={4.9}
				reviewCount={128}
				stockStatus="in-stock"
				media={DETAIL_MEDIA}
				variants={DETAIL_VARIANTS}
				sizes={['MIT Source', 'Source + Figma', 'Full Bundle']}
				bind:quantity={productQty}
				description="Built for teams shipping multiple web and hybrid-mobile products from a single accessible core. Switch surface styles, palettes, scrollbars, fonts, and emoji packs at runtime without duplicating component code."
				specs={[
					{ label: 'Framework', value: 'Svelte 5 (Runes) + Tailwind CSS v4 + Bits UI' },
					{ label: 'Themes', value: '11 styles × 38 dual-mode palettes (76 schemes)' },
					{ label: 'Languages', value: 'Top 10 world languages (with Arabic RTL)' },
					{ label: 'License', value: 'MIT Open Source' },
				]}
				reviews={[
					{ author: 'Elena K.', rating: 5, date: '2026-12-12', text: 'Dropped right into our SvelteKit app and replaced 14 custom modal/drawer files.' },
					{ author: 'Mateus S.', rating: 5, date: '2026-12-18', text: 'Portuguese and Arabic RTL worked out of the box with crisp contrast in dark mode.' },
				]}
				onAddToCart={(sel) => toast.success(`Added ${sel.quantity}× ${sel.sku} (${sel.price}) to cart`)}
				onToggleBookmark={onToggleSaved}
				bookmarked={saved}
			/>
		{:else}
			<ServiceDetail
				category="Consulting"
				badge="Verified Team"
				title="Design System Migration & Custom Theme Engineering"
				tagline="Move from fragmented CSS libraries to a unified @hiai-gg/hiai-ui + @hiai-gg/hiai-sdk foundation."
				rating={5.0}
				reviewCount={42}
				duration="1–2 weeks"
				deliveryMode="Remote / Async"
				sla="24h response SLA"
				tiers={SERVICE_TIERS}
				addons={SERVICE_ADDONS}
				processSteps={SERVICE_PROCESS}
				faq={[
					{ question: 'Will our brand look generic?', answer: 'No — we encode your unique color palette, font pair, density, radius, and surface style into orthogonal tokens.' },
					{ question: 'Can you keep domain-specific widgets?', answer: 'Yes — specialized canvases, maps, or trading widgets stay in your repo while sharing tokens, chrome, modals, and forms.' },
				]}
				onBook={(sel) => toast.success(`Booking requested: tier=${sel.tierId}, addons=${sel.addonIds.length}, total=$${(sel.totalCents / 100).toLocaleString()}`)}
			/>
		{/if}
	</div>

	<!-- 4. Absorbed Reference Style Kits -->
	<div id="reference-kits" class="scroll-mt-24 space-y-5 border-t border-border pt-6">
		<div class="flex flex-wrap items-center justify-between gap-2">
			<div class="space-y-0.5">
				<h3 class="text-base font-bold text-foreground">Reference Style Kits (Postcard · Color-Wall · Utility HUD)</h3>
				<p class="text-xs text-muted-foreground">Signature cross-project patterns absorbed into reusable OSS-clean components.</p>
			</div>
			<div class="flex flex-wrap gap-1.5">
				<Button size="sm" variant="outline" onclick={() => onApplyPreset('travel-postcard', 'editorial', 'travel', 'light')}>Postcard</Button>
				<Button size="sm" variant="outline" onclick={() => onApplyPreset('vermilion-editorial', 'brutal', 'modern', 'light')}>Color-Wall</Button>
				<Button size="sm" variant="outline" onclick={() => onApplyPreset('storybook-paper', 'material', 'storybook', 'light')}>Storybook</Button>
				<Button size="sm" variant="outline" onclick={onOpenSearch}>
					<Search class="mr-1 h-3.5 w-3.5" aria-hidden="true" />
					Search
				</Button>
				<Button size="sm" variant="outline" onclick={onOpenAgeGate}>AgeGate</Button>
				<Button size="sm" variant="outline" aria-pressed={showNoise} onclick={onToggleNoise}>
					{showNoise ? 'Hide Grain' : 'Film Grain'}
				</Button>
			</div>
		</div>

		<TicketPanel
			eyebrow="Postcard Dispatch · Ticket Pattern"
			title="Coastal Express Weekend"
			summary="Diagonal accent wash, italic condensed display headline, crisp ticket border & slanted parallelogram CTA button."
			meta={['Direct Route', 'Flexible Dates', 'Offline Maps']}
			ctaLabel="Explore Deals"
			onCta={() => toast.success('TicketPanel slanted CTA clicked!')}
		/>

		<div class="overflow-hidden rounded-[var(--radius-panel)] border border-border">
			<ColorWallTile
				variant="split-hero"
				meta="Drop 04 · Split Hero"
				title="LOUD & CLEAN"
				lead="50/50 high-contrast split with oversized display type and pill CTA that flips on hover."
				ctaLabel="Open Collection"
				onAction={() => toast.info('Opened color-wall collection')}
			/>
			<div class="grid grid-cols-2 lg:grid-cols-4">
				<ColorWallTile tone="orange" meta="01" title="Safety Orange" lead="Black ink contrast." ctaLabel="Try" onAction={() => onApplyPreset('solar-rave', 'brutal', 'modern', 'light')} />
				<ColorWallTile tone="lime" meta="02" title="Acid Lime" lead="Touch tiles, zero gaps." ctaLabel="Try" onAction={() => onApplyPreset('acid-cyber', 'brutal', 'modern', 'dark')} />
				<ColorWallTile tone="lilac" meta="03" title="Lilac Pop" lead="Swipe rail ready." ctaLabel="Try" onAction={() => onApplyPreset('toxic-violet', 'pop', 'modern', 'light')} />
				<ColorWallTile tone="mint" meta="04" title="Studio Mint" lead="Dual-mode safe." ctaLabel="Try" onAction={() => onApplyPreset('mint-canon', 'hiai', 'hiai', 'light')} />
			</div>
		</div>

		<TelemetryBar
			status="ECOSYSTEM READY"
			metrics={[
				{ label: 'Palettes', value: '38 (76 schemes)', tone: 'ok' },
				{ label: 'Styles', value: '8' },
				{ label: 'Fonts', value: '13' },
				{ label: 'Lark SVGs', value: '60', tone: 'ok' },
				{ label: 'Carousels', value: '4 components', tone: 'ok' },
			]}
		/>

		<AffiliateDisclosure variant="card" href={termsHref} linkLabel="Disclosure policy" />

		<ComparisonMatrix
			title="Format Comparison Matrix"
			subtitle="Accessible responsive comparison table with caption, sticky headers, and highlighted tier row."
			columns={['Format', 'Price', 'Turnaround', 'Best For']}
			rows={[
				{ label: 'Digital PDF (300 DPI)', values: ['$29', 'Instant', 'Last-minute gifts & home print'] },
				{ label: 'Hardcover Keepsake', values: ['$89', '4–6 business days', 'Birthdays, milestones & keepsakes'], highlight: true },
				{ label: 'Gift Bundle', values: ['$119', '4–5 business days', 'Complete unboxing with card'] },
			]}
		/>

		<div class="grid gap-4 lg:grid-cols-2">
			<FaqAccordion
				items={[
					{ question: 'Do all styles keep WCAG AA contrast?', answer: 'Yes — all 38 dual-mode palettes (76 schemes) pass automated contrast verification.' },
					{ question: 'Can ProductDetail and ServiceDetail open as modals?', answer: 'Yes — pass presentation="modal" and bind:open; both portal cleanly with focus trap & Escape close.' },
					{ question: 'Does CartDrawer close on Escape & backdrop click?', answer: 'Yes — it portals above sticky headers, locks scroll, and includes an explicit × close button.' },
				]}
			/>
			<NewsletterBanner
				eyebrow="Notes & Releases"
				title="Biweekly notes on UI craft & open-source tokens"
				description="Explicit GDPR/LGPD consent checkbox, inline validation, and zero spam."
				ctaLabel="Join List"
				privacyHref={privacyHref}
				onSubscribe={(p) => {
					toast.success(`Subscribed ${p.email}`);
				}}
			/>
		</div>
	</div>

	<!-- 5. Popular Landing Sections (./sections), Timeline & ArticleGrid (v1.9.0) -->
	<div id="landing-sections" class="scroll-mt-24 space-y-6 border-t border-border pt-6">
		<div class="space-y-1">
			<h3 class="text-base font-bold text-foreground">Popular Landing Sections (<code>./sections</code>), Timeline &amp; ArticleGrid</h3>
			<p class="text-xs text-muted-foreground">
				Drop-in, token-driven blocks for marketing pages, changelogs, and blogs across all 11 surface styles.
			</p>
		</div>

		<StatsSection
			title="Unified System Metrics"
			items={[
				{ value: '11', label: 'Surface Styles', hint: 'hiai through wire' },
				{ value: '38', label: 'Dual-Mode Palettes', hint: '76 WCAG AA schemes' },
				{ value: '7', label: 'Emoji Packs', hint: 'Lazy SVG catalogs' },
				{ value: '10', label: 'World Languages', hint: 'With Arabic RTL' },
			]}
		/>

		<FeatureGrid
			eyebrow="FeatureGrid"
			title="Built to replace fragmented UI kits"
			columns={3}
			items={[
				{ title: '4-Axis Tokens', description: 'Switch mode, style, palette, and font independently.', icon: Layers, badge: 'Core' },
				{ title: 'Zero Brand Lock-In', description: 'Strictly prop-driven, MIT-licensed components.', icon: ShieldCheck },
				{ title: 'SSR & Mobile First', description: 'Verified across 360px–1440px, RTL, and dark mode.', icon: Zap },
			]}
		/>

		<ProblemSolutionSection
			title="Before vs After Migration"
			problemTitle="Legacy Fragmented UI"
			solutionTitle="HiAi-UI v1.9.0"
			problems={[
				'48 hardcoded site themes drifting out of contrast',
				'Duplicate custom selects, sheets, and share bars',
				'Broken surface inheritance on popovers & drawers',
			]}
			solutions={[
				'11 bold styles × 38 verified WCAG AA palettes',
				'One-line SimpleSelect, 4-side Sheet, Auth & Sections',
				'Unified .hiai-surface / .hiai-popover-surface tokens',
			]}
		/>

		<PricingSection
			eyebrow="PricingSection"
			title="Simple OSS + Support Tiers"
			plans={[
				{
					id: 'oss',
					name: 'Open Source',
					price: '$0',
					period: '/ forever',
					description: 'Full MIT-licensed UI & SDK packages.',
					features: ['All 11 surface styles & 38 palettes', 'DocsMint TipTap v3 editor subpath', 'Zero-dep maps, charts & carousels'],
					ctaLabel: 'Install Free',
					onSelect: () => toast.info('bun add @hiai-gg/hiai-ui @hiai-gg/hiai-sdk'),
				},
				{
					id: 'team',
					name: 'Team Sprint',
					price: '$2,400',
					period: '/ 2 weeks',
					description: 'Guided migration & custom brand preset.',
					badge: 'Popular',
					highlighted: true,
					features: ['Legacy UI removal & audit', 'Custom palette & font pairing', 'CI a11y + RTL verification'],
					ctaLabel: 'Book Sprint',
					onSelect: () => toast.success('Requested Team Sprint demo'),
				},
			]}
		/>

		<Timeline
			kicker="Release Arc"
			heading="Timeline"
			indexLabel="v1.8 → v1.9"
			items={[
				{ id: 't1', period: 'v1.8.3', title: 'GeoBanner', body: 'Universal region & market prompt with SVG flags.' },
				{ id: 't2', period: 'v1.8.4', title: 'Surface Sync', body: 'Removed Tailwind cascade conflicts on overlays.' },
				{ id: 't3', period: 'v1.8.5', title: 'Glass Clarity', body: 'Tiered frosted opacity & crisp form backing.' },
				{ id: 't4', period: 'v1.9.0', title: 'Complete Kit', body: 'SEO, SimpleSelect, Chip, Sheet, Auth & Sections.', current: true },
			]}
		/>

		<ArticleGrid
			columns={3}
			articles={[
				{
					title: 'Unifying Four UI Packages into One',
					href: '#landing-sections',
					badge: 'Guide',
					date: '2026-12-26',
					author: 'HiAi',
					excerpt: 'How 4-axis semantic tokens replace dozens of hardcoded brand themes.',
				},
				{
					title: 'Accessible Liquid Glass Without Ghosting',
					href: '#controls',
					badge: 'Design',
					date: '2026-12-26',
					author: 'HiAi',
					excerpt: 'Balancing translucent aesthetics with crisp contrast over scrolled content.',
				},
				{
					title: 'Shipping Modular Subpath Kits',
					href: '#integration',
					badge: 'Architecture',
					date: '2026-12-26',
					author: 'HiAi',
					excerpt: 'Keeping root bundles tiny with dedicated ./auth, ./sections, and ./editor entries.',
				},
			]}
		/>

		<CtaSection
			eyebrow="CtaSection"
			title="Ready to migrate onto HiAi-UI v1.9.0?"
			subtitle="Drop legacy UI wrappers and build with consistent tokens, accessible primitives, and modular sections."
			primaryCta={{ label: 'View Integration', href: '#integration' }}
			secondaryCta={{ label: 'Copy Install', onclick: () => toast.success('bun add @hiai-gg/hiai-ui@1.9.0') }}
		/>
	</div>
</section>

<ProductDetail
	presentation="modal"
	bind:open={productModalOpen}
	title="HiAi-UI Studio Bundle"
	subtitle="Quick modal preview with MediaCarousel gallery, variants & quantity stepper."
	badge="Modal Mode"
	price="$49"
	compareAtPrice="$79"
	rating={4.9}
	reviewCount={128}
	media={DETAIL_MEDIA}
	variants={DETAIL_VARIANTS}
	sizes={['MIT Source', 'Full Bundle']}
	description="Same component works as a full page view or a portaled focus-trapped quick-view modal."
	onAddToCart={(sel) => {
		productModalOpen = false;
		toast.success(`Added ${sel.quantity}× ${sel.sku} to cart`);
	}}
/>

<ServiceDetail
	presentation="modal"
	bind:open={serviceModalOpen}
	category="Consulting"
	badge="Modal Mode"
	title="Migration Sprint Package"
	tagline="Interactive tier selection & live add-on pricing inside a focus-trapped modal."
	tiers={SERVICE_TIERS}
	addons={SERVICE_ADDONS}
	onBook={(sel) => {
		serviceModalOpen = false;
		toast.success(`Requested ${sel.tierId} ($${(sel.totalCents / 100).toLocaleString()})`);
	}}
/>
