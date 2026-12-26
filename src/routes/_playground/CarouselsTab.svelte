<script lang="ts">
	import { toast } from 'svelte-sonner';
	import {
		Home,
		Layers,
		Sparkles,
		ShoppingBag,
		Film,
		Cpu,
		Palette,
		Globe,
	} from 'lucide-svelte';
	import {
		Carousel,
		MediaCarousel,
		CarouselMenu,
		CarouselPagination,
		type MediaCarouselSlide,
		type CarouselMenuItem,
		type CarouselPaginationVariant,
	} from '../../carousel/index.js';
	import { Button } from '../../components/ui/button/index.js';

	let mediaIdx = $state(0);
	let mediaPagination = $state<CarouselPaginationVariant>('thumbs');
	let quoteIdx = $state(0);
	let peekIdx = $state(0);
	let menuDemoId = $state('featured');
	let menuVariant = $state<'pills' | 'underline' | 'cards' | 'segmented'>('pills');
	let standalonePageIdx = $state(1);

	const MEDIA_SLIDES: ReadonlyArray<MediaCarouselSlide> = [
		{
			id: 'photo-glass',
			kind: 'image',
			badge: 'Photo · Lightbox',
			title: 'Liquid Glass Architecture',
			subtitle: 'Click the expand icon (top-right) or swipe sideways for full-screen Lightbox with keyboard arrows.',
			caption: 'Theme-reactive visual gallery — works with any high-res <img> src or gradient art.',
			gradient: 'linear-gradient(135deg, #0f172a 0%, #0d9488 55%, #38bdf8 100%)',
		},
		{
			id: 'video-reel',
			kind: 'video',
			badge: 'Video Slide',
			title: 'Embedded VideoShowcase Reel',
			subtitle: 'Drop any MP4/WebM src for native video playback, or use the offline Canvas 2D reel.',
			gradient: 'linear-gradient(135deg, #1e1b4b 0%, #6d28d9 100%)',
		},
		{
			id: 'quote-design',
			kind: 'quote',
			badge: 'Text · Quote',
			quote: 'One orthogonal 4-axis token contract replaced four drifting UI libraries and made every product ship faster without losing its personality.',
			author: 'Design Systems Lead',
			role: 'HiAi-UI Core Team',
		},
		{
			id: 'card-kit',
			kind: 'card',
			badge: 'Universal Card',
			title: 'Any Snippet or Component',
			subtitle: 'Drop arbitrary Svelte snippets, product cards, pricing tiers, docs slides, or embeds directly into <Carousel>.',
			bullets: [
				'Native CSS scroll-snap + axis-only overscroll-behavior',
				'RTL-aware ArrowLeft / ArrowRight / Home / End keys',
				'Desktop drag-to-scroll without swallowing clicks',
				'Polite aria-live slide announcement after scroll settles',
			],
			ctaLabel: 'Copy import path',
			onCta: () => toast.success("import { Carousel, MediaCarousel, CarouselMenu } from '@hiai-gg/hiai-ui/carousel'"),
		},
		{
			id: 'photo-cyber',
			kind: 'image',
			badge: 'Photo · Color',
			title: 'High-Contrast Gen-Z Palettes',
			subtitle: '38 WCAG AA dual-mode palettes (76 schemes) tested automatically for readability.',
			gradient: 'linear-gradient(135deg, #18181b 0%, #be123c 50%, #f59e0b 100%)',
		},
	];

	const TEXT_QUOTES = [
		{
			tag: 'DocsMint',
			quote: 'The extracted TipTap editor stays completely lazy while syncing emoji collections live between the toolbar and inline document nodes.',
			author: 'Editorial Team',
		},
		{
			tag: 'Accessibility',
			quote: 'Every pagination dot has a >=28px padded hit target, non-color active shape change, and focus redirection on finite edges.',
			author: 'QA Audit',
		},
		{
			tag: 'Mobile',
			quote: 'Pointer swipe works identically on iOS Safari, Android Chrome, and desktop trackpads without hijacking vertical page scroll.',
			author: 'Mobile Core',
		},
		{
			tag: 'i18n · RTL',
			quote: 'Switch to Arabic and arrow keys, chevrons, and horizontal carousel flow automatically mirror for native right-to-left ergonomics.',
			author: 'Localization Lead',
		},
	] as const;

	const MENU_DEMO_ITEMS: ReadonlyArray<CarouselMenuItem> = [
		{ id: 'featured', label: 'Featured', subtitle: 'Curated picks', icon: Sparkles, count: 12 },
		{ id: 'ui', label: 'Core UI', subtitle: 'Buttons, forms, dialogs', icon: Layers, count: 28 },
		{ id: 'themes', label: 'Styles & Color', subtitle: '11 styles · 38 palettes', icon: Palette, badge: 'NEW' },
		{ id: 'media', label: 'Photo & Video', subtitle: 'Carousels & players', icon: Film, count: 6 },
		{ id: 'shop', label: 'Shop & Services', subtitle: 'Cards & full views', icon: ShoppingBag, count: 8 },
		{ id: 'i18n', label: 'Global & RTL', subtitle: '10 langs · 24 flags', icon: Globe, count: 24 },
		{ id: 'api', label: 'AI & MCP', subtitle: 'Tokens & rules', icon: Cpu },
		{ id: 'home', label: 'Overview', subtitle: 'Quick start', icon: Home },
	];

	const CARD_SLIDES = [
		{ badge: '01 · Photo', title: 'Gallery + Lightbox', desc: 'Thumbnails strip, fullscreen modal, ArrowLeft/Right & swipe gestures.', grad: 'linear-gradient(135deg, #0d9488 0%, #0284c7 100%)' },
		{ badge: '02 · Video', title: 'Mixed Video Slides', desc: 'Auto-pauses offscreen clips with native <video> or offline VideoShowcase.', grad: 'linear-gradient(135deg, #4f46e5 0%, #9333ea 100%)' },
		{ badge: '03 · Text', title: 'Editorial Quotes', desc: 'Clean testimonial & changelog slide formatting with zero bloat.', grad: 'linear-gradient(135deg, #e11d48 0%, #f97316 100%)' },
		{ badge: '04 · Peek', title: 'Peek Rail Layout', desc: 'Shows next slide edge for strong mobile swipe affordance.', grad: 'linear-gradient(135deg, #16a34a 0%, #0d9488 100%)' },
		{ badge: '05 · Loop', title: 'Keyboard Loop', desc: 'Arrow keys wrap cleanly when loop=true, or redirect focus when finite.', grad: 'linear-gradient(135deg, #0f172a 0%, #475569 100%)' },
	] as const;
