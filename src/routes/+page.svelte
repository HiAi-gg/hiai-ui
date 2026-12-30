<script lang="ts">
	import { onMount } from 'svelte';
	import { base } from '$app/paths';
	import { toast } from 'svelte-sonner';
	import {
		Home,
		Layers,
		Sparkles,
		ShoppingBag,
		Newspaper,
		Flag as FlagIcon,
		ArrowLeft,
		ArrowRight,
		Check,
		FileText,
		Cpu,
		Film,
		LayoutGrid,
		List,
		GalleryHorizontalEnd,
		Smartphone,
		Scale,
		Map as MapIcon,
		TextCursorInput,
		PanelTop,
		ExternalLink,
		BookOpen,
		Copy,
	} from 'lucide-svelte';
	import { ThemeModeToggle, ThemeCustomizer, getThemeContext, type ThemeStyleId } from '../theme/index.js';
	import { MobileBottomDock, BottomSheet, MobileDrawer, type MobileDockItem, type MobileDrawerVariant } from '../mobile/index.js';
	import {
		FloatingDock,
		FloatingContacts,
		ScrollToTop,
		CompareTray,
		FeedbackWindow,
		AiAssistantWindow,
		type CompareItem,
		type WindowPresentationMode,
		type AiAssistantReply,
	} from '../floating/index.js';
	import {
		BUILTIN_EMOJI_PACK_META,
		loadEmojiPack,
		type EmojiPackMeta,
	} from '../emoji/index.js';
	import {
		Flag,
		TOP_WORLD_LANGUAGES,
		getLanguageDir,
		type WorldLocaleCode,
		type FlagShape,
		type FlagFinish,
	} from '../flags/index.js';
	import { HiAiUiLogo } from '../icons/index.js';
	import { Carousel, CarouselMenu, type CarouselMenuItem } from '../carousel/index.js';
	import { ProductCard, ServiceCard, CartDrawer, type CartDrawerItem } from '../commerce/index.js';
	import { TelemetryBar } from '../content/index.js';
	import {
		ReadingProgress,
		LanguageSelector,
		CookieConsentBanner,
		SeoHead,
		SearchModal,
		KeyboardShortcutsModal,
		AgeGate,
		HeaderNav,
		type HeaderNavItem,
		type ShortcutGroup,
	} from '../chrome/index.js';
	import FontHead from '../components/theme/FontHead.svelte';
	import { MeshBackdrop, NoiseOverlay } from '../fx/index.js';
	import Breadcrumbs from '../components/ui/navigation/Breadcrumbs.svelte';
	import SearchBar from '../components/SearchBar.svelte';
	import { ParallaxBand, Reveal, ScrollScene } from '../motion/index.js';
	import { Button } from '../components/ui/button/index.js';
	import { Input } from '../components/ui/input/index.js';
	import { Field } from '../components/ui/field/index.js';
	import {
		Dialog,
		DialogContent,
		DialogHeader,
		DialogTitle,
		DialogDescription,
		DialogFooter,
	} from '../components/ui/dialog/index.js';
	import { ConfirmDialog } from '../components/ui/confirm-dialog/index.js';
	import { registerShortcuts } from '../lib/interactions/keyboard.js';

	import CarouselsTab from './_playground/CarouselsTab.svelte';
	import CommerceTab from './_playground/CommerceTab.svelte';
	import EditorTab from './_playground/EditorTab.svelte';
	import ControlsTab from './_playground/ControlsTab.svelte';
	import NavigationTab from './_playground/NavigationTab.svelte';
	import MotionMediaTab from './_playground/MotionMediaTab.svelte';
	import EmojiFlagsTab from './_playground/EmojiFlagsTab.svelte';
	import LegalApiTab from './_playground/LegalApiTab.svelte';
	import MapDataTab from './_playground/MapDataTab.svelte';
	import StudioKitsTab from './_playground/StudioKitsTab.svelte';

	const theme = getThemeContext();

	type WorkspaceId =
		| 'overview'
		| 'studio-kits'
		| 'carousels'
		| 'map-data'
		| 'commerce'
		| 'editor'
		| 'controls'
		| 'navigation'
		| 'motion-media'
		| 'emoji-flags'
		| 'legal-api';

	const WORKSPACE_ORDER: ReadonlyArray<WorkspaceId> = [
		'overview',
		'studio-kits',
		'carousels',
		'map-data',
		'commerce',
		'editor',
		'controls',
		'navigation',
		'motion-media',
		'emoji-flags',
		'legal-api',
	];

	const HASH_TO_WORKSPACE: Readonly<Record<string, WorkspaceId>> = {
		overview: 'overview',
		'studio-kits': 'studio-kits',
		studio: 'studio-kits',
		discover: 'studio-kits',
		hotspot: 'studio-kits',
		directory: 'studio-kits',
		travel: 'studio-kits',
		carousels: 'carousels',
		map: 'map-data',
		'map-data': 'map-data',
		charts: 'map-data',
		commerce: 'commerce',
		'reference-kits': 'commerce',
		editor: 'editor',
		editorial: 'editor',
		controls: 'controls',
		navigation: 'navigation',
		'contacts-ai': 'navigation',
		'motion-media': 'motion-media',
		'emoji-flags': 'emoji-flags',
		'emoji-showcase': 'emoji-flags',
		'flags-showcase': 'emoji-flags',
		'legal-api': 'legal-api',
		'legal-cookies': 'legal-api',
		integration: 'legal-api',
	};

	let activeWorkspace = $state<WorkspaceId>('overview');
	let showAllSections = $state(false);

	// Interactive chrome & overlays state
	let drawerOpen = $state(false);
	let drawerSide = $state<'left' | 'right'>('left');
	let drawerVariant = $state<MobileDrawerVariant>('auto');
	let sheetOpen = $state(false);
	let compareOpen = $state(false);
	let previewDockOnDesktop = $state(false);
	let dockVariant = $state<'scrollable' | 'bar' | 'floating-icons'>('scrollable');
	let dockDismissed = $state(false);
	let floatingLayout = $state<'split' | 'right' | 'left'>('split');
	let flagShape = $state<FlagShape>('round');
	let flagFinish = $state<FlagFinish>('flat');
	let locale = $state<WorldLocaleCode>('en');
	let saved = $state(false);
	let compareItems = $state<CompareItem[]>([]);

	// Emoji packs (shared between Emoji showcase, ThemeCustomizer & DocsMint Editor!)
	let activeEmojiPack = $state('sensa');
	let loadedPacks = $state<Record<string, EmojiPackMeta>>({});
	let emojiLoading = $state(false);
	let copiedEmoji = $state<string | null>(null);

	$effect(() => {
		const ctxPack = theme?.emojiSet;
		if (ctxPack && ctxPack !== activeEmojiPack) {
			activeEmojiPack = ctxPack;
			if (ctxPack !== 'native' && !loadedPacks[ctxPack]) {
				void loadEmojiPack(ctxPack).then((meta) => {
					if (meta) loadedPacks = { ...loadedPacks, [ctxPack]: meta };
				});
			}
		}
	});

	// Modals & windows
	let dialogOpen = $state(false);
	let confirmPublishOpen = $state(false);
	let confirmDeleteOpen = $state(false);
	let confirmBusy = $state(false);
	let feedbackOpen = $state(false);
	let feedbackMode = $state<WindowPresentationMode>('popover');
	let feedbackVariant = $state<'default' | 'compact' | 'glass'>('default');
	let aiOpen = $state(false);
	let aiMode = $state<WindowPresentationMode>('popover');
	let cookieBannerOpen = $state(false);
	let cookieBannerVariant = $state<'floating' | 'bar' | 'card'>('floating');
	let cartOpen = $state(false);
	let searchOpen = $state(false);
	let headerSearchMode = $state<'modal' | 'inline'>('modal');
	let headerInlineQuery = $state('');
	let shortcutsOpen = $state(false);
	let ageGateOpen = $state(false);
	let showNoise = $state(false);

	const DESKTOP_NAV_ITEMS: ReadonlyArray<HeaderNavItem> = $derived([
		{
			id: 'explore',
			label: 'Explore',
			align: 'start',
			groups: [
				{
					title: 'Core Kits',
					items: [
						{ label: 'Studio & Hotspot', description: 'ThemeScope, SortableList & photo pins', onSelect: () => goToWorkspace('studio-kits') },
						{ label: 'Carousels', description: 'Autoplay, lightbox & swipe rails', onSelect: () => goToWorkspace('carousels') },
						{ label: 'Map, Globe & Charts', description: 'Equal Earth, 3D Globe & SVG charts', onSelect: () => goToWorkspace('map-data') },
						{ label: 'Products & Services', description: 'Storefront cards, details & cart', onSelect: () => goToWorkspace('commerce') },
					],
				},
				{
					title: 'Resources & Legal',
					items: [
						{ label: 'DocsMint Editor', description: 'TipTap v3.35 with emoji sync', onSelect: () => goToWorkspace('editor') },
						{ label: 'Mobile & AI Windows', description: 'Bottom dock, drawer & chat modes', onSelect: () => goToWorkspace('navigation') },
						{ label: 'Legal Center', description: 'Privacy, Terms & Cookie tabs', href: `${base}/legal` },
						{ label: 'npm · @hiai-gg/hiai-ui', description: 'Package registry & versions', href: 'https://www.npmjs.com/package/@hiai-gg/hiai-ui', external: true },
					],
				},
			],
		},
	]);

	function handleInlineHeaderSearch(raw: string) {
		const q = raw.trim().toLowerCase();
		if (!q) return;
		const hit = WORKSPACE_CARDS.find(
			(w) => w.title.toLowerCase().includes(q) || w.desc.toLowerCase().includes(q) || w.id.toLowerCase().includes(q),
		);
		if (hit) {
			goToWorkspace(hit.id);
			toast.success(`Opened ${hit.title}`);
		} else {
			toast.info(`Filtered for "${raw.trim()}"`);
		}
	}

	let cartItems = $state<CartDrawerItem[]>([
		{
			id: 'ed-digital',
			name: 'Core Design Kit (MIT)',
			variant: 'Svelte 5 + Tailwind v4',
			priceCents: 4900,
			quantity: 1,
			badge: 'Instant',
			badgeTone: 'periwinkle',
		},
		{
			id: 'ed-editor',
			name: 'DocsMint Editor Pack',
			variant: 'TipTap v3.35 + Emoji Sync',
			priceCents: 8900,
			quantity: 1,
			badge: 'Bundle',
			badgeTone: 'mint',
		},
	]);

	// Lazy DocsMint.com TipTap Editor
	const INITIAL_DOC_MD = `# HiAi-UI & DocsMint.com Editor

Write cleanly with **bold**, *italic*, \`inline code\`, links like [DocsMint.com](https://docsmint.com), and structured blocks.

- 4-axis theming across 11 styles, 38 palettes (76 schemes), and 13 font presets
- 10 world languages with automatic **RTL** for Arabic
- Emoji picker & inline nodes synced to your active emoji collection (including **Lark 60** from [Lark.Tours](https://lark.tours))

> Click the sticker icon in the toolbar to insert emojis from the currently selected pack!
`;

	type EditorModule = typeof import('../editor.js');
	let editorMod = $state<EditorModule | null>(null);
	let editorError = $state<string | null>(null);
	let editorMode = $state<'visual' | 'markdown' | 'json'>('visual');
	let editorMarkdown = $state(INITIAL_DOC_MD);
	let editorJson = $state<object>({ type: 'doc', content: [] });
	const editorWordCount = $derived(editorMarkdown.trim().split(/\s+/).filter(Boolean).length);

	const UI_COPY: Readonly<Partial<Record<WorldLocaleCode, { back: string; title: string; subtitle: string; lang: string; nav: string }>>> = {
		en: {
			back: 'hiai.gg',
			title: 'HiAi-UI',
			subtitle: 'Unified Svelte 5 design system: Studio/Discover/Hotspot/Directory/Travel kits, carousels, products & services, synced DocsMint.com editor, 11 styles, and 38 WCAG AA palettes.',
			lang: 'Language',
			nav: 'Navigation',
		},
		pt: {
			back: 'hiai.gg',
			title: 'HiAi-UI',
			subtitle: 'Sistema de design Svelte 5 unificado: kits Studio/Discover/Hotspot/Directory/Travel, carrosséis, produtos e serviços, editor DocsMint.com sincronizado, 11 estilos e 38 paletas WCAG AA.',
			lang: 'Idioma',
			nav: 'Navegação',
		},
		ru: {
			back: 'hiai.gg',
			title: 'HiAi-UI',
			subtitle: 'Единая дизайн-система на Svelte 5: киты Studio/Discover/Hotspot/Directory/Travel, карусели, карточки и страницы товаров/услуг, редактор DocsMint.com с синхронными эмодзи, 11 стилей и 38 палитр WCAG AA.',
			lang: 'Язык',
			nav: 'Навигация',
		},
		es: {
			back: 'hiai.gg',
			title: 'HiAi-UI',
			subtitle: 'Sistema de diseño Svelte 5 unificado: kits Studio/Discover/Hotspot/Directory/Travel, carruseles, productos y servicios, editor DocsMint.com sincronizado, 11 estilos y 38 paletas WCAG AA.',
			lang: 'Idioma',
			nav: 'Navegación',
		},
		fr: {
			back: 'hiai.gg',
			title: 'HiAi-UI',
			subtitle: 'Système de design Svelte 5 unifié : kits Studio/Discover/Hotspot/Directory/Travel, carrousels, produits et services, éditeur DocsMint.com synchronisé, 11 styles et 38 palettes WCAG AA.',
			lang: 'Langue',
			nav: 'Navigation',
		},
		ar: {
			back: 'hiai.gg',
			title: 'HiAi-UI',
			subtitle: 'نظام تصميم Svelte 5 موحّد: حزم Studio/Discover/Hotspot/Directory/Travel، شرائح عرض، منتجات وخدمات، محرر DocsMint.com متزامن، 11 نمطاً و38 لوحة ألوان متباينة.',
			lang: 'اللغة',
			nav: 'التنقل',
		},
	};

	const t = $derived(UI_COPY[locale] ?? UI_COPY.en!);
	const isRtl = $derived(getLanguageDir(locale) === 'rtl');
	const needsScriptFont = $derived(['zh', 'hi', 'ar', 'bn'].includes(locale));
	const activeFabCorner = $derived<'bottom-left' | 'bottom-right'>(floatingLayout === 'right' ? 'bottom-right' : 'bottom-left');
	const totalCartCount = $derived(cartItems.reduce((s, i) => s + i.quantity, 0));

	const WORKSPACE_ITEMS = $derived<CarouselMenuItem[]>([
		{ id: 'overview', label: 'Overview', icon: Home },
		{ id: 'studio-kits', label: 'Studio Kits', icon: LayoutGrid, badge: 'v1.8' },
		{ id: 'carousels', label: 'Carousels', icon: GalleryHorizontalEnd },
		{ id: 'map-data', label: 'Map & Data', icon: MapIcon },
		{ id: 'commerce', label: 'Products & Services', icon: ShoppingBag, badge: compareItems.length || undefined },
		{ id: 'editor', label: 'Editor', icon: Newspaper },
		{ id: 'controls', label: 'Forms & Overlays', icon: Layers },
		{ id: 'navigation', label: 'Mobile & AI', icon: Smartphone },
		{ id: 'motion-media', label: 'Motion & Media', icon: Film },
		{ id: 'emoji-flags', label: 'Emoji & Flags', icon: Sparkles, count: 7 },
		{ id: 'legal-api', label: 'Legal & API', icon: Scale },
	]);

	const WORKSPACE_CARDS = [
		{ id: 'studio-kits' as WorkspaceId, icon: LayoutGrid, title: 'Studio & App Kits', desc: 'ThemeScope isolation, HotspotImage, SortableList, Discover, Directory & Travel Agency kits.' },
		{ id: 'carousels' as WorkspaceId, icon: GalleryHorizontalEnd, title: 'Carousels & Menus', desc: 'Photo, video, quote & card carousels, lightbox, 5 pagination styles, and 4 scrollable menu bars.' },
		{ id: 'map-data' as WorkspaceId, icon: MapIcon, title: 'Map, Globe & Charts', desc: 'Equal Earth, 3D Globe, Mercator, geodesic routes, Sparkline/Bar/Donut charts, Calendar, Dropzone & SplitPane.' },
		{ id: 'commerce' as WorkspaceId, icon: ShoppingBag, title: 'Products & Services', desc: 'ProductCard, ServiceCard, full ProductDetail & ServiceDetail, CartDrawer, Matrix & Style Kits.' },
		{ id: 'editor' as WorkspaceId, icon: Newspaper, title: 'DocsMint.com Editor', desc: 'Visual, Markdown & JSON editor with live emoji pack switching and inline vector emoji nodes.' },
		{ id: 'controls' as WorkspaceId, icon: Layers, title: 'Forms & Overlays', desc: 'Validated Bits UI forms, Select, Combobox, Dialog, ConfirmDialog, SearchModal & Shortcuts.' },
		{ id: 'navigation' as WorkspaceId, icon: Smartphone, title: 'Mobile & Floating AI', desc: 'BottomDock (3 variants), swipeable Drawer & BottomSheet, Contacts, Feedback & AI windows.' },
		{ id: 'motion-media' as WorkspaceId, icon: Film, title: 'Motion & Media FX', desc: 'ParallaxBand, Tilt3dCard, MarqueeStrip, NoiseOverlay, VideoShowcase & AudioPlayer.' },
		{ id: 'emoji-flags' as WorkspaceId, icon: Sparkles, title: 'Emoji (7) & Flags (24)', desc: 'Own-style pack icons, 60 unified Lark stickers (Lark.Tours), shaped & glass SVG flags.' },
		{ id: 'legal-api' as WorkspaceId, icon: Cpu, title: 'Legal & AI / MCP API', desc: 'Synced cookie banner, 3-tab LegalTabs, Gemini/Claude/ChatGPT/MCP specs & W3C tokens.' },
	] as const;

	const MOOD_PRESETS: ReadonlyArray<{
		label: string;
		palette: string;
		style: 'hiai' | 'glass' | 'material' | 'minimal' | 'brutal' | 'editorial' | 'cyber' | 'pop' | 'chamfer' | 'clay' | 'wire';
		font: 'hiai' | 'travel' | 'storybook' | 'modern';
		mode: 'light' | 'dark';
		swatch: string;
	}> = [
		{ label: 'HiAi Canon', palette: 'mint-canon', style: 'hiai', font: 'hiai', mode: 'light', swatch: '#127d77' },
		{ label: 'Mech Chamfer', palette: 'cobalt-pro', style: 'chamfer', font: 'modern', mode: 'dark', swatch: '#38bdf8' },
		{ label: 'Clay Morph', palette: 'lavender-mist', style: 'clay', font: 'modern', mode: 'light', swatch: '#8b5cf6' },
		{ label: 'Blueprint Wire', palette: 'monochrome', style: 'wire', font: 'modern', mode: 'light', swatch: '#18181b' },
		{ label: 'Liquid Glass', palette: 'cobalt-pro', style: 'glass', font: 'modern', mode: 'light', swatch: '#2563eb' },
		{ label: 'Cyber Neon', palette: 'acid-cyber', style: 'cyber', font: 'modern', mode: 'dark', swatch: '#84cc16' },
		{ label: 'Pop 3D', palette: 'hyper-bubblegum', style: 'pop', font: 'modern', mode: 'light', swatch: '#ec4899' },
		{ label: 'Brutal', palette: 'vermilion-editorial', style: 'brutal', font: 'modern', mode: 'light', swatch: '#e11d48' },
		{ label: 'Postcard', palette: 'travel-postcard', style: 'editorial', font: 'travel', mode: 'light', swatch: '#0284c7' },
	];

	const MINI_OVERVIEW_SLIDES = [
		{ tag: 'Carousels', title: 'Universal scroll-snap slides', desc: 'Photos, videos, quotes & cards — swipe or press arrows.', grad: 'linear-gradient(135deg, #0d9488 0%, #0284c7 100%)' },
		{ tag: 'Commerce', title: 'Full Product & Service Views', desc: 'Galleries, variants, tier calculators & live add-ons.', grad: 'linear-gradient(135deg, #4f46e5 0%, #9333ea 100%)' },
		{ tag: 'Editor', title: 'Synced Emoji Packs in DocsMint', desc: 'Switch pack once — toolbar & inline nodes update live.', grad: 'linear-gradient(135deg, #e11d48 0%, #f59e0b 100%)' },
	] as const;

	const SHORTCUT_GROUPS: ReadonlyArray<ShortcutGroup> = [
		{
			title: 'Workspace Navigation',
			icon: 'keyboard',
			items: [
				{ keys: ['⌘', 'K'], description: 'Open instant search modal' },
				{ keys: ['?'], description: 'Open shortcuts & gestures guide' },
				{ keys: ['Alt', '1–9'], description: 'Jump directly to workspace tab' },
				{ keys: ['['], description: 'Previous workspace tab' },
				{ keys: [']'], description: 'Next workspace tab' },
				{ keys: ['Shift', 'D'], description: 'Toggle Light / Dark mode' },
			],
		},
		{
			title: 'Components & Media',
			icon: 'keyboard',
			items: [
				{ keys: ['←', '→'], description: 'Move across carousels, tabs & docks (RTL-aware)' },
				{ keys: ['Home', 'End'], description: 'Jump to first / last slide or tab' },
				{ keys: ['Space', 'K'], description: 'Play / pause focused video or audio' },
				{ keys: ['M'], description: 'Mute / unmute focused player' },
				{ keys: ['Esc'], description: 'Close any modal, drawer, sheet or menu' },
			],
		},
		{
			title: 'Touch Gestures',
			icon: 'touch',
			items: [
				{ keys: ['Swipe ↔'], description: 'Scroll carousels & CarouselMenu smoothly' },
				{ keys: ['Swipe ↔'], description: 'Dismiss MobileDrawer toward its edge' },
				{ keys: ['Swipe ↓'], description: 'Pull down BottomSheet to close' },
				{ keys: ['Swipe ↔'], description: 'Navigate photos inside fullscreen Lightbox' },
			],
		},
	];

	const dockItems = $derived<MobileDockItem[]>([
		{ id: 'overview', label: 'Overview', icon: Home },
		{ id: 'carousels', label: 'Carousels', icon: GalleryHorizontalEnd },
		{ id: 'commerce', label: 'Shop', icon: ShoppingBag, badge: compareItems.length || undefined },
		{ id: 'editor', label: 'Editor', icon: Newspaper },
		{ id: 'controls', label: 'Forms', icon: Layers },
		{ id: 'navigation', label: 'Mobile', icon: Smartphone },
		{ id: 'motion-media', label: 'Media', icon: Film },
		{ id: 'emoji-flags', label: 'Emoji', icon: Sparkles },
		{ id: 'legal-api', label: 'API', icon: Cpu },
	]);

	const compactDockItems = $derived<MobileDockItem[]>([
		{ id: 'overview', label: 'Home', icon: Home },
		{ id: 'carousels', label: 'Slides', icon: GalleryHorizontalEnd },
		{ id: 'commerce', label: 'Shop', icon: ShoppingBag },
		{ id: 'editor', label: 'Editor', icon: Newspaper },
		{ id: 'legal-api', label: 'API', icon: Cpu },
	]);

	const activeDockItems = $derived(dockVariant === 'scrollable' ? dockItems : compactDockItems);

	const SEO_JSON_LD = [
		{
			'@context': 'https://schema.org',
			'@type': 'SoftwareApplication',
			name: 'HiAi-UI',
			alternateName: '@hiai-gg/hiai-ui',
			applicationCategory: 'DeveloperApplication',
			operatingSystem: 'Web',
			url: 'https://hiai.gg/ui/',
			codeRepository: 'https://github.com/HiAi-gg/hiai-ui',
			license: 'https://opensource.org/licenses/MIT',
			description: 'Unified Svelte 5 + Tailwind CSS v4 + Bits UI design system with 11 surface styles, 38 WCAG AA dual-mode palettes (76 schemes), 13 font presets, ThemeScope isolation, Studio/Discover/Hotspot/Directory/Travel kits, carousels, maps, charts, 7 emoji packs (Lark 60), and synced DocsMint.com TipTap editor.',
			offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
		},
	];

	function goHome() {
		activeWorkspace = 'overview';
		showAllSections = false;
		drawerOpen = false;
		searchOpen = false;
		if (typeof window !== 'undefined') {
			try {
				window.history.replaceState(null, '', base ? `${base}/` : '/');
			} catch {
				// ignore
			}
			window.scrollTo({ top: 0, behavior: 'smooth' });
		}
	}

	function goToWorkspace(id: WorkspaceId, updateHash = true) {
		activeWorkspace = id;
		showAllSections = false;
		if (updateHash && typeof window !== 'undefined') {
			try {
				window.history.replaceState(null, '', `#${id}`);
			} catch {
				// ignore
			}
			window.scrollTo({ top: 0, behavior: 'smooth' });
		}
	}

	function applyHashFromLocation() {
		if (typeof window === 'undefined') return;
		const hash = window.location.hash.replace(/^#/, '').trim();
		if (hash && HASH_TO_WORKSPACE[hash]) {
			activeWorkspace = HASH_TO_WORKSPACE[hash];
		}
	}

	function applyPreset(
		palette: string,
		style: ThemeStyleId,
		font: 'hiai' | 'travel' | 'storybook' | 'modern',
		mode: 'light' | 'dark' = 'light',
	) {
		theme?.setMode(mode);
		theme?.setStyle(style);
		theme?.setPalette(palette);
		theme?.setFont(font);
		toast.success(`Applied ${palette} · ${style} · ${font}`);
	}

	async function selectEmojiPack(id: string) {
		activeEmojiPack = id;
		theme?.setEmojiSet(id);
		if (id === 'native' || loadedPacks[id]) return;
		emojiLoading = true;
		try {
			const meta = await loadEmojiPack(id);
			if (meta) {
				loadedPacks = { ...loadedPacks, [id]: meta };
			}
		} finally {
			emojiLoading = false;
		}
	}

	async function copyShortcode(id: string) {
		try {
			await navigator.clipboard.writeText(`<Emoji name="${id}" set="${activeEmojiPack}" />`);
			copiedEmoji = id;
			toast.success(`Copied <Emoji name="${id}" set="${activeEmojiPack}" />`);
			setTimeout(() => {
				if (copiedEmoji === id) copiedEmoji = null;
			}, 1400);
		} catch {
			// clipboard unavailable
		}
	}

	function toggleCompare(item: CompareItem) {
		if (compareItems.some((c) => c.id === item.id)) {
			compareItems = compareItems.filter((c) => c.id !== item.id);
		} else {
			compareItems = [...compareItems, item];
		}
	}

	function openFeedback(nextMode: WindowPresentationMode) {
		aiOpen = false;
		feedbackMode = nextMode;
		feedbackOpen = true;
	}

	function openAi(nextMode: WindowPresentationMode) {
		feedbackOpen = false;
		aiMode = nextMode;
		aiOpen = true;
	}

	async function demoAiRespond(_history: ReadonlyArray<unknown>, userText: string): Promise<AiAssistantReply> {
		await new Promise((r) => setTimeout(r, 320));
		const q = userText.toLowerCase();
		if (q.includes('theme') || q.includes('style') || q.includes('тем')) {
			return {
				thinking: 'Mapped question to 4-axis token contract in src/theme/.',
				content:
					'## 4-Axis + Scrollbar Architecture\n\n- **`data-style`**: 11 styles (`hiai`, `glass`, `material`, `minimal`, `brutal`, `editorial`, `cyber`, `pop`, `chamfer`, `clay`, `wire`)\n- **`data-palette`**: **38** WCAG AA palettes (**76** dual-mode schemes)\n- **`data-font`**: **13** presets across 10 world languages\n- **`data-scrollbar`**: `thin` | `default` | `bold` | `accent` | `hidden`',
				citations: [{ label: 'HiAi-UI Playground', href: 'https://hiai.gg/ui/#overview' }],
				suggestions: ['What carousels are included?', 'How does editor emoji sync work?'],
			};
		}
		if (q.includes('emoji') || q.includes('editor') || q.includes('эмод') || q.includes('редакт')) {
			return {
				thinking: 'Inspected HiAiEmoji extension and EditorToolbar pack sync.',
				content:
					'### Synced Emoji Packs inside DocsMint.com Editor\n\nSwitching the active emoji pack updates **both** the toolbar emoji picker and every inline `HiAiEmoji` node inside the document.\n\n- **7 built-in packs** including **Lark Stickers (60 unified SVGs from Lark.Tours)**\n- Markdown export stays clean & portable.',
				citations: [
					{ label: 'Editor Workspace', href: 'https://hiai.gg/ui/#editor' },
					{ label: 'DocsMint.com', href: 'https://docsmint.com' },
				],
				suggestions: ['What carousels are included?', 'How do 4-axis themes work?'],
			};
		}
		return {
			thinking: `Prepared response for "${userText}".`,
			content:
				`HiAi-UI v1.8 includes:\n\n- **\`@hiai-gg/hiai-ui/studio\` & \`./hotspot\`**: SortableList drag-and-drop, ThemeScope isolation, interactive photo hotspots\n- **\`@hiai-gg/hiai-ui/discover\` / \`./directory\` / \`./travel\`**: modular vertical kits\n- **\`@hiai-gg/hiai-ui/carousel\` & \`./commerce\`**: universal carousels, ProductCard/ServiceCard v2 & details\n- **\`@hiai-gg/hiai-ui/interactions\`**: swipe, rovingTabindex, focusTrap & registerShortcuts`,
			citations: [{ label: 'Carousels', href: 'https://hiai.gg/ui/#carousels' }],
			suggestions: ['How do 4-axis themes work?', 'How does editor emoji sync work?'],
		};
	}

	function handlePublishConfirm() {
		confirmBusy = true;
		setTimeout(() => {
			confirmBusy = false;
			confirmPublishOpen = false;
			toast.success('Release draft confirmed');
		}, 300);
	}

	function handleDeleteConfirm(reason?: string) {
		confirmBusy = true;
		setTimeout(() => {
			confirmBusy = false;
			confirmDeleteOpen = false;
			toast.success(`Deleted (${reason?.slice(0, 40) || 'confirmed'})`);
		}, 300);
	}

	// Keep ThemeCustomizer emojiSet synced with Playground & Editor
	$effect(() => {
		const desired = theme?.emojiSet;
		if (desired && desired !== activeEmojiPack && (desired === 'native' || BUILTIN_EMOJI_PACK_META.some((p) => p.id === desired))) {
			void selectEmojiPack(desired);
		}
	});

	$effect(() => {
		if (typeof document !== 'undefined') {
			document.documentElement.lang = locale;
			document.documentElement.dir = getLanguageDir(locale);
		}
	});

	onMount(() => {
		applyHashFromLocation();
		window.addEventListener('hashchange', applyHashFromLocation);

		void selectEmojiPack(activeEmojiPack);
		void import('../editor.js')
			.then((mod) => {
				editorMod = mod;
				try {
					editorJson = mod.markdownToJson(editorMarkdown) as object;
				} catch {
					// keep fallback
				}
			})
			.catch((err) => {
				editorError = err instanceof Error ? err.message : 'Failed to load editor';
			});

		const cleanupShortcuts = registerShortcuts([
			{ key: '?', handler: (e) => { e.preventDefault(); shortcutsOpen = !shortcutsOpen; } },
			{ key: 'd', shift: true, handler: (e) => { e.preventDefault(); theme?.toggleMode(); } },
			{
				key: '[',
				handler: (e) => {
					e.preventDefault();
					const i = WORKSPACE_ORDER.indexOf(activeWorkspace);
					goToWorkspace(WORKSPACE_ORDER[(i - 1 + WORKSPACE_ORDER.length) % WORKSPACE_ORDER.length]);
				},
			},
			{
				key: ']',
				handler: (e) => {
					e.preventDefault();
					const i = WORKSPACE_ORDER.indexOf(activeWorkspace);
					goToWorkspace(WORKSPACE_ORDER[(i + 1) % WORKSPACE_ORDER.length]);
				},
			},
			...WORKSPACE_ORDER.map((ws, idx) => ({
				key: String(idx + 1),
				alt: true,
				handler: (e: KeyboardEvent) => {
					e.preventDefault();
					goToWorkspace(ws);
				},
			})),
		]);

		return () => {
			window.removeEventListener('hashchange', applyHashFromLocation);
			cleanupShortcuts();
		};
	});
</script>

<SeoHead
	title="HiAi-UI — Svelte 5 Design System · 11 Styles · 38 Palettes · Studio Kits & DocsMint.com Editor"
	description="Unified OSS showcase for @hiai-gg/hiai-ui and @hiai-gg/hiai-sdk v1.8.0: 11 surface styles, 38 WCAG AA palettes (76 schemes), 13 font presets, ThemeScope isolation, Studio/Discover/Hotspot/Directory/Travel kits, carousels, maps, charts, and DocsMint.com editor with synced emoji packs."
	image="https://hiai.gg/ui/icon-512.png"
	canonical="https://hiai.gg/ui/"
	{locale}
	jsonLd={SEO_JSON_LD}
/>

{#if needsScriptFont}
	<FontHead preset={theme?.font ?? 'hiai'} {locale} preconnect={false} />
{/if}

<ReadingProgress />

<div class="relative min-h-screen overflow-x-clip pb-36 lg:pb-16" dir={isRtl ? 'rtl' : 'ltr'}>
	<!-- Clean, Minimal Header -->
	<header
		class="hiai-bar-surface sticky top-0 border-b"
		style="z-index: var(--z-header, 40);"
	>
		<div class="mx-auto flex h-14 max-w-6xl items-center justify-between gap-1.5 px-2.5 sm:gap-2 sm:px-4">
			<div class="flex min-w-0 items-center gap-1.5 sm:gap-2">
				<a
					href="https://hiai.gg"
					class="inline-flex h-8 shrink-0 items-center gap-1 rounded-full border border-border bg-card px-2 text-xs font-medium text-muted-foreground transition-colors hover:border-primary hover:text-foreground sm:px-2.5"
					aria-label="Back to hiai.gg"
				>
					<ArrowLeft class="h-3.5 w-3.5 {isRtl ? 'rotate-180' : ''}" aria-hidden="true" />
					<span class="hidden sm:inline">{t.back}</span>
				</a>
				<button
					type="button"
					onclick={goHome}
					aria-label="Return to HiAi-UI overview"
					class="flex shrink-0 items-center gap-1.5 rounded-md text-left transition-opacity hover:opacity-80 sm:gap-2"
				>
					<HiAiUiLogo size={26} />
					<span class="whitespace-nowrap text-sm font-bold tracking-tight text-foreground sm:text-base">{t.title}</span>
				</button>
				<span class="hidden rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold text-accent-foreground sm:inline-flex">
					v1.8
				</span>
				<HeaderNav items={DESKTOP_NAV_ITEMS} class="ml-2" ariaLabel="Top navigation" />
			</div>

			<div class="flex shrink-0 items-center gap-1 sm:gap-2">
				{#if headerSearchMode === 'modal'}
					<SearchBar
						mode="modal"
						size="sm"
						placeholder="Search"
						ariaLabel="Search"
						compactClass="w-8 justify-center px-0 max-md:!w-8 max-md:!px-0 md:w-28 md:justify-start md:px-2.5 md:hover:w-40"
						onOpenModal={() => (searchOpen = true)}
					/>
				{:else}
					<SearchBar
						mode="inline"
						size="sm"
						bind:value={headerInlineQuery}
						placeholder="Search..."
						ariaLabel="Inline search"
						class="hidden sm:block"
						compactClass="w-36"
						expandedClass="w-56"
						onSearch={handleInlineHeaderSearch}
					/>
				{/if}
				<button
					type="button"
					onclick={() => (headerSearchMode = headerSearchMode === 'modal' ? 'inline' : 'modal')}
					aria-label={headerSearchMode === 'modal' ? 'Switch to inline search bar' : 'Switch to search modal'}
					aria-pressed={headerSearchMode === 'inline'}
					title={headerSearchMode === 'modal' ? 'Switch to inline search bar' : 'Switch to search modal'}
					class="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:border-primary hover:text-foreground md:inline-flex"
				>
					{#if headerSearchMode === 'modal'}
						<TextCursorInput class="h-3.5 w-3.5" aria-hidden="true" />
					{:else}
						<PanelTop class="h-3.5 w-3.5" aria-hidden="true" />
					{/if}
				</button>
				<LanguageSelector
					languages={[...TOP_WORLD_LANGUAGES]}
					current={locale}
					preserveOrder={true}
					compactOnMobile={true}
					storageKey="hiai-playground-lang"
					onSelect={(code) => (locale = code as WorldLocaleCode)}
				/>
				<ThemeCustomizer includeExtendedPalettes={true} />
				<ThemeModeToggle allowSystem={true} />
			</div>
		</div>
		{#if headerSearchMode === 'inline'}
			<div class="border-t border-border/60 px-2.5 py-2 sm:hidden">
				<SearchBar
					mode="inline"
					size="sm"
					bind:value={headerInlineQuery}
					placeholder="Search modules..."
					ariaLabel="Inline search"
					expandOnFocus={false}
					compactClass="w-full"
					expandedClass="w-full"
					onSearch={handleInlineHeaderSearch}
				/>
			</div>
		{/if}
	</header>

	<main class="mx-auto max-w-6xl space-y-6 px-3 py-6 sm:px-4 sm:py-8">
		<!-- Compact, Uncluttered Hero -->
		<section
			id="overview"
			data-slot="card"
			class="hiai-surface relative overflow-hidden rounded-[var(--radius-panel)] px-5 py-6 sm:px-8 sm:py-8"
		>
			<MeshBackdrop intensity="subtle" />
			<div class="relative flex flex-col gap-5">
				<div class="flex flex-wrap items-center justify-between gap-2">
					<Breadcrumbs items={[{ label: 'hiai.gg', href: 'https://hiai.gg' }, { label: 'HiAi-UI' }]} />
					<div class="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold sm:text-[11px]">
						<span class="shrink-0 rounded-full border border-[var(--surface-border)] bg-[var(--surface-bg)] px-2 py-0.5 text-foreground backdrop-blur-sm sm:px-2.5">11 Styles</span>
						<span class="shrink-0 rounded-full border border-[var(--surface-border)] bg-[var(--surface-bg)] px-2 py-0.5 text-foreground backdrop-blur-sm sm:px-2.5">38 Palettes · 76 Schemes</span>
						<span class="shrink-0 rounded-full border border-[var(--surface-border)] bg-[var(--surface-bg)] px-2 py-0.5 text-foreground backdrop-blur-sm sm:px-2.5">13 Fonts</span>
						<span class="shrink-0 rounded-full border border-[var(--surface-border)] bg-[var(--surface-bg)] px-2 py-0.5 text-foreground backdrop-blur-sm sm:px-2.5">Lark 60 · 7 Packs</span>
					</div>
				</div>

				<div class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
					<div class="max-w-2xl space-y-2">
						<div class="flex items-center gap-3">
							<HiAiUiLogo size={42} class="hidden sm:block" />
							<h1 class="text-2xl font-extrabold tracking-tight text-foreground sm:text-4xl">
								HiAi-UI Design System
							</h1>
						</div>
						<p class="text-sm text-muted-foreground sm:text-base">{t.subtitle}</p>
					</div>

					<div class="flex w-full shrink-0 flex-wrap gap-2 sm:w-auto">
						<Button class="flex-1 sm:flex-none" onclick={() => goToWorkspace('carousels')}>Explore Carousels</Button>
						<Button class="flex-1 sm:flex-none" variant="outline" onclick={() => goToWorkspace('commerce')}>Products &amp; Services</Button>
					</div>
				</div>

				<!-- Single-row 6 Mood Preset Switcher -->
				<div class="flex flex-wrap items-center gap-1.5 pt-1" role="group" aria-label="Quick theme mood presets">
					<span class="mr-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Try mood:</span>
					{#each MOOD_PRESETS as mp (mp.label)}
						<button
							type="button"
							onclick={() => applyPreset(mp.palette, mp.style, mp.font, mp.mode)}
							class="hiai-btn-motion inline-flex min-h-[30px] items-center gap-1.5 rounded-full border border-[var(--surface-border)] bg-[var(--surface-bg)] px-2.5 py-1 text-xs font-medium text-foreground backdrop-blur-sm hover:border-primary hover:bg-accent hover:shadow-sm"
						>
							<span class="h-2.5 w-2.5 rounded-full border border-black/15" style="background-color: {mp.swatch};" aria-hidden="true"></span>
							<span>{mp.label}</span>
						</button>
					{/each}
				</div>

				<!-- Direct Package, Repo & Rules Links -->
				<div class="flex flex-wrap items-center gap-1.5 border-t border-[var(--surface-border)] pt-3 text-xs">
					<a href="https://www.npmjs.com/package/@hiai-gg/hiai-ui" target="_blank" rel="noopener noreferrer" class="inline-flex h-7 items-center gap-1 rounded-full border border-[var(--surface-border)] bg-[var(--surface-bg)] px-2.5 font-semibold text-foreground transition-colors hover:border-primary hover:text-primary">
						<span>npm UI</span>
						<ExternalLink class="h-3 w-3 opacity-70" aria-hidden="true" />
					</a>
					<a href="https://www.npmjs.com/package/@hiai-gg/hiai-sdk" target="_blank" rel="noopener noreferrer" class="inline-flex h-7 items-center gap-1 rounded-full border border-[var(--surface-border)] bg-[var(--surface-bg)] px-2.5 font-semibold text-foreground transition-colors hover:border-primary hover:text-primary">
						<span>npm SDK</span>
						<ExternalLink class="h-3 w-3 opacity-70" aria-hidden="true" />
					</a>
					<a href="https://github.com/HiAi-gg/hiai-ui" target="_blank" rel="noopener noreferrer" class="inline-flex h-7 items-center gap-1 rounded-full border border-[var(--surface-border)] bg-[var(--surface-bg)] px-2.5 font-semibold text-foreground transition-colors hover:border-primary hover:text-primary">
						<span>GitHub UI</span>
						<ExternalLink class="h-3 w-3 opacity-70" aria-hidden="true" />
					</a>
					<a href="https://github.com/HiAi-gg/hiai-sdk" target="_blank" rel="noopener noreferrer" class="inline-flex h-7 items-center gap-1 rounded-full border border-[var(--surface-border)] bg-[var(--surface-bg)] px-2.5 font-semibold text-foreground transition-colors hover:border-primary hover:text-primary">
						<span>GitHub SDK</span>
						<ExternalLink class="h-3 w-3 opacity-70" aria-hidden="true" />
					</a>
					<a href="#usage-rules" class="inline-flex h-7 items-center gap-1 rounded-full border border-primary/40 bg-accent/70 px-2.5 font-semibold text-accent-foreground transition-colors hover:border-primary">
						<BookOpen class="h-3 w-3" aria-hidden="true" />
						<span>Usage Rules</span>
					</a>
				</div>
			</div>
		</section>

		<!-- Sticky CarouselMenu Workspace Switcher -->
		<div
			data-slot="workspace-bar"
			class="hiai-bar-surface sticky top-16 -mx-3 flex items-center gap-2 rounded-[var(--radius-panel)] border px-3 py-2.5 sm:mx-0 sm:px-3.5"
			style="z-index: 30;"
		>
			<div class="min-w-0 flex-1">
				<CarouselMenu
					items={WORKSPACE_ITEMS}
					activeId={showAllSections ? '' : activeWorkspace}
					variant="pills"
					mode="tabs"
					ariaLabel="Playground workspaces"
					onSelect={(item) => goToWorkspace(item.id as WorkspaceId)}
				/>
			</div>
			<button
				type="button"
				onclick={() => (showAllSections = !showAllSections)}
				aria-pressed={showAllSections}
				data-slot="carousel-menu-item"
				data-active={showAllSections ? 'true' : 'false'}
				title={showAllSections ? 'Switch back to focused tabs' : 'Show all workspaces on one page'}
				class="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-[var(--surface-border)] bg-[var(--surface-bg)] px-3 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:bg-accent"
			>
				{#if showAllSections}
					<LayoutGrid class="h-3.5 w-3.5 text-primary" aria-hidden="true" />
					<span class="hidden sm:inline">Tabs</span>
				{:else}
					<List class="h-3.5 w-3.5 text-primary" aria-hidden="true" />
					<span class="hidden sm:inline">Show All</span>
				{/if}
			</button>
		</div>

		<!-- Focused Workspace Content (OR Show All when toggled) -->
		{#if !showAllSections && activeWorkspace === 'overview'}
			<div class="space-y-6">
				<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
					<div class="min-w-0 flex-1">
						<TelemetryBar
							status="MIT OSS · READY"
							metrics={[
								{ label: 'Active Style', value: theme?.style ?? 'hiai', tone: 'ok' },
								{ label: 'Palette', value: theme?.palette ?? 'mint-canon' },
								{ label: 'Font', value: theme?.font ?? 'hiai' },
								{ label: 'Emoji Pack', value: activeEmojiPack, tone: 'ok' },
								{ label: 'Mode', value: theme?.resolvedMode ?? 'light' },
							]}
						/>
					</div>
					<SearchBar
						placeholder="Focus to expand search..."
						expandOnFocus={true}
						compactClass="sm:w-52"
						expandedClass="sm:w-80"
						onSearch={(q) => toast.info(`Searching: ${q}`)}
					/>
				</div>

				<!-- 3-Column Clean Live Preview -->
				<div class="grid min-w-0 gap-4 lg:grid-cols-3">
					<div class="hiai-surface flex min-w-0 flex-col gap-3 overflow-hidden p-4" data-slot="card">
						<div class="flex items-center justify-between">
							<span class="text-xs font-bold uppercase tracking-wider text-muted-foreground">Live Carousel</span>
							<button type="button" onclick={() => goToWorkspace('carousels')} class="text-xs font-semibold text-primary hover:underline">Open →</button>
						</div>
						<Carousel
							items={MINI_OVERVIEW_SLIDES}
							loop={true}
							autoplay={4200}
							pagination="dots"
							controls="bottom"
							ariaLabel="Overview highlights"
						>
							{#snippet slide(s)}
								<div class="flex h-36 flex-col justify-between rounded-[var(--radius-card)] p-4 text-white" style="background: {s.grad};">
									<span class="w-fit rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold uppercase backdrop-blur-sm">{s.tag}</span>
									<div>
										<div class="text-sm font-extrabold">{s.title}</div>
										<div class="text-[11px] text-white/85">{s.desc}</div>
									</div>
								</div>
							{/snippet}
						</Carousel>
					</div>

					<ProductCard
						layout="compact"
						badge="Product Card"
						title="Core Design Kit"
						subtitle="11 styles · 38 palettes · 13 fonts"
						class="min-w-0"
						price="$49"
						compareAtPrice="$79"
						rating={4.9}
						reviewCount={128}
						stockStatus="in-stock"
						actionLabel="View Details"
						onAction={() => goToWorkspace('commerce')}
					>
						{#snippet cover()}
							<div class="flex h-full w-full items-center justify-center p-4 text-white" style="background: linear-gradient(135deg, #0d9488 0%, #2563eb 100%);">
								<span class="text-lg font-extrabold tracking-tight">HiAi-UI Kit</span>
							</div>
						{/snippet}
					</ProductCard>

					<ServiceCard
						category="Service Card"
						badge="New"
						title="Migration Sprint"
						tagline="Move your Svelte app onto HiAi-UI + HiAi-SDK without losing brand DNA."
						price="$2,400"
						billingPeriod="/ 2 weeks"
						duration="2 weeks"
						deliveryMode="Remote"
						ctaLabel="Explore Services"
						class="min-w-0"
						onBook={() => goToWorkspace('commerce')}
					/>
				</div>

				<!-- Clean Jump Grid to All Workspaces -->
				<div class="space-y-3">
					<h2 class="text-sm font-bold uppercase tracking-wider text-muted-foreground">Browse All Modules</h2>
					<div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
						{#each WORKSPACE_CARDS as card, idx (card.id)}
							{@const CardIcon = card.icon}
							<Reveal preset="fade-up" delayMs={idx * 35} class="h-full">
								<button
									type="button"
									onclick={() => goToWorkspace(card.id)}
									class="hiai-surface hiai-btn-motion group flex h-full w-full flex-col gap-2.5 p-4 text-left hover:border-primary hover:shadow-md"
								>
									<div class="flex items-center justify-between">
										<span class="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] bg-accent text-accent-foreground transition-transform duration-200 group-hover:scale-110">
											<CardIcon class="h-4 w-4" aria-hidden="true" />
										</span>
										<ArrowRight class="h-4 w-4 text-muted-foreground transition-transform duration-200 group-hover:translate-x-1 group-hover:text-primary {isRtl ? 'rotate-180' : ''}" aria-hidden="true" />
									</div>
									<div class="text-sm font-bold text-foreground">{card.title}</div>
									<p class="text-xs leading-relaxed text-muted-foreground">{card.desc}</p>
								</button>
							</Reveal>
						{/each}
					</div>
				</div>

				<!-- Packages, Links & Usage Rules -->
				<section id="usage-rules" class="scroll-mt-24 hiai-surface space-y-5 p-5 sm:p-6" data-slot="card">
					<div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
						<div class="space-y-1">
							<h2 class="text-lg font-extrabold tracking-tight text-foreground sm:text-xl">Packages, Links &amp; Usage Rules</h2>
							<p class="text-xs text-muted-foreground sm:text-sm">
								Quick links to npm, GitHub, AI agent rules, and the 6 core rules for integrating <code>@hiai-gg/hiai-ui</code> and <code>@hiai-gg/hiai-sdk</code>.
							</p>
						</div>
						<div class="flex flex-wrap gap-1.5 text-xs">
							<a href="https://www.npmjs.com/package/@hiai-gg/hiai-ui" target="_blank" rel="noopener noreferrer" class="inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-card px-2.5 font-semibold text-foreground hover:border-primary">
								<span>npm UI</span><ExternalLink class="h-3 w-3 text-primary" aria-hidden="true" />
							</a>
							<a href="https://www.npmjs.com/package/@hiai-gg/hiai-sdk" target="_blank" rel="noopener noreferrer" class="inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-card px-2.5 font-semibold text-foreground hover:border-primary">
								<span>npm SDK</span><ExternalLink class="h-3 w-3 text-primary" aria-hidden="true" />
							</a>
							<a href="https://github.com/HiAi-gg/hiai-ui" target="_blank" rel="noopener noreferrer" class="inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-card px-2.5 font-semibold text-foreground hover:border-primary">
								<span>GitHub UI</span><ExternalLink class="h-3 w-3 opacity-70" aria-hidden="true" />
							</a>
							<a href="https://github.com/HiAi-gg/hiai-sdk" target="_blank" rel="noopener noreferrer" class="inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-card px-2.5 font-semibold text-foreground hover:border-primary">
								<span>GitHub SDK</span><ExternalLink class="h-3 w-3 opacity-70" aria-hidden="true" />
							</a>
							<a href="https://github.com/HiAi-gg/hiai-ui/releases" target="_blank" rel="noopener noreferrer" class="inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-card px-2.5 font-semibold text-foreground hover:border-primary">
								<span>Releases</span><ExternalLink class="h-3 w-3 opacity-70" aria-hidden="true" />
							</a>
						</div>
					</div>

					<div class="flex flex-col gap-2 rounded-[var(--radius-control)] border border-border bg-muted/40 p-3 sm:flex-row sm:items-center sm:justify-between">
						<code class="truncate font-mono text-xs text-foreground">bun add @hiai-gg/hiai-ui @hiai-gg/hiai-sdk</code>
						<div class="flex flex-wrap items-center gap-1.5">
							<button
								type="button"
								onclick={() => {
									navigator.clipboard?.writeText('bun add @hiai-gg/hiai-ui @hiai-gg/hiai-sdk');
									toast.success('Copied Bun install command');
								}}
								class="inline-flex h-7 items-center gap-1 rounded-[var(--radius-control)] border border-border bg-card px-2.5 text-[11px] font-semibold text-foreground hover:border-primary"
							>
								<Copy class="h-3 w-3" aria-hidden="true" />
								<span>Copy</span>
							</button>
							<a href="{base}/SKILL.md" target="_blank" class="inline-flex h-7 items-center rounded-[var(--radius-control)] border border-border bg-card px-2 text-[11px] font-semibold text-foreground hover:border-primary">SKILL.md</a>
							<a href="{base}/GEMINI.md" target="_blank" class="inline-flex h-7 items-center rounded-[var(--radius-control)] border border-border bg-card px-2 text-[11px] font-semibold text-foreground hover:border-primary">GEMINI.md</a>
							<a href="{base}/CLAUDE.md" target="_blank" class="inline-flex h-7 items-center rounded-[var(--radius-control)] border border-border bg-card px-2 text-[11px] font-semibold text-foreground hover:border-primary">CLAUDE.md</a>
							<a href="{base}/llms.txt" target="_blank" class="inline-flex h-7 items-center rounded-[var(--radius-control)] border border-border bg-card px-2 text-[11px] font-semibold text-foreground hover:border-primary">llms.txt</a>
						</div>
					</div>

					<ol class="grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-3">
						<li class="space-y-1 rounded-[var(--radius-control)] border border-border bg-card p-3.5">
							<div class="font-bold text-foreground">1. 4-Axis Tokens First</div>
							<p class="leading-relaxed text-muted-foreground">Style via semantic tokens and <code>ThemeProvider</code> (<code>mode × style × palette × font</code>). Avoid hardcoded hex colors.</p>
						</li>
						<li class="space-y-1 rounded-[var(--radius-control)] border border-border bg-card p-3.5">
							<div class="font-bold text-foreground">2. Isolated Previews</div>
							<p class="leading-relaxed text-muted-foreground">Wrap embedded canvases or live theme previews in <code>&lt;ThemeScope&gt;</code> so host styles and portals never leak.</p>
						</li>
						<li class="space-y-1 rounded-[var(--radius-control)] border border-border bg-card p-3.5">
							<div class="font-bold text-foreground">3. Subpath &amp; Lazy Imports</div>
							<p class="leading-relaxed text-muted-foreground">Import kits by subpath (<code>/studio</code>, <code>/carousel</code>, <code>/map</code>, <code>/charts</code>, <code>/commerce</code>) and lazy-load <code>/editor</code>.</p>
						</li>
						<li class="space-y-1 rounded-[var(--radius-control)] border border-border bg-card p-3.5">
							<div class="font-bold text-foreground">4. Browser vs Server SDK</div>
							<p class="leading-relaxed text-muted-foreground">Use <code>@hiai-gg/hiai-sdk/client</code> or <code>/contracts</code> in browsers; keep HS256 signing, Admin client, and CRM outbox in <code>/server</code>.</p>
						</li>
						<li class="space-y-1 rounded-[var(--radius-control)] border border-border bg-card p-3.5">
							<div class="font-bold text-foreground">5. A11y, RTL &amp; Motion</div>
							<p class="leading-relaxed text-muted-foreground">Keep 44px touch targets, Escape/outside dismissal, <code>dir="rtl"</code>, and <code>prefers-reduced-motion</code> (<code>data-motion="none"</code>).</p>
						</li>
						<li class="space-y-1 rounded-[var(--radius-control)] border border-border bg-card p-3.5">
							<div class="font-bold text-foreground">6. AI Agents &amp; Naming</div>
							<p class="leading-relaxed text-muted-foreground">Feed <code>SKILL.md</code>, <code>GEMINI.md</code>, <code>CLAUDE.md</code>, or <code>llms.txt</code> to coding agents, and spell the brand <strong>HiAi</strong> / <strong>HiAi-UI</strong>.</p>
						</li>
					</ol>
				</section>

				<!-- Integrated Parallax & Scroll-Scrubbed Video/Element Showcase -->
				<ParallaxBand depth="medium" class="p-6 sm:p-9">
					<div class="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
						<div class="max-w-xl space-y-1.5">
							<span class="inline-flex rounded-full border border-border bg-card/75 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-primary backdrop-blur-md">
								Native Parallax · Scroll-Driven FX
							</span>
							<h2 class="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
								Fluid motion across every surface &amp; scroll step
							</h2>
							<p class="text-xs text-muted-foreground sm:text-sm">
								Expanding search fields, tactile button morphs, circular autoplay carousels, multi-layer parallax, and scroll-scrubbed reels — all honoring <code>prefers-reduced-motion</code>.
							</p>
						</div>
						<Button onclick={() => goToWorkspace('motion-media')}>
							Explore Motion &amp; Video FX
							<ArrowRight class="h-4 w-4 {isRtl ? 'rotate-180' : ''}" aria-hidden="true" />
						</Button>
					</div>
				</ParallaxBand>

				<ScrollScene
					badge="SCROLL-SCRUBBED REEL"
					title="Keep scrolling to scrub frame progress & unlock milestones"
					subtitle="Works with any real MP4/WebM videoSrc or this zero-network theme-reactive Canvas 2D reel."
				/>
			</div>
		{/if}

		{#if showAllSections || activeWorkspace === 'studio-kits'}
			<StudioKitsTab />
		{/if}

		{#if showAllSections || activeWorkspace === 'carousels'}
			<CarouselsTab />
		{/if}

		{#if showAllSections || activeWorkspace === 'map-data'}
			<MapDataTab />
		{/if}

		{#if showAllSections || activeWorkspace === 'commerce'}
			<CommerceTab
				{compareItems}
				{saved}
				cartCount={totalCartCount}
				privacyHref="{base}/legal#privacy"
				termsHref="{base}/legal#terms"
				onToggleCompare={toggleCompare}
				onToggleSaved={() => (saved = !saved)}
				onOpenCart={() => (cartOpen = true)}
				onOpenSearch={() => (searchOpen = true)}
				onOpenAgeGate={() => (ageGateOpen = true)}
				{showNoise}
				onToggleNoise={() => (showNoise = !showNoise)}
				onApplyPreset={applyPreset}
			/>
		{/if}

		{#if showAllSections || activeWorkspace === 'editor'}
			<EditorTab
				{editorMod}
				{editorError}
				{editorMode}
				{editorMarkdown}
				{editorJson}
				{editorWordCount}
				{locale}
				{activeEmojiPack}
				onSelectEmojiPack={selectEmojiPack}
				onModeChange={(m) => (editorMode = m)}
				onUpdate={(out) => {
					editorMarkdown = out.markdown;
					editorJson = out.json;
				}}
			/>
		{/if}

		{#if showAllSections || activeWorkspace === 'controls'}
			<ControlsTab
				controlsTitle="Forms & Validation"
				overlaysTitle="Dropdowns, Modals & Confirmations"
				onOpenDialog={() => (dialogOpen = true)}
				onOpenConfirmPublish={() => (confirmPublishOpen = true)}
				onOpenConfirmDelete={() => (confirmDeleteOpen = true)}
				onOpenSearch={() => (searchOpen = true)}
				onOpenShortcuts={() => (shortcutsOpen = true)}
				onOpenAgeGate={() => (ageGateOpen = true)}
				{headerSearchMode}
				onSetHeaderSearchMode={(m) => (headerSearchMode = m)}
			/>
		{/if}

		{#if showAllSections || activeWorkspace === 'navigation'}
			<NavigationTab
				{previewDockOnDesktop}
				{dockVariant}
				{floatingLayout}
				{drawerSide}
				{drawerVariant}
				{feedbackVariant}
				onOpenSheet={() => (sheetOpen = true)}
				onOpenDrawer={() => (drawerOpen = true)}
				onToggleDockPreview={() => (previewDockOnDesktop = !previewDockOnDesktop)}
				onSetDockVariant={(v) => {
					dockVariant = v;
					dockDismissed = false;
					previewDockOnDesktop = true;
				}}
				onSetFloatingLayout={(l) => (floatingLayout = l)}
				onSetDrawerSide={(s) => (drawerSide = s)}
				onSetDrawerVariant={(v) => (drawerVariant = v)}
				onSetFeedbackVariant={(v) => (feedbackVariant = v)}
				onOpenFeedback={openFeedback}
				onOpenAi={openAi}
				{headerSearchMode}
				onSetHeaderSearchMode={(m) => (headerSearchMode = m)}
			/>
		{/if}

		{#if showAllSections || activeWorkspace === 'motion-media'}
			<MotionMediaTab {showNoise} onToggleNoise={() => (showNoise = !showNoise)} />
		{/if}

		{#if showAllSections || activeWorkspace === 'emoji-flags'}
			<EmojiFlagsTab
				{activeEmojiPack}
				{loadedPacks}
				{emojiLoading}
				{copiedEmoji}
				{flagShape}
				{flagFinish}
				onSelectPack={selectEmojiPack}
				onCopyShortcode={copyShortcode}
				onSetFlagShape={(s) => (flagShape = s)}
				onSetFlagFinish={(f) => (flagFinish = f)}
			/>
		{/if}

		{#if showAllSections || activeWorkspace === 'legal-api'}
			<LegalApiTab
				basePath={base}
				onOpenCookieBanner={(v) => {
					cookieBannerVariant = v;
					cookieBannerOpen = true;
				}}
			/>
		{/if}
	</main>
</div>

<!-- Persistent Chrome & Overlays -->
<CompareTray
	items={compareItems}
	compareLabel="Compare"
	clearLabel="Clear"
	onRemove={(id) => (compareItems = compareItems.filter((c) => c.id !== id))}
	onClear={() => (compareItems = [])}
	onCompare={() => (compareOpen = true)}
/>

{#if floatingLayout === 'split'}
	<FloatingDock position="bottom-left">
		<FloatingContacts
			channels={{ email: 'hello@example.com', website: 'https://hiai.gg' }}
			onOpenChat={() => openAi('popover')}
			onOpenInquiry={() => openFeedback('popover')}
		/>
	</FloatingDock>
	<FloatingDock position="bottom-right">
		<ScrollToTop threshold={160} showProgress={true} />
	</FloatingDock>
{:else}
	<FloatingDock position={floatingLayout === 'left' ? 'bottom-left' : 'bottom-right'}>
		<ScrollToTop threshold={160} showProgress={true} />
		<FloatingContacts
			channels={{ email: 'hello@example.com', website: 'https://hiai.gg' }}
			onOpenChat={() => openAi('popover')}
			onOpenInquiry={() => openFeedback('popover')}
		/>
	</FloatingDock>
{/if}

<FeedbackWindow
	bind:open={feedbackOpen}
	bind:mode={feedbackMode}
	position={activeFabCorner}
	variant={feedbackVariant}
	channels={{ email: 'hello@example.com', telegram: 'https://t.me/example', website: 'https://hiai.gg' }}
	onSubmit={async (payload) => {
		await new Promise((r) => setTimeout(r, 250));
		toast.success(`Feedback sent from ${payload.name} (${payload.category})`);
	}}
/>

<AiAssistantWindow bind:open={aiOpen} bind:mode={aiMode} position={activeFabCorner} onSend={demoAiRespond} />

<CookieConsentBanner
	bind:open={cookieBannerOpen}
	variant={cookieBannerVariant}
	position={activeFabCorner}
	policyHref="{base}/legal#cookies"
	onDecision={(d) => toast.success(`Cookie preference saved (${d})`)}
/>

<MobileBottomDock
	items={activeDockItems}
	activeId={activeWorkspace}
	variant={dockVariant}
	mobileOnly={previewDockOnDesktop ? false : 'lg'}
	showMenuTrigger={dockVariant !== 'floating-icons'}
	dismissible={true}
	bind:dismissed={dockDismissed}
	onMenuTrigger={() => (drawerOpen = true)}
	onSelect={(item) => goToWorkspace(item.id as WorkspaceId)}
/>

<MobileDrawer bind:open={drawerOpen} side={drawerSide} variant={drawerVariant} title={t.nav}>
	<div class="space-y-4">
		<a
			href="https://hiai.gg"
			class="flex items-center gap-2 rounded-[var(--radius-control)] border border-border bg-muted/50 px-3 py-2 text-sm font-medium text-foreground hover:bg-accent"
		>
			<ArrowLeft class="h-4 w-4 {isRtl ? 'rotate-180' : ''}" aria-hidden="true" />
			<span>hiai.gg</span>
		</a>
		<div class="space-y-1">
			{#each WORKSPACE_ITEMS as item (item.id)}
				<button
					type="button"
					onclick={() => {
						goToWorkspace(item.id as WorkspaceId);
						drawerOpen = false;
					}}
					class="flex w-full items-center justify-between rounded-[var(--radius-control)] px-3 py-2 text-left text-sm font-medium {activeWorkspace === item.id ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-muted'}"
				>
					<span>{item.label}</span>
					{#if item.badge}
						<span class="text-xs opacity-80">{item.badge}</span>
					{/if}
				</button>
			{/each}
		</div>
		<div class="border-t border-border pt-3">
			<div class="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Search Bar Mode</div>
			<div class="grid grid-cols-2 gap-1.5">
				<button
					type="button"
					aria-pressed={headerSearchMode === 'modal'}
					onclick={() => (headerSearchMode = 'modal')}
					class="rounded-[var(--radius-control)] border px-2.5 py-2 text-xs font-medium {headerSearchMode === 'modal' ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-foreground'}"
				>Modal Trigger</button>
				<button
					type="button"
					aria-pressed={headerSearchMode === 'inline'}
					onclick={() => (headerSearchMode = 'inline')}
					class="rounded-[var(--radius-control)] border px-2.5 py-2 text-xs font-medium {headerSearchMode === 'inline' ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-foreground'}"
				>Inline Bar</button>
			</div>
		</div>
		<div class="border-t border-border pt-3">
			<div class="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t.lang} ({TOP_WORLD_LANGUAGES.length})</div>
			<div class="grid grid-cols-2 gap-1.5">
				{#each TOP_WORLD_LANGUAGES as lang (lang.code)}
					<button
						type="button"
						onclick={() => (locale = lang.code)}
						class="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] border px-2 py-2 text-xs font-medium {locale === lang.code ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-foreground'}"
					>
						<Flag code={lang.code} size={15} decorative />
						<span class="truncate">{lang.name}</span>
					</button>
				{/each}
			</div>
		</div>
	</div>
</MobileDrawer>

<Dialog bind:open={dialogOpen}>
	<DialogContent>
		<DialogHeader>
			<DialogTitle>Modal Dialog Demo</DialogTitle>
			<DialogDescription>
				Portaled cleanly to <code>document.body</code> with backdrop blur, close button, and <code>Escape</code> dismissal.
			</DialogDescription>
		</DialogHeader>
		<div class="space-y-3 py-2">
			<Field label="Workspace name" forId="dlg-ws">
				<Input id="dlg-ws" placeholder="e.g. product-docs" />
			</Field>
		</div>
		<DialogFooter>
			<Button variant="outline" onclick={() => (dialogOpen = false)}>Cancel</Button>
			<Button
				onclick={() => {
					dialogOpen = false;
					toast.success('Workspace settings saved');
				}}
			>Save changes</Button>
		</DialogFooter>
	</DialogContent>
</Dialog>

<ConfirmDialog
	bind:open={confirmPublishOpen}
	title="Publish release draft?"
	description="Standard non-destructive confirmation dialog with async busy state."
	confirmLabel="Publish now"
	busy={confirmBusy}
	onConfirm={handlePublishConfirm}
/>

<ConfirmDialog
	bind:open={confirmDeleteOpen}
	variant="destructive"
	title="Delete workspace?"
	description="Destructive actions require an explicit reason before confirming."
	confirmLabel="Delete workspace"
	requireReason={true}
	reasonLabel="Reason for deletion"
	reasonPlaceholder="Explain why this workspace is being removed..."
	busy={confirmBusy}
	onConfirm={handleDeleteConfirm}
/>

<BottomSheet bind:open={compareOpen} title="Compare Selected Modules">
	{#if compareItems.length === 0}
		<p class="text-sm text-muted-foreground">Select products inside the Products &amp; Services tab to compare them side by side.</p>
	{:else}
		<div class="grid gap-3 sm:grid-cols-2">
			{#each compareItems as prod (prod.id)}
				<div class="space-y-1.5 rounded-[var(--radius-control)] border border-border bg-card p-3.5">
					<div class="flex items-baseline justify-between gap-2">
						<h3 class="font-bold text-foreground">{prod.title}</h3>
						{#if prod.subtitle}
							<span class="font-bold tabular-nums text-primary">{prod.subtitle}</span>
						{/if}
					</div>
					<p class="flex items-center gap-1.5 text-xs text-muted-foreground">
						<Check class="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
						Included in HiAi-UI MIT OSS suite
					</p>
				</div>
			{/each}
		</div>
	{/if}
</BottomSheet>

<BottomSheet bind:open={sheetOpen} title="BottomSheet (Swipe Down to Close)">
	<p class="text-sm text-muted-foreground">
		Pull downward anywhere on the sheet (when scrolled to top), tap outside, click ×, or press <code>Escape</code> to close. Focus returns cleanly to the trigger button.
	</p>
</BottomSheet>

<CartDrawer
	bind:open={cartOpen}
	items={cartItems}
	onUpdateQty={(id, qty) => (cartItems = cartItems.map((i) => (i.id === id ? { ...i, quantity: qty } : i)))}
	onRemove={(id) => (cartItems = cartItems.filter((i) => i.id !== id))}
	onCheckout={() => {
		cartOpen = false;
		toast.success('Proceeding to checkout preview!');
	}}
/>

<SearchModal
	bind:open={searchOpen}
	items={[
		{ id: 'overview', title: 'Overview', subtitle: 'Clean landing screen & mood presets', category: 'Core' },
		{ id: 'carousels', title: 'Carousels & Carousel Menus', subtitle: 'Photo, video, quote, card, lightbox & 5 pagination styles', category: 'Slides' },
		{ id: 'map-data', title: 'World Map, 3D Globe & Charts', subtitle: 'Equal Earth, Orthographic, Mercator, Sparkline/Bar/Donut, Calendar, Dropzone', category: 'New' },
		{ id: 'commerce', title: 'Products & Services', subtitle: 'ProductCard, ServiceCard, ProductDetail, ServiceDetail, Style Kits', category: 'Shop' },
		{ id: 'editor', title: 'DocsMint Editor & Emoji Sync', subtitle: 'Visual / Markdown / JSON with synced emoji pack picker', category: 'Editor' },
		{ id: 'controls', title: 'Forms, Dialogs & Shortcuts', subtitle: 'Validated Bits UI forms, Select, Combobox, Popover, Modal', category: 'UI' },
		{ id: 'navigation', title: 'Mobile Dock, Drawer & AI Windows', subtitle: 'Swipe gestures, roving tabindex, Feedback & AI chat', category: 'Mobile' },
		{ id: 'motion-media', title: 'Motion, Parallax, Video & Audio', subtitle: 'Keyboard-operable players & film grain FX', category: 'FX' },
		{ id: 'emoji-flags', title: '7 Emoji Packs (Lark 60) & 24 SVG Flags', subtitle: 'Own-style icons, shaped & glass flags', category: 'Assets' },
		{ id: 'legal-api', title: 'Legal, Cookies & AI/MCP Hub', subtitle: 'Gemini, Claude, ChatGPT, OpenAPI & W3C tokens', category: 'API' },
	]}
	onSelect={(item) => goToWorkspace(item.id as WorkspaceId)}
/>

<KeyboardShortcutsModal bind:open={shortcutsOpen} groups={SHORTCUT_GROUPS} />

<AgeGate
	bind:open={ageGateOpen}
	minAge={18}
	onConfirm={() => toast.success('Age confirmation accepted')}
	onLeave={() => toast.info('Left restricted preview')}
/>

{#if showNoise}
	<NoiseOverlay opacity={0.06} fixed={true} />
{/if}