</script>

<section id="carousels" class="scroll-mt-24 space-y-8">
	<!-- Header -->
	<div class="flex flex-wrap items-end justify-between gap-3">
		<div class="space-y-1">
			<h2 class="text-xl font-bold text-foreground sm:text-2xl">Universal Carousels &amp; Carousel Menus</h2>
			<p class="max-w-2xl text-xs text-muted-foreground sm:text-sm">
				Swipe-ready, keyboard-accessible, RTL-aware scroll-snap carousels for photos, videos, quotes, cards, and scrollable navigation menus.
			</p>
		</div>
		<span class="rounded-full bg-accent px-3 py-1 font-mono text-[11px] font-semibold text-accent-foreground">
			@hiai-gg/hiai-ui/carousel
		</span>
	</div>

	<!-- 1. Multi-modal MediaCarousel (Photo / Video / Quote / Card + Lightbox) -->
	<div class="hiai-surface space-y-4 p-4 sm:p-6" data-slot="card">
		<div class="flex flex-wrap items-center justify-between gap-2">
			<div>
				<h3 class="text-base font-bold text-foreground">1. MediaCarousel (Photos, Video, Text Quotes &amp; Cards)</h3>
				<p class="text-xs text-muted-foreground">Try swiping, dragging, pressing Arrow keys, or clicking the fullscreen Lightbox icon on photo slides.</p>
			</div>
			<div class="flex flex-wrap items-center gap-1 rounded-[var(--radius-control)] border border-border bg-muted/50 p-1 text-xs" role="group" aria-label="Pagination style">
				{#each ['thumbs', 'dots', 'bars', 'fraction', 'numbers'] as pv (pv)}
					<button
						type="button"
						aria-pressed={mediaPagination === pv}
						onclick={() => (mediaPagination = pv as CarouselPaginationVariant)}
						class="rounded-[var(--radius-control)] px-2.5 py-1 font-medium capitalize transition-colors {mediaPagination === pv ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}"
					>{pv}</button>
				{/each}
			</div>
		</div>

		<MediaCarousel
			slides={MEDIA_SLIDES}
			bind:index={mediaIdx}
			loop={true}
			autoplay={4500}
			slideEffect="scale"
			pagination={mediaPagination}
			controls="overlay"
			lightbox={true}
			aspectClass="aspect-[16/8] sm:aspect-[16/7]"
			ariaLabel="Mixed media showcase carousel"
		/>
	</div>

	<!-- 2. CarouselMenu (4 variants) -->
	<div class="hiai-surface space-y-4 p-4 sm:p-6" data-slot="card">
		<div class="flex flex-wrap items-center justify-between gap-2">
			<div>
				<h3 class="text-base font-bold text-foreground">2. CarouselMenu (Scrollable Menu / Tab Switcher)</h3>
				<p class="text-xs text-muted-foreground">Dynamic edge fades, auto-appearing overflow arrows, RTL roving tabindex, and auto-centering without scrolling the page.</p>
			</div>
			<div class="flex flex-wrap gap-1 rounded-[var(--radius-control)] border border-border bg-muted/50 p-1 text-xs" role="group" aria-label="Menu variant">
				{#each ['pills', 'underline', 'cards', 'segmented'] as mv (mv)}
					<button
						type="button"
						aria-pressed={menuVariant === mv}
						onclick={() => (menuVariant = mv as 'pills' | 'underline' | 'cards' | 'segmented')}
						class="rounded-[var(--radius-control)] px-2.5 py-1 font-medium capitalize transition-colors {menuVariant === mv ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}"
					>{mv}</button>
				{/each}
			</div>
		</div>

		<CarouselMenu
			items={MENU_DEMO_ITEMS}
			bind:activeId={menuDemoId}
			variant={menuVariant}
			mode="tabs"
			ariaLabel="Carousel menu demo"
		/>

		<div class="flex items-center justify-between rounded-[var(--radius-control)] border border-border bg-muted/35 px-3.5 py-2 text-xs text-muted-foreground">
			<span>Active selection: <strong class="text-foreground">{MENU_DEMO_ITEMS.find((i) => i.id === menuDemoId)?.label}</strong></span>
			<span>Use <kbd class="rounded border border-border bg-card px-1 font-mono text-[10px]">←</kbd> <kbd class="rounded border border-border bg-card px-1 font-mono text-[10px]">→</kbd> <kbd class="rounded border border-border bg-card px-1 font-mono text-[10px]">Home</kbd> <kbd class="rounded border border-border bg-card px-1 font-mono text-[10px]">End</kbd></span>
		</div>
	</div>

	<!-- 3. Peek Text Quote Carousel + Multi-card Rail -->
	<div class="grid gap-4 lg:grid-cols-12">
		<div class="hiai-surface space-y-3 p-4 sm:p-5 lg:col-span-5" data-slot="card">
			<div class="flex items-center justify-between gap-2">
				<h3 class="text-sm font-bold text-foreground">3. Text / Quote Carousel</h3>
				<span class="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">Autoplay Loop · Pause/Play</span>
			</div>
			<Carousel
				items={TEXT_QUOTES}
				bind:index={quoteIdx}
				loop={true}
				autoplay={5000}
				controls="header"
				pagination="bars"
				ariaLabel="Quotes carousel"
			>
				{#snippet slide(q)}
					<div class="flex min-h-[168px] flex-col justify-between gap-3 rounded-[var(--radius-card)] border border-border bg-muted/30 p-5">
						<span class="w-fit rounded-full bg-accent px-2.5 py-0.5 text-[10px] font-bold uppercase text-accent-foreground">{q.tag}</span>
						<p class="text-sm leading-relaxed text-foreground">“{q.quote}”</p>
						<div class="text-xs font-semibold text-muted-foreground">— {q.author}</div>
					</div>
				{/snippet}
			</Carousel>
		</div>

		<div class="hiai-surface space-y-3 p-4 sm:p-5 lg:col-span-7" data-slot="card">
			<div class="flex items-center justify-between gap-2">
				<h3 class="text-sm font-bold text-foreground">4. Multi-Card Rail (`layout="cards"`)</h3>
				<span class="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">Circular · Depth FX</span>
			</div>
			<Carousel
				items={CARD_SLIDES}
				bind:index={peekIdx}
				layout="cards"
				visibleSlides={2}
				controls="bottom"
				pagination="fraction"
				loop={true}
				autoplay={4000}
				slideEffect="depth"
				ariaLabel="Feature cards carousel"
			>
				{#snippet slide(c)}
					<div class="flex h-full min-h-[168px] flex-col justify-between rounded-[var(--radius-card)] p-5 text-white" style="background: {c.grad};">
						<span class="w-fit rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm">
							{c.badge}
						</span>
						<div class="space-y-1">
							<h4 class="text-base font-extrabold">{c.title}</h4>
							<p class="text-xs text-white/85">{c.desc}</p>
						</div>
					</div>
				{/snippet}
			</Carousel>
		</div>
	</div>

	<!-- 4. All 5 CarouselPagination variants side by side -->
	<div class="hiai-surface space-y-4 p-4 sm:p-6" data-slot="card">
		<div class="flex flex-wrap items-center justify-between gap-2">
			<h3 class="text-sm font-bold text-foreground">5. Standalone CarouselPagination (All 5 Variants)</h3>
			<Button size="sm" variant="outline" onclick={() => (standalonePageIdx = (standalonePageIdx + 1) % 5)}>
				Step Slide ({standalonePageIdx + 1} / 5)
			</Button>
		</div>
		<div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
			{#each ['dots', 'bars', 'fraction', 'numbers'] as pv (pv)}
				<div class="flex flex-col items-center justify-center gap-2 rounded-[var(--radius-control)] border border-border bg-muted/30 p-4">
					<span class="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{pv}</span>
					<CarouselPagination
						total={5}
						activeIndex={standalonePageIdx}
						variant={pv as CarouselPaginationVariant}
						onSelect={(i) => (standalonePageIdx = i)}
					/>
				</div>
			{/each}
		</div>
	</div>
</section>
