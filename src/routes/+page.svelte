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
		Check,
		Search,
		MoreHorizontal,
		Trash2,
		Copy,
		Send,
		SlidersHorizontal,
		FileText,
		Code,
		Eye,
		ChevronsUpDown,
		AlertTriangle,
		Rocket,
		MessageCircle,
		Bot,
		Cookie,
		PanelBottomOpen,
		Square,
		Maximize2,
		RotateCcw,
		ExternalLink,
		Download,
		Terminal,
		BookOpen,
		Cpu,
		Film,
		Globe,
	} from 'lucide-svelte';
	import { ThemeModeToggle, ThemeCustomizer, getThemeContext } from '../theme/index.js';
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
		Emoji,
		BUILTIN_EMOJI_PACK_META,
		loadEmojiPack,
		type EmojiPackMeta,
	} from '../emoji/index.js';
	import {
		Flag,
		CANON_LANGUAGES,
		TOP_WORLD_LANGUAGES,
		getLanguageDir,
		type WorldLocaleCode,
		type FlagShape,
		type FlagFinish,
	} from '../flags/index.js';
	import { HiAiUiLogo } from '../icons/index.js';
	import {
		ProductCard,
		CompareButton,
		BookmarkButton,
		ColorWallTile,
		CartDrawer,
		ComparisonMatrix,
		type CartDrawerItem,
	} from '../commerce/index.js';
	import {
		TickerStrip,
		LeadStory,
		ProvenanceNote,
		TicketPanel,
		FaqAccordion,
		NewsletterBanner,
		AffiliateDisclosure,
		TelemetryBar,
	} from '../content/index.js';
	import {
		ReadingProgress,
		LanguageSelector,
		CookieConsentBanner,
		LegalTabs,
		SeoHead,
		SearchModal,
		AgeGate,
		resetCookiePreferences,
	} from '../chrome/index.js';
	import FontHead from '../components/theme/FontHead.svelte';
	import { Reveal, ParallaxBand, Tilt3dCard, MarqueeStrip } from '../motion/index.js';
	import { MeshBackdrop, VideoShowcase, AudioPlayer, NoiseOverlay } from '../fx/index.js';
	import Alert from '../components/ui/alert/Alert.svelte';
	import ProgressBar from '../components/ui/feedback/ProgressBar.svelte';
	import Disclosure from '../components/ui/disclosure/Disclosure.svelte';
	import { Field, FieldError, FormNotification } from '../components/ui/field/index.js';
	import Breadcrumbs from '../components/ui/navigation/Breadcrumbs.svelte';
	import { Button } from '../components/ui/button/index.js';
	import { Input } from '../components/ui/input/index.js';
	import { Textarea } from '../components/ui/textarea/index.js';
	import { Checkbox } from '../components/ui/checkbox/index.js';
	import { Switch } from '../components/ui/switch/index.js';
	import { RadioGroup, RadioGroupItem } from '../components/ui/radio-group/index.js';
	import {
		SelectRoot,
		SelectTrigger,
		SelectContent,
		SelectItem,
	} from '../components/ui/select/index.js';
	import * as Combobox from '../components/ui/combobox/index.js';
	import * as DropdownMenu from '../components/ui/dropdown-menu/index.js';
	import * as Popover from '../components/ui/popover/index.js';
	import {
		Dialog,
		DialogContent,
		DialogHeader,
		DialogTitle,
		DialogDescription,
		DialogFooter,
	} from '../components/ui/dialog/index.js';
	import { ConfirmDialog } from '../components/ui/confirm-dialog/index.js';

	const theme = getThemeContext();

	let activeSection = $state('overview');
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
	let integrationTab = $state<'gemini' | 'claude' | 'chatgpt' | 'mcp' | 'native'>('gemini');
	let locale = $state<WorldLocaleCode>('en');
	let saved = $state(false);
	let compareItems = $state<CompareItem[]>([]);

	// Emoji showcase (lazy loaded, ALL emojis rendered!)
	let activeEmojiPack = $state('sensa');
	let loadedPacks = $state<Record<string, EmojiPackMeta>>({});
	let emojiLoading = $state(false);
	let emojiSearch = $state('');
	let emojiSize = $state(36);
	let copiedEmoji = $state<string | null>(null);

	// Interactive forms, dropdowns, dialogs & confirmations state
	let formName = $state('');
	let formEmail = $state('');
	let formNotes = $state('');
	let formPlan = $state('full-platform');
	let formLang = $state('en');
	let comboboxQuery = $state('');
	let formStylePref = $state('hiai');
	let formAgree = $state(false);
	let formNewsletter = $state(true);
	let formErrors = $state<{ name?: string; email?: string; agree?: string }>({});
	let formBanner = $state<{ kind: 'success' | 'error' | 'info'; message: string } | null>(null);

	let popoverCompact = $state(false);
	let dialogOpen = $state(false);
	let confirmPublishOpen = $state(false);
	let confirmDeleteOpen = $state(false);
	let confirmBusy = $state(false);

	// Feedback & AI Assistant windows (3 presentation modes each)
	let feedbackOpen = $state(false);
	let feedbackMode = $state<WindowPresentationMode>('popover');
	let feedbackVariant = $state<'default' | 'compact' | 'glass'>('default');
	let aiOpen = $state(false);
	let aiMode = $state<WindowPresentationMode>('popover');

	// Cookie banner live preview
	let cookieBannerOpen = $state(false);
	let cookieBannerVariant = $state<'floating' | 'bar' | 'card'>('floating');

	// Reference-kit CartDrawer / SearchModal / AgeGate state
	let cartOpen = $state(false);
	let searchOpen = $state(false);
	let ageGateOpen = $state(false);
	let showNoise = $state(false);
	let cartItems = $state<CartDrawerItem[]>([
		{
			id: 'ed-digital',
			name: 'Storybook Digital Edition (PDF)',
			variant: '300 DPI · Personalized',
			priceCents: 2900,
			quantity: 1,
			badge: 'Instant Digital',
			badgeTone: 'periwinkle',
		},
		{
			id: 'ed-print',
			name: 'Hardcover Keepsake Bundle',
			variant: 'On-Demand Print · 4–6d',
			priceCents: 8900,
			quantity: 1,
			badge: 'Made to Order',
			badgeTone: 'mint',
		},
	]);

	function updateCartQty(id: string, qty: number) {
		cartItems = cartItems.map((i) => (i.id === id ? { ...i, quantity: qty } : i));
	}

	function removeCartItem(id: string) {
		cartItems = cartItems.filter((i) => i.id !== id);
	}

	function applyPreset(palette: string, style: 'hiai' | 'glass' | 'material' | 'minimal' | 'brutal' | 'editorial' | 'cyber' | 'pop', font: 'hiai' | 'travel' | 'storybook' | 'modern', mode: 'light' | 'dark' = 'light') {
		theme?.setMode(mode);
		theme?.setStyle(style);
		theme?.setPalette(palette);
		theme?.setFont(font);
		toast.success(`Applied ${palette} · ${style} · ${font}`);
	}

	const activeFabCorner = $derived<'bottom-left' | 'bottom-right'>(
		floatingLayout === 'right' ? 'bottom-right' : 'bottom-left',
	);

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
		await new Promise((r) => setTimeout(r, 380));
		const q = userText.toLowerCase();

		if (q.includes('theme') || q.includes('style') || q.includes('axis') || q.includes('тем')) {
			return {
				thinking: 'Mapped question to 4-axis token contract in src/theme/ and src/styles/tokens.css.',
				content:
					'## 4-Axis + Scrollbar Theme Architecture\n\nHiAi-UI separates theme axes into orthogonal `<html>` attributes:\n\n- **`data-mode`**: `light` | `dark`\n- **`data-style`**: `hiai` | `glass` | `material` | `minimal` | `brutal` | `editorial` | `cyber` | `pop`\n- **`data-palette`**: 32 WCAG AA dual-mode palettes (64 schemes)\n- **`data-font`**: 9 presets covering top 10 world languages\n- **`data-scrollbar`**: `thin` | `default` | `bold` | `accent` | `hidden`\n\n```html\n<html class="dark" data-mode="dark" data-style="glass" data-palette="acid-cyber" data-font="modern" data-scrollbar="accent">\n```',
				citations: [
					{ label: 'HiAi-UI Tokens', href: 'https://hiai.gg/ui#overview' },
					{ label: 'ThemeProvider', href: 'https://hiai.gg/ui#controls' },
				],
				suggestions: ['Show DocsMint editor snippet', 'Which emoji packs are bundled?'],
			};
		}

		if (q.includes('editor') || q.includes('docsmint') || q.includes('редакт')) {
			return {
				thinking: 'Retrieved lazy-loaded TipTap v3.35 editor subpath export from @hiai-gg/hiai-ui/editor.',
				content:
					'### DocsMint Rich-Text Editor\n\nImport from the dedicated `@hiai-gg/hiai-ui/editor` subpath so apps without TipTap never pay its bundle cost:\n\n```ts\nimport { HiAiEditor, resolveEditorLabels } from \'@hiai-gg/hiai-ui/editor\';\n\nconst labels = resolveEditorLabels(\'ru\');\n```\n\n> Supports **Visual**, **Markdown**, and **JSON** views with autosave, sanitizer, and optional Yjs collab.',
				citations: [
					{ label: 'DocsMint', href: 'https://docsmint.com' },
					{ label: 'Editor Showcase', href: 'https://hiai.gg/ui#editorial' },
				],
				suggestions: ['How does cookie consent sync with Legal?', 'How do 4-axis themes work?'],
			};
		}

		if (q.includes('emoji') || q.includes('эмод') || q.includes('sticker')) {
			return {
				thinking: 'Verified lazy pack registry in src/emoji/packs/meta.ts and loaders.ts.',
				content:
					'All **7 emoji packs** load lazily on demand (zero startup bloat):\n\n1. **Sensa Base** — 102 crisp SVGs (MIT)\n2. **EmojiTwo 3D** — 95 shaded SVGs (CC BY 4.0 / MIT)\n3. **Lark Stickers** — 36 mascot stickers (24 WebP + 12 vector SVG, MIT)\n4. **Dotto Pixel**, **Fun Emoji (30 exact presets)**, **Iconic Drills**, **Beedii Doodle**\n\n```svelte\n<Emoji name="rocket" set="emojitwo" size={32} />\n```',
				citations: [{ label: 'Emoji Showcase', href: 'https://hiai.gg/ui#emoji-showcase' }],
				suggestions: ['How do 4-axis themes work?', 'Show DocsMint editor snippet'],
			};
		}

		if (q.includes('cookie') || q.includes('legal') || q.includes('кук') || q.includes('политик')) {
			return {
				thinking: 'Checked cookie-consent.ts pub/sub bridge shared by CookieConsentBanner and LegalTabs.',
				content:
					'### Cookie Consent ↔ Legal Page Sync\n\nBoth `CookieConsentBanner` and `LegalTabs` subscribe to the same `cookie-consent.ts` store (`hiai-cookie-consent`).\n\n- **Banner variants**: `floating`, `bar`, `card` (all with `Customize` toggles)\n- **LegalTabs**: 3 primary tabs — **Privacy Policy**, **Terms of Service**, **Cookie Policy**\n- Updating or resetting cookies in either place updates the other immediately.',
				citations: [{ label: 'Legal Center', href: `${base}/legal#cookies` }],
				suggestions: ['Show DocsMint editor snippet', 'Which emoji packs are bundled?'],
			};
		}

		return {
			thinking: `Prepared structured rich reply for: "${userText}"`,
			content:
				`Here is a quick structured answer for **${userText}**:\n\n- All windows support **3 live modes**: \`popover\`, \`modal\`, and \`fullscreen\`.\n- Assistant messages escape raw HTML before parsing headings, lists, quotes, and code blocks.\n- Try the Copy, Thumbs Up/Down, Retry, and follow-up suggestion controls below.`,
			citations: [{ label: 'HiAi-UI Playground', href: 'https://hiai.gg/ui' }],
			suggestions: [
				'How do 4-axis themes work?',
				'Show DocsMint editor snippet',
				'How does cookie consent sync with Legal?',
			],
		};
	}

	// Lazy-loaded DocsMint TipTap editor state
	const INITIAL_DOC_MD = `# HiAi-UI & DocsMint Editor

Write cleanly with **bold**, *italic*, \`inline code\`, links like [DocsMint](https://docsmint.com), and structured blocks.

- 4-axis theming across \`hiai\`, \`glass\`, \`material\`, \`minimal\`, \`brutal\`, \`editorial\`
- 10 world languages with automatic **RTL** for Arabic
- 7 open-source emoji packs (zero blank SVGs)

> Switch between **Visual**, **Markdown**, and **JSON** views above to inspect live ProseMirror sync.

\`\`\`ts
import { HiAiEditor, resolveEditorLabels } from '@hiai-gg/hiai-ui/editor';
const labels = resolveEditorLabels('ru');
\`\`\`
`;

	type EditorModule = typeof import('../editor.js');
	let editorMod = $state<EditorModule | null>(null);
	let editorError = $state<string | null>(null);
	let editorMode = $state<'visual' | 'markdown' | 'json'>('visual');
	let editorMarkdown = $state(INITIAL_DOC_MD);
	let editorJson = $state<object>({ type: 'doc', content: [] });

	const editorWordCount = $derived(
		editorMarkdown
			.trim()
			.split(/\s+/)
			.filter(Boolean).length,
	);

	onMount(() => {
		void selectEmojiPack(activeEmojiPack);
		void import('../editor.js')
			.then((mod) => {
				editorMod = mod;
				try {
					editorJson = mod.markdownToJson(editorMarkdown) as object;
				} catch {
					// keep empty doc fallback
				}
			})
			.catch((err) => {
				editorError = err instanceof Error ? err.message : 'Failed to load editor';
			});
	});

	const isRtl = $derived(getLanguageDir(locale) === 'rtl');
	const needsScriptFont = $derived(['zh', 'hi', 'ar', 'bn'].includes(locale));

	$effect(() => {
		if (typeof document !== 'undefined') {
			document.documentElement.lang = locale;
			document.documentElement.dir = getLanguageDir(locale);
		}
	});

	const PLAN_OPTIONS = [
		{ value: 'design-system', label: 'Design System (UI Tokens)' },
		{ value: 'docsmint-editor', label: 'DocsMint Editor Pack' },
		{ value: 'full-platform', label: 'Full Platform (UI + SDK)' },
	] as const;

	const selectedPlanLabel = $derived(
		PLAN_OPTIONS.find((o) => o.value === formPlan)?.label ?? 'Choose bundle...',
	);

	const filteredLanguages = $derived(
		comboboxQuery.trim()
			? TOP_WORLD_LANGUAGES.filter((l) => {
					const q = comboboxQuery.trim().toLowerCase();
					return (
						l.name.toLowerCase().includes(q) ||
						l.englishName.toLowerCase().includes(q) ||
						l.code.toLowerCase().includes(q)
					);
				})
			: TOP_WORLD_LANGUAGES,
	);

	function handleFormSubmit(e: SubmitEvent) {
		e.preventDefault();
		const nextErrors: { name?: string; email?: string; agree?: string } = {};
		if (!formName.trim()) nextErrors.name = 'Please enter your name.';
		if (!formEmail.trim() || !formEmail.includes('@')) nextErrors.email = 'Please enter a valid email address.';
		if (!formAgree) nextErrors.agree = 'Confirm OSS license terms before submitting.';
		formErrors = nextErrors;
		if (Object.keys(nextErrors).length > 0) {
			formBanner = { kind: 'error', message: 'Please fix the highlighted fields below.' };
			toast.error('Form validation failed');
			return;
		}
		formBanner = {
			kind: 'success',
			message: `Saved preferences for ${formName.trim()} (${selectedPlanLabel}, ${formLang.toUpperCase()}, ${formStylePref}).`,
		};
		toast.success(`Submitted for ${formName.trim()}!`);
	}

	function handlePublishConfirm() {
		confirmBusy = true;
		setTimeout(() => {
			confirmBusy = false;
			confirmPublishOpen = false;
			toast.success('Release draft confirmed');
		}, 350);
	}

	function handleDeleteConfirm(reason?: string) {
		confirmBusy = true;
		setTimeout(() => {
			confirmBusy = false;
			confirmDeleteOpen = false;
			toast.success(`Workspace deletion requested${reason ? `: "${reason}"` : ''}`);
		}, 350);
	}

	interface PlaygroundCopy {
		back: string;
		title: string;
		subtitle: string;
		openSheet: string;
		openDrawer: string;
		previewDock: string;
		hideDock: string;
		floatingLabel: string;
		layoutSplit: string;
		layoutRight: string;
		layoutLeft: string;
		navOverview: string;
		navControls: string;
		navEmoji: string;
		navFlags: string;
		navCommerce: string;
		navEditorial: string;
		controlsTitle: string;
		overlaysTitle: string;
		editorialTitle: string;
		editorTitle: string;
		emojiTitle: string;
		emojiHint: string;
		searchEmoji: string;
		size: string;
		source: string;
		author: string;
		license: string;
		flagsTitle: string;
		flagsHint: string;
		commerceTitle: string;
		select: string;
		selected: string;
		compare: string;
		clear: string;
		compareTitle: string;
		sheetTitle: string;
		sheetBody: string;
		copied: string;
		showingAll: string;
		of: string;
		navLabel: string;
		language: string;
		tickerLive: string;
	}

	const COPY: Readonly<Record<WorldLocaleCode, PlaygroundCopy>> = {
		en: {
			back: 'hiai.gg',
			title: 'HiAi-UI Design System',
			subtitle: 'Test 4-axis themes (mode × style × palette × font), top 10 world languages (with RTL), 7 emoji packs (all items shown), live DocsMint editor, forms, dropdowns, dialogs & confirmations.',
			openSheet: 'Open BottomSheet',
			openDrawer: 'Open MobileDrawer',
			previewDock: 'Preview Bottom Dock',
			hideDock: 'Hide Desktop Dock',
			floatingLabel: 'Contacts:',
			layoutSplit: 'Split L+R',
			layoutRight: 'Right',
			layoutLeft: 'Left',
			navOverview: 'Overview',
			navControls: 'Controls',
			navEmoji: 'Emoji',
			navFlags: 'Flags',
			navCommerce: 'Commerce',
			navEditorial: 'Editorial',
			controlsTitle: 'Forms & Validation',
			overlaysTitle: 'Dropdowns, Modals & Confirmations',
			editorialTitle: 'Editorial & Citation',
			editorTitle: 'DocsMint Rich-Text Editor',
			emojiTitle: 'Emoji Collections',
			emojiHint: 'Every item in each pack is rendered below. Click any item to copy its component tag.',
			searchEmoji: 'Filter emojis...',
			size: 'Size',
			source: 'Source',
			author: 'Author',
			license: 'License',
			flagsTitle: 'Round SVG Flags (24 languages)',
			flagsHint: 'Unique-ID safe inline SVGs — zero external CDN calls, zero duplicate mask collisions.',
			commerceTitle: 'Commerce & Comparison',
			select: 'Select',
			selected: 'Selected',
			compare: 'Compare',
			clear: 'Clear',
			compareTitle: 'Side-by-Side Comparison',
			sheetTitle: 'Bottom Sheet Demo',
			sheetBody: 'Press Esc or tap outside to dismiss. Respects safe-area-inset-bottom and dvh.',
			copied: 'Copied!',
			showingAll: 'Showing all',
			of: 'of',
			navLabel: 'Navigation',
			language: 'Language',
			tickerLive: 'Live',
		},
		pt: {
			back: 'hiai.gg',
			title: 'Sistema de Design HiAi-UI',
			subtitle: 'Teste temas em 4 eixos, os 10 principais idiomas (com RTL), 7 pacotes de emoji completos, editor DocsMint ao vivo, formulários, menus e confirmações.',
			openSheet: 'Abrir BottomSheet',
			openDrawer: 'Abrir Menu Lateral',
			previewDock: 'Visualizar Dock',
			hideDock: 'Ocultar Dock',
			floatingLabel: 'Contatos:',
			layoutSplit: 'Dividido E+D',
			layoutRight: 'Direita',
			layoutLeft: 'Esquerda',
			navOverview: 'Visão geral',
			navControls: 'Controles',
			navEmoji: 'Emojis',
			navFlags: 'Bandeiras',
			navCommerce: 'Comércio',
			navEditorial: 'Editorial',
			controlsTitle: 'Formulários e Validação',
			overlaysTitle: 'Menus, Modais e Confirmações',
			editorialTitle: 'Editorial e Citação',
			editorTitle: 'Editor DocsMint',
			emojiTitle: 'Coleções de Emoji',
			emojiHint: 'Todos os itens de cada pacote são exibidos abaixo. Clique para copiar a tag.',
			searchEmoji: 'Filtrar emojis...',
			size: 'Tamanho',
			source: 'Fonte',
			author: 'Autor',
			license: 'Licença',
			flagsTitle: 'Bandeiras SVG Redondas (24 idiomas)',
			flagsHint: 'SVGs inline sem CDN externo e sem colisão de máscaras.',
			commerceTitle: 'Comércio e Comparação',
			select: 'Selecionar',
			selected: 'Selecionado',
			compare: 'Comparar',
			clear: 'Limpar',
			compareTitle: 'Comparação Lado a Lado',
			sheetTitle: 'Demonstração de Sheet',
			sheetBody: 'Pressione Esc ou toque fora para fechar. Respeita safe-area-inset-bottom e dvh.',
			copied: 'Copiado!',
			showingAll: 'Exibindo todos os',
			of: 'de',
			navLabel: 'Navegação',
			language: 'Idioma',
			tickerLive: 'Ativo',
		},
		ru: {
			back: 'hiai.gg',
			title: 'Дизайн-система HiAi-UI',
			subtitle: 'Проверьте 4 оси темизации, топ-10 языков мира (с RTL), 7 полных паков эмоджи, живой редактор DocsMint, формы, выпадающие списки, модалки и подтверждения.',
			openSheet: 'Открыть BottomSheet',
			openDrawer: 'Открыть меню',
			previewDock: 'Показать док',
			hideDock: 'Скрыть док',
			floatingLabel: 'Контакты:',
			layoutSplit: 'Слева + Справа',
			layoutRight: 'Справа',
			layoutLeft: 'Слева',
			navOverview: 'Обзор',
			navControls: 'Контролы',
			navEmoji: 'Эмоджи',
			navFlags: 'Флаги',
			navCommerce: 'Коммерция',
			navEditorial: 'Медиа',
			controlsTitle: 'Формы и валидация',
			overlaysTitle: 'Выпадающие списки, модалки и подтверждения',
			editorialTitle: 'Редакционный блок',
			editorTitle: 'Текстовый редактор DocsMint',
			emojiTitle: 'Коллекции эмоджи',
			emojiHint: 'Показаны ВСЕ эмоджи из каждого пака. Клик копирует тег компонента.',
			searchEmoji: 'Поиск эмоджи...',
			size: 'Размер',
			source: 'Источник',
			author: 'Автор',
			license: 'Лицензия',
			flagsTitle: 'Круглые SVG-флаги (24 языка)',
			flagsHint: 'Inline SVG без внешнего CDN и без конфликта mask id="a".',
			commerceTitle: 'Карточки и сравнение',
			select: 'Выбрать',
			selected: 'Выбрано',
			compare: 'Сравнить',
			clear: 'Очистить',
			compareTitle: 'Сравнение выбранных модулей',
			sheetTitle: 'Демо BottomSheet',
			sheetBody: 'Нажмите Esc или тапните снаружи, чтобы закрыть. Учитывает safe-area-inset-bottom и dvh.',
			copied: 'Скопировано!',
			showingAll: 'Показаны все',
			of: 'из',
			navLabel: 'Навигация',
			language: 'Язык',
			tickerLive: 'Live',
		},
		es: {
			back: 'hiai.gg',
			title: 'Sistema de Diseño HiAi-UI',
			subtitle: 'Prueba temas de 4 ejes, 10 idiomas (con RTL), 7 paquetes de emoji completos, editor DocsMint en vivo, formularios, desplegables y confirmaciones.',
			openSheet: 'Abrir BottomSheet',
			openDrawer: 'Abrir Menú',
			previewDock: 'Ver Dock',
			hideDock: 'Ocultar Dock',
			floatingLabel: 'Contactos:',
			layoutSplit: 'Dividido I+D',
			layoutRight: 'Derecha',
			layoutLeft: 'Izquierda',
			navOverview: 'Resumen',
			navControls: 'Controles',
			navEmoji: 'Emoji',
			navFlags: 'Banderas',
			navCommerce: 'Comercio',
			navEditorial: 'Editorial',
			controlsTitle: 'Formularios y Validación',
			overlaysTitle: 'Desplegables, Modales y Confirmaciones',
			editorialTitle: 'Editorial y Cita',
			editorTitle: 'Editor DocsMint',
			emojiTitle: 'Colecciones de Emoji',
			emojiHint: 'Todos los elementos se muestran abajo. Haz clic para copiar la etiqueta.',
			searchEmoji: 'Filtrar emojis...',
			size: 'Tamaño',
			source: 'Fuente',
			author: 'Autor',
			license: 'Licencia',
			flagsTitle: 'Banderas SVG Redondas (24 idiomas)',
			flagsHint: 'SVG en línea sin CDN externo ni colisiones de ID.',
			commerceTitle: 'Comercio y Comparación',
			select: 'Seleccionar',
			selected: 'Seleccionado',
			compare: 'Comparar',
			clear: 'Limpiar',
			compareTitle: 'Comparación lado a lado',
			sheetTitle: 'Demo de BottomSheet',
			sheetBody: 'Pulsa Esc o toca fuera para cerrar.',
			copied: '¡Copiado!',
			showingAll: 'Mostrando todos',
			of: 'de',
			navLabel: 'Navegación',
			language: 'Idioma',
			tickerLive: 'Activo',
		},
		fr: {
			back: 'hiai.gg',
			title: 'Système de Design HiAi-UI',
			subtitle: 'Testez les thèmes à 4 axes, 10 langues (avec RTL), 7 packs d’emojis complets, éditeur DocsMint en direct, formulaires, menus et confirmations.',
			openSheet: 'Ouvrir BottomSheet',
			openDrawer: 'Ouvrir le menu',
			previewDock: 'Aperçu du dock',
			hideDock: 'Masquer le dock',
			floatingLabel: 'Contacts :',
			layoutSplit: 'Séparé G+D',
			layoutRight: 'Droite',
			layoutLeft: 'Gauche',
			navOverview: 'Aperçu',
			navControls: 'Contrôles',
			navEmoji: 'Emojis',
			navFlags: 'Drapeaux',
			navCommerce: 'Boutique',
			navEditorial: 'Éditorial',
			controlsTitle: 'Formulaires et Validation',
			overlaysTitle: 'Menus, Modales et Confirmations',
			editorialTitle: 'Éditorial et Citation',
			editorTitle: 'Éditeur DocsMint',
			emojiTitle: 'Collections d’Emojis',
			emojiHint: 'Tous les éléments sont affichés ci-dessous. Cliquez pour copier la balise.',
			searchEmoji: 'Filtrer...',
			size: 'Taille',
			source: 'Source',
			author: 'Auteur',
			license: 'Licence',
			flagsTitle: 'Drapeaux SVG Ronds (24 langues)',
			flagsHint: 'SVG en ligne sans CDN externe ni collision d’ID.',
			commerceTitle: 'Commerce et Comparaison',
			select: 'Choisir',
			selected: 'Choisi',
			compare: 'Comparer',
			clear: 'Effacer',
			compareTitle: 'Comparaison côte à côte',
			sheetTitle: 'Démo BottomSheet',
			sheetBody: 'Appuyez sur Échap ou touchez à l’extérieur pour fermer.',
			copied: 'Copié !',
			showingAll: 'Affichage de tous les',
			of: 'sur',
			navLabel: 'Navigation',
			language: 'Langue',
			tickerLive: 'Direct',
		},
		zh: {
			back: 'hiai.gg',
			title: 'HiAi-UI 设计系统',
			subtitle: '体验四轴主题、全球十大语言（支持 RTL）、7 套完整表情包、实时 DocsMint 编辑器、表单、下拉菜单、弹窗与确认框。',
			openSheet: '打开底部面板',
			openDrawer: '打开侧边菜单',
			previewDock: '预览底部坞',
			hideDock: '隐藏底部坞',
			floatingLabel: '联系方式：',
			layoutSplit: '左右分置',
			layoutRight: '右下角',
			layoutLeft: '左下角',
			navOverview: '概览',
			navControls: '控件',
			navEmoji: '表情',
			navFlags: '国旗',
			navCommerce: '商品',
			navEditorial: '内容',
			controlsTitle: '表单与验证',
			overlaysTitle: '下拉菜单、弹窗与确认框',
			editorialTitle: '编辑与引用',
			editorTitle: 'DocsMint 富文本编辑器',
			emojiTitle: '表情集合',
			emojiHint: '下方展示全部表情，点击即可复制组件标签。',
			searchEmoji: '搜索表情...',
			size: '大小',
			source: '来源',
			author: '作者',
			license: '许可证',
			flagsTitle: '圆形 SVG 国旗（24 种语言）',
			flagsHint: '内联 SVG，无需外部 CDN，无重复 ID 冲突。',
			commerceTitle: '商品卡片与对比',
			select: '选择',
			selected: '已选',
			compare: '对比',
			clear: '清空',
			compareTitle: '并排对比',
			sheetTitle: '底部面板演示',
			sheetBody: '按 Esc 或点击外部即可关闭，兼容安全区域与 dvh。',
			copied: '已复制！',
			showingAll: '显示全部',
			of: '/',
			navLabel: '导航',
			language: '语言',
			tickerLive: '实时',
		},
		hi: {
			back: 'hiai.gg',
			title: 'HiAi-UI डिज़ाइन सिस्टम',
			subtitle: '4-एक्सिस थीम, 10 प्रमुख भाषाएँ (RTL सहित), 7 पूर्ण इमोजी पैक, लाइव DocsMint एडिटर, फ़ॉर्म, ड्रॉपडाउन, डायलॉग व कन्फ़र्मेशन आज़माएँ।',
			openSheet: 'BottomSheet खोलें',
			openDrawer: 'मेनू खोलें',
			previewDock: 'डॉक देखें',
			hideDock: 'डॉक छिपाएँ',
			floatingLabel: 'संपर्क:',
			layoutSplit: 'दोनों ओर',
			layoutRight: 'दाएँ',
			layoutLeft: 'बाएँ',
			navOverview: 'अवलोकन',
			navControls: 'कंट्रोल',
			navEmoji: 'इमोजी',
			navFlags: 'झंडे',
			navCommerce: 'कॉमर्स',
			navEditorial: 'संपादकीय',
			controlsTitle: 'फ़ॉर्म और सत्यापन',
			overlaysTitle: 'ड्रॉपडाउन, मॉडल और पुष्टि',
			editorialTitle: 'संपादकीय ब्लॉक',
			editorTitle: 'DocsMint एडिटर',
			emojiTitle: 'इमोजी संग्रह',
			emojiHint: 'नीचे हर पैक के सभी इमोजी दिखाए गए हैं। टैग कॉपी करने के लिए क्लिक करें।',
			searchEmoji: 'इमोजी खोजें...',
			size: 'आकार',
			source: 'स्रोत',
			author: 'लेखक',
			license: 'लाइसेंस',
			flagsTitle: 'गोल SVG झंडे (24 भाषाएँ)',
			flagsHint: 'बिना बाहरी CDN और बिना ID टकराव के इनलाइन SVG।',
			commerceTitle: 'कॉमर्स और तुलना',
			select: 'चुनें',
			selected: 'चयनित',
			compare: 'तुलना करें',
			clear: 'साफ़ करें',
			compareTitle: 'आमने-सामने तुलना',
			sheetTitle: 'BottomSheet डेमो',
			sheetBody: 'बंद करने के लिए Esc दबाएँ या बाहर टैप करें।',
			copied: 'कॉपी हुआ!',
			showingAll: 'सभी दिखा रहे हैं',
			of: 'में से',
			navLabel: 'नेविगेशन',
			language: 'भाषा',
			tickerLive: 'लाइव',
		},
		ar: {
			back: 'hiai.gg',
			title: 'نظام التصميم HiAi-UI',
			subtitle: 'اختبر السمات رباعية المحاور و10 لغات عالمية (مع RTL) و7 حزم إيموجي كاملة ومحرر DocsMint المباشر والنماذج والقوائم والنوافذ والتأكيدات.',
			openSheet: 'فتح BottomSheet',
			openDrawer: 'فتح القائمة',
			previewDock: 'معاينة الشريط السفلي',
			hideDock: 'إخفاء الشريط',
			floatingLabel: 'التواصل:',
			layoutSplit: 'يمين + يسار',
			layoutRight: 'يمين',
			layoutLeft: 'يسار',
			navOverview: 'نظرة عامة',
			navControls: 'العناصر',
			navEmoji: 'إيموجي',
			navFlags: 'الأعلام',
			navCommerce: 'المتجر',
			navEditorial: 'التحرير',
			controlsTitle: 'النماذج والتحقق',
			overlaysTitle: 'القوائم والنوافذ والتأكيدات',
			editorialTitle: 'التحرير والاقتباس',
			editorTitle: 'محرر DocsMint',
			emojiTitle: 'مجموعات الإيموجي',
			emojiHint: 'تظهر جميع العناصر أدناه. انقر فوق أي عنصر لنسخ الوسم.',
			searchEmoji: 'بحث في الإيموجي...',
			size: 'الحجم',
			source: 'المصدر',
			author: 'المؤلف',
			license: 'الترخيص',
			flagsTitle: 'أعلام SVG دائرية (24 لغة)',
			flagsHint: 'ملفات SVG مضمّنة بدون CDN خارجي وبدون تعارض في المعرّفات.',
			commerceTitle: 'المنتجات والمقارنة',
			select: 'اختر',
			selected: 'محدد',
			compare: 'قارن',
			clear: 'مسح',
			compareTitle: 'مقارنة جنباً إلى جنب',
			sheetTitle: 'عرض BottomSheet',
			sheetBody: 'اضغط Esc أو انقر في الخارج للإغلاق.',
			copied: 'تم النسخ!',
			showingAll: 'عرض الكل',
			of: 'من',
			navLabel: 'التنقل',
			language: 'اللغة',
			tickerLive: 'مباشر',
		},
		bn: {
			back: 'hiai.gg',
			title: 'HiAi-UI ডিজাইন সিস্টেম',
			subtitle: '৪-অক্ষের থিম, ১০টি ভাষা (RTL সহ), ৭টি সম্পূর্ণ ইমোজি প্যাক, লাইভ DocsMint এডিটর, ফর্ম, ড্রপডাউন, ডায়ালগ ও কনফার্মেশন পরীক্ষা করুন।',
			openSheet: 'BottomSheet খুলুন',
			openDrawer: 'মেনু খুলুন',
			previewDock: 'ডক দেখুন',
			hideDock: 'ডক লুকান',
			floatingLabel: 'যোগাযোগ:',
			layoutSplit: 'দুই পাশে',
			layoutRight: 'ডানে',
			layoutLeft: 'বামে',
			navOverview: 'সারসংক্ষেপ',
			navControls: 'কন্ট্রোল',
			navEmoji: 'ইমোজি',
			navFlags: 'পতাকা',
			navCommerce: 'কমার্স',
			navEditorial: 'সম্পাদকীয়',
			controlsTitle: 'ফর্ম ও যাচাইকরণ',
			overlaysTitle: 'ড্রপডাউন, মডাল ও নিশ্চিতকরণ',
			editorialTitle: 'সম্পাদকীয় ব্লক',
			editorTitle: 'DocsMint এডিটর',
			emojiTitle: 'ইমোজি সংগ্রহ',
			emojiHint: 'নিচে প্রতিটি প্যাকের সব ইমোজি দেখানো হচ্ছে। ক্লিক করে ট্যাগ কপি করুন।',
			searchEmoji: 'ইমোজি খুঁজুন...',
			size: 'আকার',
			source: 'উৎস',
			author: 'নির্মাতা',
			license: 'লাইসেন্স',
			flagsTitle: 'গোল SVG পতাকা (২৪টি ভাষা)',
			flagsHint: 'কোনো বাহ্যিক CDN ছাড়াই ইনলাইন SVG।',
			commerceTitle: 'কমার্স ও তুলনা',
			select: 'নির্বাচন',
			selected: 'নির্বাচিত',
			compare: 'তুলনা',
			clear: 'মুছুন',
			compareTitle: 'পাশাপাশি তুলনা',
			sheetTitle: 'BottomSheet ডেমো',
			sheetBody: 'বন্ধ করতে Esc চাপুন অথবা বাইরে ট্যাপ করুন।',
			copied: 'কপি হয়েছে!',
			showingAll: 'সবগুলো দেখানো হচ্ছে',
			of: 'এর মধ্যে',
			navLabel: 'নেভিগেশন',
			language: 'ভাষা',
			tickerLive: 'লাইভ',
		},
		id: {
			back: 'hiai.gg',
			title: 'Sistem Desain HiAi-UI',
			subtitle: 'Uji tema 4 sumbu, 10 bahasa (termasuk RTL), 7 paket emoji lengkap, editor DocsMint langsung, formulir, dropdown, dialog & konfirmasi.',
			openSheet: 'Buka BottomSheet',
			openDrawer: 'Buka Menu',
			previewDock: 'Pratinjau Dok',
			hideDock: 'Sembunyikan Dok',
			floatingLabel: 'Kontak:',
			layoutSplit: 'Pisah K+K',
			layoutRight: 'Kanan',
			layoutLeft: 'Kiri',
			navOverview: 'Ringkasan',
			navControls: 'Kontrol',
			navEmoji: 'Emoji',
			navFlags: 'Bendera',
			navCommerce: 'Komersial',
			navEditorial: 'Editorial',
			controlsTitle: 'Formulir & Validasi',
			overlaysTitle: 'Dropdown, Modal & Konfirmasi',
			editorialTitle: 'Editorial & Sitasi',
			editorTitle: 'Editor DocsMint',
			emojiTitle: 'Koleksi Emoji',
			emojiHint: 'Semua emoji ditampilkan di bawah. Klik item untuk menyalin tag komponen.',
			searchEmoji: 'Cari emoji...',
			size: 'Ukuran',
			source: 'Sumber',
			author: 'Pembuat',
			license: 'Lisensi',
			flagsTitle: 'Bendera SVG Bulat (24 bahasa)',
			flagsHint: 'SVG inline tanpa CDN eksternal dan bebas bentrok ID.',
			commerceTitle: 'Produk & Perbandingan',
			select: 'Pilih',
			selected: 'Dipilih',
			compare: 'Bandingkan',
			clear: 'Hapus',
			compareTitle: 'Perbandingan Berdampingan',
			sheetTitle: 'Demo BottomSheet',
			sheetBody: 'Tekan Esc atau ketuk di luar untuk menutup.',
			copied: 'Disalin!',
			showingAll: 'Menampilkan semua',
			of: 'dari',
			navLabel: 'Navigasi',
			language: 'Bahasa',
			tickerLive: 'Aktif',
		},
	};

	const t = $derived(COPY[locale]);

	const PRODUCTS = [
		{
			id: 'kit-a',
			title: 'Core Kit',
			price: '$49',
			compareAtPrice: '$79',
			badge: 'Popular',
			subtitle: '4-axis tokens & Bits UI primitives',
			features: ['24 WCAG AA palettes', '6 surface styles', 'Zero-FOUC SSR script'],
			grad: 'linear-gradient(135deg, #127d77 0%, #3b82f6 100%)',
		},
		{
			id: 'kit-b',
			title: 'Editor Pack',
			price: '$89',
			badge: 'DocsMint',
			subtitle: 'TipTap v3.35 + Markdown + Export',
			features: ['DOCX / MD / Print export', 'Optional Yjs collab', '10 world language labels'],
			grad: 'linear-gradient(135deg, #6d28d9 0%, #ec4899 100%)',
		},
		{
			id: 'kit-c',
			title: 'Mobile Pack',
			price: '$39',
			subtitle: 'Scrollable dock, bottom sheet & FAB stack',
			features: ['HiAi-Sound dock pattern', 'Left / Right / Split FAB', 'Escape & tap dismissal'],
			grad: 'linear-gradient(135deg, #0f172a 0%, #0ea5e9 100%)',
		},
	] as const;

	const dockItems = $derived<MobileDockItem[]>([
		{ id: 'overview', label: t.navOverview, href: '#overview', icon: Home },
		{ id: 'controls', label: t.navControls, href: '#controls', icon: Layers },
		{ id: 'editorial', label: t.navEditorial, href: '#editorial', icon: Newspaper },
		{ id: 'motion', label: 'Motion', href: '#motion-media', icon: Film },
		{ id: 'emoji', label: t.navEmoji, href: '#emoji-showcase', icon: Sparkles },
		{ id: 'flags', label: t.navFlags, href: '#flags-showcase', icon: FlagIcon },
		{ id: 'commerce', label: t.navCommerce, href: '#commerce', icon: ShoppingBag, badge: compareItems.length || undefined },
		{ id: 'integrate', label: 'Integrate', href: '#integration', icon: Cpu },
	]);

	const SEO_JSON_LD = [
		{
			'@context': 'https://schema.org',
			'@type': 'SoftwareApplication',
			name: 'HiAi-UI',
			alternateName: '@hiai-gg/hiai-ui',
			applicationCategory: 'DeveloperApplication',
			operatingSystem: 'Web',
			url: 'https://hiai.gg/ui',
			codeRepository: 'https://github.com/HiAi-gg/hiai-ui',
			license: 'https://opensource.org/licenses/MIT',
			description: 'Unified Svelte 5 + Tailwind CSS v4 + Bits UI design system with 8 surface styles, 32 WCAG AA dual-mode palettes, customizable scrollbars, top 10 world languages (with RTL), 7 lazy emoji packs, shaped/glass SVG flags, motion/parallax/video FX, and extracted DocsMint TipTap editor.',
			offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
		},
		{
			'@context': 'https://schema.org',
			'@type': 'TechArticle',
			headline: 'HiAi-UI & HiAi-SDK Integration Guide',
			url: 'https://hiai.gg/ui#integration',
			description: 'How to integrate @hiai-gg/hiai-ui and @hiai-gg/hiai-sdk in apps, ChatGPT Plugins, MCP servers, and AI coding agents via llms.txt, SKILL.md, and JSON manifests.',
		},
	];

	const compactDockItems = $derived<MobileDockItem[]>([
		{ id: 'overview', label: t.navOverview, href: '#overview', icon: Home },
		{ id: 'editorial', label: t.navEditorial, href: '#editorial', icon: Newspaper },
		{ id: 'motion', label: 'FX', href: '#motion-media', icon: Film },
		{ id: 'emoji', label: t.navEmoji, href: '#emoji-showcase', icon: Sparkles },
		{ id: 'integrate', label: 'API', href: '#integration', icon: Cpu },
	]);

	const activeDockItems = $derived(dockVariant === 'scrollable' ? dockItems : compactDockItems);

	// Keep ThemeCustomizer Emoji Pack selection synced with the Playground gallery
	$effect(() => {
		const desired = theme?.emojiSet;
		if (desired && desired !== 'native' && desired !== activeEmojiPack && BUILTIN_EMOJI_PACK_META.some((p) => p.id === desired)) {
			void selectEmojiPack(desired);
		}
	});

	const AI_SNIPPETS: Readonly<Record<'gemini' | 'claude' | 'chatgpt' | 'mcp' | 'native', string>> = {
		gemini: `// Google Gemini API (@google/genai) + MCP + GEMINI.md
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const rules = await fetch('https://hiai.gg/ui/GEMINI.md').then((r) => r.text());

const res = await ai.interactions.create({
  model: 'gemini-2.5-flash',
  input: 'Create a HiAi-UI Liquid Glass card with Acid Cyber palette.',
  system_instruction: rules,
  tools: [{ type: 'mcp_server', name: 'hiai_ui_docs', url: 'https://your-mcp-host/mcp' }],
});

// Gemini CLI / Antigravity: save rules into project root
// curl -sSL https://hiai.gg/ui/GEMINI.md -o GEMINI.md`,
		claude: `# Claude Code / Claude Desktop / Claude Projects
curl -sSL https://hiai.gg/ui/CLAUDE.md -o CLAUDE.md

// .mcp.json (or claude_desktop_config.json)
{
  "mcpServers": {
    "hiai-ui-docs": {
      "type": "http",
      "url": "https://your-mcp-host.example.com/mcp"
    }
  }
}`,
		chatgpt: `# ChatGPT Custom GPT / Actions Setup
1. Actions -> Import from URL: https://hiai.gg/ui/openapi.json
2. Knowledge -> Upload: https://hiai.gg/ui/SKILL.md and https://hiai.gg/ui/design-tokens.json
3. System prompt rule:
   "Use @hiai-gg/hiai-ui 4-axis tokens, HiAi/HiAi-UI spelling, and lazy /editor subpath."`,
		mcp: `// Universal MCP Server resources (Claude, Gemini, Antigravity, Cursor)
const manifest = await fetch('https://hiai.gg/ui/hiai-ui-manifest.json').then(r => r.json());
const tokens   = await fetch('https://hiai.gg/ui/design-tokens.json').then(r => r.json());
const skill    = await fetch('https://hiai.gg/ui/SKILL.md').then(r => r.text());
// Expose as MCP resources: ui://hiai/manifest, ui://hiai/tokens, ui://hiai/skill`,
		native: `// Native Mobile App Readiness Matrix
// 1. Capacitor / Tauri Mobile (WebView):
//    READY NOW -> bun add @hiai-gg/hiai-ui @hiai-gg/hiai-sdk
//    Includes safe-area insets, touch-action: manipulation, overscroll-contain.
// 2. React Native / Expo:
//    CONTRACTS + TOKENS -> @hiai-gg/hiai-sdk/contracts (pure Zod, zero DOM)
//    + https://hiai.gg/ui/design-tokens.json (Svelte UI stays Web/WebView).
// 3. SwiftUI / Kotlin Compose / Flutter:
//    TOKENS READY -> import https://hiai.gg/ui/design-tokens.json via Style Dictionary.`,
	};

	const SUBPATH_API = [
		{ path: '@hiai-gg/hiai-ui/theme', desc: 'ThemeProvider, ThemeCustomizer, 32 palettes, scrollbars, init script' },
		{ path: '@hiai-gg/hiai-ui/styles/all-styles.css', desc: '8 styles: hiai, glass, material, minimal, brutal, editorial, cyber, pop' },
		{ path: '@hiai-gg/hiai-ui/styles/palettes/extended.css', desc: '16 extended & bold Gen-Z dual-mode palettes (WCAG AA)' },
		{ path: '@hiai-gg/hiai-ui/editor', desc: 'DocsMint TipTap v3.35 rich-text editor (Visual, Markdown, JSON)' },
		{ path: '@hiai-gg/hiai-ui/emoji', desc: '7 lazy-loaded emoji packs (Sensa, EmojiTwo, Lark 36, Dotto, Fun, Drills, Beedii)' },
		{ path: '@hiai-gg/hiai-ui/flags', desc: 'Inline SVG flags with round/square/rect shapes & glass finish' },
		{ path: '@hiai-gg/hiai-ui/mobile', desc: 'Dismissible MobileBottomDock, BottomSheet, multi-variant MobileDrawer' },
		{ path: '@hiai-gg/hiai-ui/floating', desc: 'FloatingDock, FloatingContacts, Feedback & AI Assistant (3 modes)' },
		{ path: '@hiai-gg/hiai-ui/chrome', desc: 'CookieConsentBanner, synced 3-tab LegalTabs, LanguageSelector, SeoHead' },
		{ path: '@hiai-gg/hiai-ui/motion', desc: 'Reveal, ParallaxBand, Tilt3dCard, MarqueeStrip' },
		{ path: '@hiai-gg/hiai-ui/fx', desc: 'GlowBlobs, MeshBackdrop, VideoShowcase (Canvas 2D fallback)' },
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

	const currentEmojiSummary = $derived(
		BUILTIN_EMOJI_PACK_META.find((p) => p.id === activeEmojiPack) ?? BUILTIN_EMOJI_PACK_META[0],
	);

	const currentEmojiPack = $derived(loadedPacks[activeEmojiPack]);

	const visibleEmojiItems = $derived.by(() => {
		const catalog = currentEmojiPack?.catalog ?? [];
		const q = emojiSearch.trim().toLowerCase();
		if (!q) return catalog;
		return catalog.filter(
			(item) => item.id.toLowerCase().includes(q) || item.label.toLowerCase().includes(q),
		);
	});

	const selectedProducts = $derived(
		PRODUCTS.filter((p) => compareItems.some((c) => c.id === p.id)),
	);

	async function selectEmojiPack(id: string) {
		activeEmojiPack = id;
		theme?.setEmojiSet(id);
		if (loadedPacks[id]) return;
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
</script>

<SeoHead
	title="HiAi-UI — Svelte 5 Design System, 8 Bold Styles, 32 Palettes & DocsMint Editor"
	description="Interactive playground for @hiai-gg/hiai-ui and @hiai-gg/hiai-sdk: Liquid Glass, Cyber Neon, Pop 3D, Brutal & Editorial styles, 32 WCAG AA palettes, customizable scrollbars, top 10 world languages, 7 complete emoji packs, shaped & glass SVG flags, parallax/video FX, DocsMint editor, and AI/MCP integration."
	canonical="https://hiai.gg/ui"
	{locale}
	jsonLd={SEO_JSON_LD}
/>

{#if needsScriptFont}
	<FontHead preset={theme?.font ?? 'hiai'} {locale} preconnect={false} />
{/if}

<ReadingProgress />

<div class="relative min-h-screen pb-28 lg:pb-16" dir={isRtl ? 'rtl' : 'ltr'}>
	<header
		class="sticky top-0 border-b border-[var(--surface-border)] bg-[var(--surface-bg)] backdrop-blur-md"
		style="z-index: var(--z-header, 40);"
	>
		<div class="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:px-4">
			<div class="flex min-w-0 items-center gap-2">
				<a
					href="https://hiai.gg"
					class="inline-flex h-8 shrink-0 items-center gap-1 rounded-full border border-border bg-card px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary hover:text-foreground"
					aria-label="Back to hiai.gg"
				>
					<ArrowLeft class="h-3.5 w-3.5 {isRtl ? 'rotate-180' : ''}" aria-hidden="true" />
					<span class="hidden sm:inline">{t.back}</span>
				</a>
				<a href="#overview" class="flex min-w-0 items-center gap-2">
					<HiAiUiLogo size={26} />
					<span class="truncate text-sm font-bold tracking-tight text-foreground sm:text-base">HiAi-UI</span>
				</a>
				<span class="hidden rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold text-accent-foreground md:inline-flex">
					v1.0 alpha
				</span>
			</div>

			<!-- Desktop inline nav (>=1024px) -->
			<nav class="hidden items-center gap-1 lg:flex" aria-label="Primary">
				{#each dockItems as nav (nav.id)}
					<a
						href={nav.href}
						onclick={() => (activeSection = nav.id)}
						class="rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs font-medium transition-colors {activeSection === nav.id ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:text-foreground'}"
					>{nav.label}</a>
				{/each}
			</nav>

			<div class="flex shrink-0 items-center gap-1.5 sm:gap-2">
				<LanguageSelector
					languages={[...TOP_WORLD_LANGUAGES]}
					current={locale}
					preserveOrder={true}
					storageKey="hiai-playground-lang"
					onSelect={(code) => (locale = code as WorldLocaleCode)}
				/>
				<ThemeCustomizer includeExtendedPalettes={true} />
				<ThemeModeToggle allowSystem={true} />
			</div>
		</div>
	</header>

	<TickerStrip
		label={t.tickerLive}
		items={[
			'8 bold styles: HiAi Canon, Liquid Glass, Cyber Neon, Pop 3D, Brutal, Editorial, Material, Minimal',
			'32 WCAG AA dual-mode palettes (64 schemes) + customizable Scrollbar presets',
			'Top 10 world languages (EN, PT, RU, ES, FR, ZH, HI, AR RTL, BN, ID)',
			'7 complete emoji packs (Lark 36, Fun Emoji 30 exact presets, Dotto named)',
			'Live DocsMint TipTap v3.35 rich-text editor + Parallax & Video Showcase',
			'AI/MCP/ChatGPT integration via /ui/llms.txt, /ui/SKILL.md & JSON manifest',
		]}
	/>

	<main class="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:space-y-12 sm:py-10">
		<section
			id="overview"
			class="scroll-mt-20 relative overflow-hidden rounded-[var(--radius-panel)] border border-[var(--surface-border)] bg-[var(--surface-bg)] p-6 sm:p-8"
		>
			<MeshBackdrop intensity="subtle" />
			<div class="relative space-y-4">
				<Breadcrumbs items={[{ label: 'hiai.gg', href: 'https://hiai.gg' }, { label: 'HiAi-UI' }]} />
				<div class="flex items-center gap-3.5">
					<HiAiUiLogo size={48} class="hidden sm:block" />
					<h1 class="text-3xl font-extrabold tracking-tight text-foreground sm:text-5xl">
						{t.title}
					</h1>
				</div>
				<p class="max-w-2xl text-base text-muted-foreground sm:text-lg">
					{t.subtitle}
				</p>
				<div class="flex flex-wrap items-center gap-2.5 pt-2">
					<Button onclick={() => (sheetOpen = true)}>{t.openSheet}</Button>
					<Button variant="outline" onclick={() => (drawerOpen = true)}>{t.openDrawer}</Button>
					<Button
						variant="outline"
						class="hidden lg:inline-flex"
						aria-pressed={previewDockOnDesktop}
						onclick={() => (previewDockOnDesktop = !previewDockOnDesktop)}
					>{previewDockOnDesktop ? t.hideDock : t.previewDock}</Button>
					<div class="inline-flex items-center gap-1 rounded-[var(--radius-control)] border border-[var(--surface-border)] bg-card p-1 text-xs" role="group" aria-label="Bottom dock variant">
						<span class="px-1.5 font-medium text-muted-foreground">Dock:</span>
						{#each [
							{ id: 'scrollable', label: 'Scroll' },
							{ id: 'bar', label: 'Bar (5)' },
							{ id: 'floating-icons', label: 'Icons (5)' },
						] as dv (dv.id)}
							<button
								type="button"
								aria-pressed={dockVariant === dv.id}
								onclick={() => {
									dockVariant = dv.id as 'scrollable' | 'bar' | 'floating-icons';
									dockDismissed = false;
									previewDockOnDesktop = true;
								}}
								class="rounded-[var(--radius-control)] px-2 py-1 font-medium transition-colors {dockVariant === dv.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}"
							>{dv.label}</button>
						{/each}
					</div>
					<div class="inline-flex items-center gap-1 rounded-[var(--radius-control)] border border-[var(--surface-border)] bg-card p-1 text-xs" role="group" aria-label="Floating contacts placement">
						<span class="px-2 font-medium text-muted-foreground">{t.floatingLabel}</span>
						{#each [
							{ id: 'split', label: t.layoutSplit },
							{ id: 'right', label: t.layoutRight },
							{ id: 'left', label: t.layoutLeft },
						] as opt (opt.id)}
							<button
								type="button"
								aria-pressed={floatingLayout === opt.id}
								onclick={() => (floatingLayout = opt.id as 'split' | 'right' | 'left')}
								class="rounded-[var(--radius-control)] px-2.5 py-1 font-medium transition-colors {floatingLayout === opt.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}"
							>{opt.label}</button>
						{/each}
					</div>
					<div class="inline-flex flex-wrap items-center gap-1 rounded-[var(--radius-control)] border border-[var(--surface-border)] bg-card p-1 text-xs" role="group" aria-label="Mobile drawer placement and variant">
						<span class="px-2 font-medium text-muted-foreground">Drawer:</span>
						{#each ['left', 'right'] as s (s)}
							<button
								type="button"
								aria-pressed={drawerSide === s}
								onclick={() => (drawerSide = s as 'left' | 'right')}
								class="rounded-[var(--radius-control)] px-2 py-1 font-medium capitalize transition-colors {drawerSide === s ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}"
							>{s}</button>
						{/each}
						<select
							aria-label="Mobile drawer style variant"
							bind:value={drawerVariant}
							class="h-7 rounded-[var(--radius-control)] border border-border bg-background px-2 text-xs font-medium text-foreground"
						>
							<option value="auto">Auto (by theme)</option>
							<option value="compact">Compact</option>
							<option value="floating">Floating Card</option>
							<option value="editorial">Editorial</option>
							<option value="fullscreen">Fullscreen Bold</option>
						</select>
					</div>
					{#if theme}
						<span class="rounded-full border border-border bg-card/70 px-3 py-1 text-xs text-muted-foreground">
							{theme.resolvedMode} · {theme.style} · {theme.palette} · sb:{theme.scrollbar} · {theme.emojiSet} · {locale.toUpperCase()}
						</span>
					{/if}
				</div>
			</div>
		</section>

		<Reveal>
			<section id="controls" class="scroll-mt-20 grid gap-4 lg:grid-cols-2">
				<!-- Card 1: Validated Form & Inputs -->
				<form class="hiai-surface space-y-4 p-5" data-slot="card" onsubmit={handleFormSubmit} novalidate>
					<div class="flex items-center justify-between gap-2">
						<h2 class="text-lg font-semibold text-foreground">{t.controlsTitle}</h2>
						<span class="rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-medium text-accent-foreground">Bits UI + Validation</span>
					</div>

					<FormNotification
						kind={formBanner?.kind ?? 'info'}
						message={formBanner?.message ?? null}
						dismissible={true}
						onDismiss={() => (formBanner = null)}
					/>

					<div class="grid gap-3 sm:grid-cols-2">
						<Field label="Full name" forId="pg-name" required={true}>
							<Input
								id="pg-name"
								bind:value={formName}
								placeholder="Alex Rivera"
								aria-invalid={formErrors.name ? 'true' : undefined}
							/>
							<FieldError message={formErrors.name} />
						</Field>

						<Field label="Email address" forId="pg-email" required={true}>
							<Input
								id="pg-email"
								type="email"
								bind:value={formEmail}
								placeholder="alex@example.com"
								aria-invalid={formErrors.email ? 'true' : undefined}
							/>
							<FieldError message={formErrors.email} />
						</Field>
					</div>

					<div class="grid gap-3 sm:grid-cols-2">
						<Field label="Bundle (Select)" forId="pg-select">
							<SelectRoot type="single" bind:value={formPlan}>
								<SelectTrigger id="pg-select" class="w-full" aria-label="Choose bundle">
									<span>{selectedPlanLabel}</span>
									<ChevronsUpDown class="h-4 w-4 opacity-50" aria-hidden="true" />
								</SelectTrigger>
								<SelectContent>
									{#each PLAN_OPTIONS as opt (opt.value)}
										<SelectItem value={opt.value} label={opt.label} />
									{/each}
								</SelectContent>
							</SelectRoot>
						</Field>

						<Field label="Locale (Combobox)" forId="pg-combo">
							<Combobox.Root type="single" bind:value={formLang} onOpenChange={(o) => { if (!o) comboboxQuery = ''; }}>
								<div class="relative flex items-center">
									<Combobox.Input
										id="pg-combo"
										class="flex h-9 w-full rounded-md border border-input bg-transparent px-3 pr-8 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
										placeholder="Search 10 languages..."
										oninput={(e) => (comboboxQuery = (e.currentTarget as HTMLInputElement).value)}
									/>
									<Combobox.Trigger class="absolute right-2 text-muted-foreground hover:text-foreground" aria-label="Toggle language list">
										<ChevronsUpDown class="h-4 w-4" aria-hidden="true" />
									</Combobox.Trigger>
								</div>
								<Combobox.Content>
									{#each filteredLanguages as lang (lang.code)}
										<Combobox.Item value={lang.code} label="{lang.name} ({lang.englishName})">
											<span class="inline-flex items-center gap-2">
												<Flag code={lang.code} size={15} decorative />
												<span>{lang.name}</span>
											</span>
										</Combobox.Item>
									{/each}
								</Combobox.Content>
							</Combobox.Root>
						</Field>
					</div>

					<Field label="Project notes" forId="pg-notes">
						<Textarea id="pg-notes" bind:value={formNotes} rows={2} placeholder="EN / PT / RU / العربية / 中文..." />
					</Field>

					<div class="space-y-2">
						<span class="text-xs font-medium text-foreground">Preferred surface style (RadioGroup)</span>
						<RadioGroup bind:value={formStylePref} class="flex flex-wrap gap-4">
							{#each [
								{ id: 'hiai', label: 'HiAi Canon' },
								{ id: 'glass', label: 'Glass' },
								{ id: 'editorial', label: 'Editorial' },
							] as item (item.id)}
								<label class="inline-flex cursor-pointer items-center gap-2 text-xs text-foreground">
									<RadioGroupItem value={item.id} />
									<span>{item.label}</span>
								</label>
							{/each}
						</RadioGroup>
					</div>

					<div class="flex flex-wrap items-center justify-between gap-3 pt-1">
						<div class="space-y-1.5">
							<label class="inline-flex cursor-pointer items-center gap-2 text-xs text-foreground">
								<Checkbox bind:checked={formAgree} />
								<span>Accept MIT OSS terms</span>
							</label>
							<FieldError message={formErrors.agree} />
						</div>
						<label class="inline-flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
							<Switch bind:checked={formNewsletter} ariaLabel="Subscribe to release updates" />
							<span>Release notes</span>
						</label>
					</div>

					<div class="flex flex-wrap gap-2 pt-1">
						<Button type="submit">
							<Send class="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
							Submit Form
						</Button>
						<Button
							type="button"
							variant="outline"
							onclick={() => {
								formName = '';
								formEmail = '';
								formNotes = '';
								formAgree = false;
								formErrors = {};
								formBanner = null;
							}}
						>Reset</Button>
					</div>
				</form>

				<!-- Card 2: Dropdowns, Popovers, Dialogs & Confirmations -->
				<div class="hiai-surface space-y-4 p-5" data-slot="card">
					<h2 class="text-lg font-semibold text-foreground">{t.overlaysTitle}</h2>
					<Alert variant="info" title="Portal-Safe Overlays">
						All Dropdowns, Selects, Comboboxes, Popovers, Dialogs, and ConfirmDialogs portal cleanly above sticky headers and floating docks.
					</Alert>

					<div class="flex flex-wrap gap-2.5">
						<DropdownMenu.Root>
							<DropdownMenu.Trigger>
								{#snippet child({ props })}
									<Button {...props} variant="outline">
										<MoreHorizontal class="mr-1.5 h-4 w-4" aria-hidden="true" />
										Actions Menu
									</Button>
								{/snippet}
							</DropdownMenu.Trigger>
							<DropdownMenu.Content>
								<DropdownMenu.Item onSelect={() => toast.info('Duplicated draft')}>
									<Copy class="mr-2 h-4 w-4" aria-hidden="true" />
									<span>Duplicate item</span>
								</DropdownMenu.Item>
								<DropdownMenu.Item onSelect={() => (dialogOpen = true)}>
									<FileText class="mr-2 h-4 w-4" aria-hidden="true" />
									<span>Open modal dialog</span>
								</DropdownMenu.Item>
								<DropdownMenu.Separator />
								<DropdownMenu.Item
									class="text-destructive focus:text-destructive"
									onSelect={() => (confirmDeleteOpen = true)}
								>
									<Trash2 class="mr-2 h-4 w-4" aria-hidden="true" />
									<span>Delete workspace…</span>
								</DropdownMenu.Item>
							</DropdownMenu.Content>
						</DropdownMenu.Root>

						<Popover.Root>
							<Popover.Trigger>
								{#snippet child({ props })}
									<Button {...props} variant="outline">
										<SlidersHorizontal class="mr-1.5 h-4 w-4" aria-hidden="true" />
										Popover
									</Button>
								{/snippet}
							</Popover.Trigger>
							<Popover.Content>
								<div class="space-y-3">
									<div>
										<h3 class="text-sm font-semibold text-foreground">Quick Inspector</h3>
										<p class="text-xs text-muted-foreground">Contextual settings anchored cleanly to its trigger.</p>
									</div>
									<label class="flex items-center justify-between text-xs text-foreground">
										<span>Compact density</span>
										<Switch bind:checked={popoverCompact} ariaLabel="Compact density" />
									</label>
									<Popover.Close>
										{#snippet child({ props })}
											<Button {...props} size="sm" variant="outline" class="w-full">Done</Button>
										{/snippet}
									</Popover.Close>
								</div>
							</Popover.Content>
						</Popover.Root>

						<Button variant="outline" onclick={() => (dialogOpen = true)}>
							Open Dialog
						</Button>

						<Button onclick={() => (confirmPublishOpen = true)}>
							<Rocket class="mr-1.5 h-4 w-4" aria-hidden="true" />
							Confirm Publish
						</Button>

						<Button variant="destructive" onclick={() => (confirmDeleteOpen = true)}>
							<AlertTriangle class="mr-1.5 h-4 w-4" aria-hidden="true" />
							Delete (w/ Reason)
						</Button>
					</div>

					<ProgressBar label="System readiness (UI + SDK parity)" value={96} showValue />

					<Disclosure title="Keyboard & Dismissal Contract">
						Every floating menu, popover, dialog, confirmation modal, and bottom sheet supports <code>Escape</code>, outside click/tap dismissal, and focus-visible rings matching the active theme palette.
					</Disclosure>

					<div class="flex flex-wrap gap-2 pt-1">
						<Button size="sm" variant="secondary" onclick={() => toast.success('Saved successfully!')}>Toast Success</Button>
						<Button size="sm" variant="secondary" onclick={() => toast.warning('Check unsaved changes')}>Toast Warning</Button>
						<Button size="sm" variant="secondary" onclick={() => toast.error('Network request failed')}>Toast Error</Button>
					</div>
				</div>
			</section>
		</Reveal>

		<!-- Editorial & LIVE DocsMint Rich-Text Editor (always visible, never trapped at opacity: 0) -->
		<Reveal immediate={true}>
			<section id="editorial" class="scroll-mt-20 space-y-4">
				<div class="hiai-surface overflow-hidden" data-slot="card">
					<div class="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3.5">
						<div class="space-y-0.5">
							<h2 class="text-lg font-bold text-foreground">{t.editorTitle}</h2>
							<p class="text-xs text-muted-foreground">
								Extracted from <a href="https://docsmint.com" target="_blank" rel="noopener noreferrer" class="text-primary underline">DocsMint</a> (TipTap v3.35 · ProseMirror · Markdown · JSON) — <span class="tabular-nums">{editorWordCount} words</span>
							</p>
						</div>
						<div class="inline-flex items-center gap-1 rounded-[var(--radius-control)] border border-border bg-muted/60 p-1 text-xs" role="tablist" aria-label="Editor view mode">
							<button
								type="button"
								role="tab"
								aria-selected={editorMode === 'visual'}
								onclick={() => (editorMode = 'visual')}
								class="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 py-1 font-medium transition-colors {editorMode === 'visual' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}"
							>
								<Eye class="h-3.5 w-3.5" aria-hidden="true" />
								Visual
							</button>
							<button
								type="button"
								role="tab"
								aria-selected={editorMode === 'markdown'}
								onclick={() => (editorMode = 'markdown')}
								class="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 py-1 font-medium transition-colors {editorMode === 'markdown' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}"
							>
								<FileText class="h-3.5 w-3.5" aria-hidden="true" />
								Markdown
							</button>
							<button
								type="button"
								role="tab"
								aria-selected={editorMode === 'json'}
								onclick={() => (editorMode = 'json')}
								class="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 py-1 font-medium transition-colors {editorMode === 'json' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}"
							>
								<Code class="h-3.5 w-3.5" aria-hidden="true" />
								JSON
							</button>
						</div>
					</div>

					<div class="min-h-[340px] bg-background">
						{#if editorError}
							<div class="p-5">
								<Alert variant="destructive" title="Editor failed to load">{editorError}</Alert>
							</div>
						{:else if !editorMod}
							<div class="space-y-3 p-6">
								<div class="h-8 w-2/3 animate-pulse rounded bg-muted"></div>
								<div class="h-4 w-full animate-pulse rounded bg-muted"></div>
								<div class="h-4 w-5/6 animate-pulse rounded bg-muted"></div>
								<div class="h-4 w-4/6 animate-pulse rounded bg-muted"></div>
							</div>
						{:else if editorMode === 'visual'}
							{@const EditorComp = editorMod.HiAiEditor}
							<EditorComp
								content={editorMarkdown}
								contentJson={editorJson}
								placeholder={editorMod.resolveEditorLabels(locale).placeholder}
								onUpdate={(out) => {
									editorMarkdown = out.markdown;
									editorJson = out.json;
								}}
							/>
						{:else if editorMode === 'markdown'}
							{@const MdComp = editorMod.MarkdownToggle}
							<MdComp
								content={editorMarkdown}
								onUpdate={(out) => {
									editorMarkdown = out.markdown;
									editorJson = out.json;
								}}
							/>
						{:else}
							{@const JsonComp = editorMod.JsonToggle}
							<div class="p-4">
								<JsonComp value={editorJson} />
							</div>
						{/if}
					</div>
				</div>

				<div class="hiai-surface space-y-4 p-5" data-slot="card">
					<h3 class="text-base font-semibold text-foreground">{t.editorialTitle}</h3>
					<LeadStory
						kicker="Architecture"
						title="One design core across docs, admin dashboards, commerce, and newsrooms"
						summary="Switching data-style swaps every card, popover, header, editor toolbar, and mobile dock cleanly without duplicating components."
						author="HiAi-UI Core"
						date="2026-12-26"
					/>
					<ProvenanceNote source="DocsMint Editor Extraction" updatedAt="v1.0" href="https://docsmint.com" />
				</div>
			</section>
		</Reveal>

		<!-- Motion, Parallax & Video Showcase -->
		<section id="motion-media" class="scroll-mt-20 space-y-5">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<div class="space-y-0.5">
					<h2 class="text-xl font-bold text-foreground">Motion, Parallax & Video</h2>
					<p class="text-xs text-muted-foreground">
						Scroll-driven parallax, pointer 3D tilt cards, infinite marquee, ambient mesh backdrop, and interactive theme-reactive video showcase (all <code>prefers-reduced-motion</code> safe).
					</p>
				</div>
				<span class="rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-semibold text-accent-foreground">FX + Motion</span>
			</div>

			<MarqueeStrip
				items={[
					'Liquid Glass',
					'Cyber Neon',
					'Pop 3D',
					'Brutal Ink',
					'Acid Cyber',
					'Hyper Bubblegum',
					'Y2K Chrome',
					'Synthwave Sunset',
					'DocsMint Editor',
					'7 Emoji Packs',
				]}
				speed={22}
			/>

			<ParallaxBand speed={44} class="p-6 sm:p-10">
				<div class="mx-auto max-w-2xl space-y-3 text-center">
					<span class="inline-flex rounded-full border border-border bg-card/70 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary backdrop-blur-md">
						Scroll-linked ParallaxBand
					</span>
					<h3 class="text-2xl font-extrabold tracking-tight text-foreground sm:text-4xl">
						Depth that reacts to your scroll & active palette
					</h3>
					<p class="text-sm text-muted-foreground">
						GPU-composited <code>translate3d</code> layers blend seamlessly with Liquid Glass, Cyber Neon, and all 32 dual-mode color schemes.
					</p>
				</div>
			</ParallaxBand>

			<div class="grid gap-4 md:grid-cols-3">
				<Tilt3dCard>
					<div class="space-y-2">
						<div class="text-xs font-bold uppercase tracking-wider text-primary">Tilt3dCard · 01</div>
						<h3 class="text-lg font-extrabold text-foreground">Interactive Glare</h3>
						<p class="text-xs leading-relaxed text-muted-foreground">Move your cursor across this card for smooth perspective tilt and dynamic specular light reflection.</p>
					</div>
				</Tilt3dCard>
				<Tilt3dCard>
					<div class="space-y-2">
						<div class="text-xs font-bold uppercase tracking-wider text-primary">Tilt3dCard · 02</div>
						<h3 class="text-lg font-extrabold text-foreground">Theme-Reactive</h3>
						<p class="text-xs leading-relaxed text-muted-foreground">Automatically inherits <code>--surface-bg</code>, <code>--surface-border</code>, and <code>--surface-shadow</code> from all 8 styles.</p>
					</div>
				</Tilt3dCard>
				<Tilt3dCard>
					<div class="space-y-2">
						<div class="text-xs font-bold uppercase tracking-wider text-primary">Tilt3dCard · 03</div>
						<h3 class="text-lg font-extrabold text-foreground">Accessible FX</h3>
						<p class="text-xs leading-relaxed text-muted-foreground">Instantly flattens transforms and halts marquee/orb animations when <code>prefers-reduced-motion</code> is enabled.</p>
					</div>
				</Tilt3dCard>
			</div>

			<div class="grid gap-4 lg:grid-cols-12 lg:items-stretch">
				<div class="lg:col-span-7">
					<VideoShowcase
						title="HiAi-UI Theme-Reactive Reel"
						subtitle="Working Play/Pause, Stop (00:00), Speed (0.5×–2×), Loop, Volume & Scrub — pass src='...' for any MP4/WebM."
						badge="LIVE FX"
						autoplay={false}
					/>
				</div>
				<div class="flex flex-col justify-center lg:col-span-5">
					<AudioPlayer
						title="Ambient UI Pulse"
						artist="HiAi-UI Offline Synth Demo · Play · Stop · Speed · Volume"
						durationSeconds={24}
						class="h-full justify-between"
					/>
				</div>
			</div>
		</section>

		<!-- Emoji Collections (ALL items rendered, lazy loaded per pack!) -->
		<Reveal delayMs={40}>
			<section id="emoji-showcase" class="scroll-mt-20 hiai-surface space-y-5 p-5 sm:p-6" data-slot="card">
				<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
					<div class="space-y-1">
						<h2 class="text-xl font-bold text-foreground">{t.emojiTitle} ({BUILTIN_EMOJI_PACK_META.length})</h2>
						<p class="text-xs text-muted-foreground">{t.emojiHint}</p>
					</div>
					<div class="flex flex-wrap items-center gap-3">
						<div class="relative">
							<Search class="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
							<input
								type="search"
								bind:value={emojiSearch}
								placeholder={t.searchEmoji}
								class="h-8 w-44 rounded-[var(--radius-control)] border border-input bg-background pl-8 pr-2.5 text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
							/>
						</div>
						<label class="flex items-center gap-2 text-xs text-muted-foreground">
							<span>{t.size}: <strong class="tabular-nums text-foreground">{emojiSize}px</strong></span>
							<input
								type="range"
								min="20"
								max="72"
								step="4"
								bind:value={emojiSize}
								class="w-24 accent-primary"
							/>
						</label>
					</div>
				</div>

				<div class="flex flex-wrap gap-2" role="tablist" aria-label={t.emojiTitle}>
					{#each BUILTIN_EMOJI_PACK_META as pack (pack.id)}
						{@const isActive = activeEmojiPack === pack.id}
						<button
							type="button"
							role="tab"
							aria-selected={isActive}
							onclick={() => selectEmojiPack(pack.id)}
							class="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors {isActive ? 'border-primary bg-primary text-primary-foreground shadow-sm' : 'border-border bg-card text-foreground hover:bg-muted'}"
						>
							{#if pack.previewThumb}
								<img src={pack.previewThumb} alt="" class="h-5 w-5 shrink-0 object-contain" aria-hidden="true" />
							{:else}
								<span class="text-sm leading-none" aria-hidden="true">{pack.previewChar}</span>
							{/if}
							<span>{pack.label}</span>
							<span class={isActive ? 'opacity-90' : 'text-muted-foreground'}>{pack.countLabel}</span>
						</button>
					{/each}
				</div>

				<div class="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] border border-border bg-muted/50 px-3.5 py-2.5 text-xs">
					<div class="flex items-center gap-3">
						{#if currentEmojiSummary.previewThumb}
							<img
								src={currentEmojiSummary.previewThumb}
								alt={currentEmojiSummary.label}
								class="h-10 w-10 shrink-0 rounded-[var(--radius-control)] border border-border bg-card p-1 object-contain"
							/>
						{/if}
						<div class="space-y-0.5">
							<div class="font-semibold text-foreground">
								{currentEmojiSummary.label} — <span class="font-normal text-muted-foreground">{currentEmojiSummary.description}</span>
							</div>
							<div class="text-muted-foreground">
								{t.author}: <span class="text-foreground">{currentEmojiSummary.author}</span> · {t.license}: <span class="font-medium text-foreground">{currentEmojiSummary.license}</span>
							</div>
						</div>
					</div>
					<a
						href={currentEmojiSummary.sourceUrl}
						target="_blank"
						rel="noopener noreferrer"
						class="font-medium text-primary underline"
					>{t.source} ↗</a>
				</div>

				{#if emojiLoading && !currentEmojiPack}
					<div class="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10">
						{#each Array(20) as _, i (i)}
							<div class="h-16 animate-pulse rounded-[var(--radius-control)] border border-border bg-muted/60"></div>
						{/each}
					</div>
				{:else}
					<div class="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10">
						{#each visibleEmojiItems as item (item.id)}
							<button
								type="button"
								onclick={() => copyShortcode(item.id)}
								title={item.label}
								style="content-visibility: auto; contain-intrinsic-size: 72px 72px;"
								class="flex flex-col items-center justify-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-card p-2.5 text-foreground transition-colors hover:border-primary hover:bg-accent"
							>
								<Emoji name={item.id} set={currentEmojiSummary.id} size={emojiSize} />
								<span class="w-full truncate text-center text-[10px] font-medium text-foreground">
									{copiedEmoji === item.id ? t.copied : item.label}
								</span>
							</button>
						{/each}
					</div>
				{/if}

				<p class="text-xs text-muted-foreground">
					{t.showingAll} <strong class="tabular-nums">{visibleEmojiItems.length}</strong> {t.of} <strong class="tabular-nums">{currentEmojiPack?.catalog.length ?? currentEmojiSummary.count}</strong> — <strong>{currentEmojiSummary.label}</strong>.
				</p>
			</section>
		</Reveal>

		<Reveal delayMs={60}>
			<section id="flags-showcase" class="scroll-mt-20 hiai-surface space-y-4 p-5 sm:p-6" data-slot="card">
				<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
					<div class="space-y-1">
						<h2 class="text-xl font-bold text-foreground">SVG Flags (24 languages)</h2>
						<p class="text-xs text-muted-foreground">{t.flagsHint}</p>
					</div>
					<div class="flex flex-wrap items-center gap-2 text-xs">
						<div class="inline-flex items-center gap-1 rounded-[var(--radius-control)] border border-border bg-muted/40 p-1" role="group" aria-label="Flag shape">
							{#each [
								{ id: 'round', label: 'Round' },
								{ id: 'square', label: 'Square' },
								{ id: 'rect', label: 'Rect' },
							] as sh (sh.id)}
								<button
									type="button"
									aria-pressed={flagShape === sh.id}
									onclick={() => (flagShape = sh.id as FlagShape)}
									class="rounded-[var(--radius-control)] px-2.5 py-1 font-medium transition-colors {flagShape === sh.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}"
								>{sh.label}</button>
							{/each}
						</div>
						<div class="inline-flex items-center gap-1 rounded-[var(--radius-control)] border border-border bg-muted/40 p-1" role="group" aria-label="Flag finish">
							{#each [
								{ id: 'flat', label: 'Flat' },
								{ id: 'glass', label: 'Glass' },
							] as fn (fn.id)}
								<button
									type="button"
									aria-pressed={flagFinish === fn.id}
									onclick={() => (flagFinish = fn.id as FlagFinish)}
									class="rounded-[var(--radius-control)] px-2.5 py-1 font-medium transition-colors {flagFinish === fn.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}"
								>{fn.label}</button>
							{/each}
						</div>
					</div>
				</div>
				<div class="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
					{#each CANON_LANGUAGES as lang (lang.code)}
						<div class="flex items-center gap-2 rounded-[var(--radius-control)] border border-border bg-card px-2.5 py-2 text-xs">
							<Flag code={lang.code} size={22} shape={flagShape} finish={flagFinish} label={lang.name} />
							<div class="min-w-0">
								<div class="font-semibold uppercase text-foreground">{lang.code}</div>
								<div class="truncate text-[10px] text-muted-foreground">{lang.name}</div>
							</div>
						</div>
					{/each}
				</div>
			</section>
		</Reveal>

		<Reveal delayMs={80}>
			<section id="commerce" class="scroll-mt-20 space-y-4">
				<div class="flex items-center justify-between">
					<h2 class="text-xl font-bold text-foreground">{t.commerceTitle}</h2>
					<BookmarkButton {saved} onToggle={() => (saved = !saved)} />
				</div>
				<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{#each PRODUCTS as item (item.id)}
						{@const isSelected = compareItems.some((c) => c.id === item.id)}
						<div class="space-y-2">
							<ProductCard
								title={item.title}
								price={item.price}
								compareAtPrice={'compareAtPrice' in item ? item.compareAtPrice : undefined}
								badge={'badge' in item ? item.badge : undefined}
								subtitle={item.subtitle}
								selected={isSelected}
								actionLabel={t.select}
								selectedLabel={t.selected}
								onAction={() => toggleCompare({ id: item.id, title: item.title, subtitle: item.price })}
							>
								{#snippet cover()}
									<div
										class="flex h-full w-full items-center justify-center p-6 text-white"
										style="background: {item.grad};"
									>
										<div class="text-center">
											<div class="text-2xl font-extrabold tracking-tight drop-shadow-sm">{item.title}</div>
											<div class="mt-1 text-xs font-medium opacity-90">{item.price}</div>
										</div>
									</div>
								{/snippet}
							</ProductCard>
							<CompareButton
								active={isSelected}
								label={t.compare}
								activeLabel={t.selected}
								onToggle={() => toggleCompare({ id: item.id, title: item.title, subtitle: item.price })}
							/>
						</div>
					{/each}
				</div>
			</section>
		</Reveal>
		<!-- Reference Style Kits: Travel Postcard, Streetwear Color-Wall & Storybook Shop -->
		<section id="reference-kits" class="scroll-mt-20 space-y-6">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<div class="space-y-0.5">
					<h2 class="text-xl font-bold text-foreground">Reference Style Kits (Postcard · Color-Wall · Storybook)</h2>
					<p class="text-xs text-muted-foreground">
						All signature layouts, palettes, typography &amp; commerce patterns absorbed into reusable OSS-clean components. Click any preset chip to preview live.
					</p>
				</div>
				<div class="flex flex-wrap gap-1.5">
					<Button size="sm" variant="outline" onclick={() => applyPreset('travel-postcard', 'editorial', 'travel', 'light')}>
						Postcard Theme
					</Button>
					<Button size="sm" variant="outline" onclick={() => applyPreset('vermilion-editorial', 'brutal', 'modern', 'light')}>
						Color-Wall Theme
					</Button>
					<Button size="sm" variant="outline" onclick={() => applyPreset('storybook-paper', 'material', 'storybook', 'light')}>
						Storybook Theme
					</Button>
				</div>
			</div>

			<!-- 1. Travel Postcard Ticket Panel -->
			<TicketPanel
				eyebrow="Postcard Dispatch · Ticket Pattern"
				title="Coastal Express Weekend"
				summary="Diagonal accent wash, italic condensed display headline, crisp ticket border & signature slanted parallelogram CTA button."
				meta={['Direct Route', 'Flexible Dates', 'Offline Maps']}
				ctaLabel="Explore Deals"
				onCta={() => toast.success('TicketPanel slanted CTA clicked!')}
			/>

			<!-- 2. High-Contrast Split Hero + Zero-Gap Color-Block Wall -->
			<div class="overflow-hidden rounded-[var(--radius-panel)] border border-border">
				<ColorWallTile
					variant="split-hero"
					meta="Drop 04 · Split Hero"
					title="LOUD & CLEAN"
					lead="50/50 high-contrast black/visual split with oversized display type and pill CTA that flips on hover."
					ctaLabel="Open Collection"
					onAction={() => toast.info('Opened color-wall collection')}
				/>
				<div class="grid grid-cols-2 lg:grid-cols-4">
					<ColorWallTile tone="orange" meta="01 · Tone" title="Safety Orange" lead="Guaranteed black ink contrast." ctaLabel="View" onAction={() => applyPreset('solar-rave', 'brutal', 'modern', 'light')} />
					<ColorWallTile tone="lime" meta="02 · Tone" title="Acid Lime" lead="Touch tiles, zero gutters." ctaLabel="View" onAction={() => applyPreset('acid-cyber', 'brutal', 'modern', 'dark')} />
					<ColorWallTile tone="lilac" meta="03 · Tone" title="Lilac Pop" lead="Swipe rail ready on mobile." ctaLabel="View" onAction={() => applyPreset('toxic-violet', 'pop', 'modern', 'light')} />
					<ColorWallTile tone="mint" meta="04 · Tone" title="Studio Mint" lead="Dual-mode safe surfaces." ctaLabel="View" onAction={() => applyPreset('mint-canon', 'hiai', 'hiai', 'light')} />
				</div>
			</div>

			<!-- 3. Boutique Storybook Shop Patterns -->
			<div class="space-y-4">
				<div class="flex flex-wrap items-center justify-between gap-2">
					<h3 class="text-base font-bold text-foreground">Boutique Shop, Utility HUD &amp; Editorial Patterns</h3>
					<div class="flex flex-wrap gap-2">
						<Button size="sm" variant="outline" onclick={() => (searchOpen = true)}>
							<Search class="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
							Search (⌘K)
						</Button>
						<Button size="sm" variant="outline" onclick={() => (ageGateOpen = true)}>
							AgeGate Preview
						</Button>
						<Button size="sm" variant="outline" aria-pressed={showNoise} onclick={() => (showNoise = !showNoise)}>
							{showNoise ? 'Hide Film Grain' : 'Film Grain FX'}
						</Button>
						<Button size="sm" onclick={() => (cartOpen = true)}>
							<ShoppingBag class="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
							Open CartDrawer ({cartItems.reduce((s, i) => s + i.quantity, 0)})
						</Button>
					</div>
				</div>

				<TelemetryBar
					status="ECOSYSTEM READY"
					metrics={[
						{ label: 'Palettes', value: '38 (76 schemes)', tone: 'ok' },
						{ label: 'Styles', value: '8' },
						{ label: 'Fonts', value: '13' },
						{ label: 'Lark SVGs', value: '60', tone: 'ok' },
						{ label: 'OSS Audit', value: '0 issues', tone: 'ok' },
					]}
				/>

				<AffiliateDisclosure variant="card" href="{base}/legal#terms" linkLabel="Disclosure policy" />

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
							{
								question: 'Do all styles keep WCAG AA contrast?',
								answer: 'Yes — every single one of the 34 dual-mode palettes (68 schemes) is verified by automated contrast tests for >= 4.5:1 readability.',
							},
							{
								question: 'Can I mix VideoShowcase and AudioPlayer with real files?',
								answer: 'Pass src="..." pointing to any MP4/WebM or MP3/OGG stream. Without src, both render sleek offline previews with working Pause, Stop, Speed, Volume, and Scrub.',
							},
							{
								question: 'Does CartDrawer close on Escape & backdrop click?',
								answer: 'Yes — it portals cleanly above sticky headers, locks background scroll, and provides an explicit × close button.',
							},
						]}
					/>
					<NewsletterBanner
						eyebrow="Notes & Releases"
						title="Biweekly notes on UI craft & open-source tokens"
						description="Explicit GDPR/LGPD consent checkbox, inline validation, and zero spam."
						ctaLabel="Join List"
						privacyHref="{base}/legal#privacy"
						onSubscribe={(p) => {
							toast.success(`Subscribed ${p.email}`);
						}}
					/>
				</div>
			</div>
		</section>

		<Reveal delayMs={80}>
			<section id="contacts-ai" class="scroll-mt-20 grid gap-4 lg:grid-cols-2">
				<!-- Feedback & Contact Windows -->
				<div class="hiai-surface flex flex-col justify-between gap-4 p-5" data-slot="card">
					<div class="space-y-3">
						<div class="flex items-center justify-between gap-2">
							<div class="flex items-center gap-2">
								<div class="flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] bg-primary text-primary-foreground">
									<MessageCircle class="h-4 w-4" aria-hidden="true" />
								</div>
								<h2 class="text-lg font-bold text-foreground">Contact & Feedback Windows</h2>
							</div>
							<span class="rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-medium text-accent-foreground">3 Modes</span>
						</div>
						<p class="text-xs leading-relaxed text-muted-foreground">
							Launch the feedback window anchored to <code>FloatingContacts</code>, as a centered floating modal, or as a full-screen 2-column support workspace. Switch modes live inside its header without losing form data.
						</p>

						<div class="flex flex-wrap items-center gap-1.5 text-xs">
							<span class="font-medium text-muted-foreground">Style:</span>
							{#each ['default', 'compact', 'glass'] as v (v)}
								<button
									type="button"
									aria-pressed={feedbackVariant === v}
									onclick={() => (feedbackVariant = v as 'default' | 'compact' | 'glass')}
									class="rounded-full border px-2.5 py-0.5 font-medium capitalize transition-colors {feedbackVariant === v ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-foreground hover:bg-muted'}"
								>{v}</button>
							{/each}
						</div>
					</div>

					<div class="flex flex-wrap gap-2">
						<Button size="sm" onclick={() => openFeedback('popover')}>
							<PanelBottomOpen class="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
							Popup from Contacts
						</Button>
						<Button size="sm" variant="outline" onclick={() => openFeedback('modal')}>
							<Square class="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
							Floating Modal
						</Button>
						<Button size="sm" variant="outline" onclick={() => openFeedback('fullscreen')}>
							<Maximize2 class="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
							Full Screen
						</Button>
					</div>
				</div>

				<!-- AI Assistant Windows & Rich Reply Preview -->
				<div class="hiai-surface flex flex-col justify-between gap-4 p-5" data-slot="card">
					<div class="space-y-3">
						<div class="flex items-center justify-between gap-2">
							<div class="flex items-center gap-2">
								<div class="flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] bg-primary text-primary-foreground">
									<Bot class="h-4 w-4" aria-hidden="true" />
								</div>
								<h2 class="text-lg font-bold text-foreground">AI Assistant Windows</h2>
							</div>
							<span class="rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-medium text-accent-foreground">Rich Replies</span>
						</div>

						<!-- Static preview of rich AI response anatomy -->
						<div class="space-y-2 rounded-[var(--radius-control)] border border-border bg-muted/40 p-3 text-xs">
							<div class="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
								<Sparkles class="h-3 w-3 text-primary" aria-hidden="true" />
								<span>Collapsible Reasoning · Code + Copy · Citations · Thumbs · Retry</span>
							</div>
							<div class="rounded border border-border bg-card px-2.5 py-1.5 font-mono text-[11px] text-foreground">
								&lt;AiAssistantWindow bind:mode onSend=&#123;reply&#125; /&gt;
							</div>
						</div>
					</div>

					<div class="flex flex-wrap gap-2">
						<Button size="sm" onclick={() => openAi('popover')}>
							<PanelBottomOpen class="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
							Popup from Contacts
						</Button>
						<Button size="sm" variant="outline" onclick={() => openAi('modal')}>
							<Square class="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
							Floating Modal
						</Button>
						<Button size="sm" variant="outline" onclick={() => openAi('fullscreen')}>
							<Maximize2 class="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
							Full Screen
						</Button>
					</div>
				</div>
			</section>
		</Reveal>

		<Reveal delayMs={90}>
			<section id="legal-cookies" class="scroll-mt-20 space-y-4">
				<div class="hiai-surface flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between" data-slot="card">
					<div class="space-y-1">
						<div class="flex items-center gap-2">
							<Cookie class="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
							<h2 class="text-xl font-bold text-foreground">Cookies & Shared Legal Page (3 Tabs)</h2>
						</div>
						<p class="text-xs text-muted-foreground">
							Preview all 3 cookie consent banner variants — changes sync live with the <strong>Cookie Policy</strong> tab below and with the standalone legal page.
						</p>
					</div>
					<div class="flex flex-wrap items-center gap-2">
						{#each [
							{ id: 'floating', label: 'Floating' },
							{ id: 'bar', label: 'Bottom Bar' },
							{ id: 'card', label: 'Corner Card' },
						] as bv (bv.id)}
							<Button
								size="sm"
								variant="outline"
								onclick={() => {
									cookieBannerVariant = bv.id as 'floating' | 'bar' | 'card';
									cookieBannerOpen = true;
								}}
							>{bv.label}</Button>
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
							href="{base}/legal"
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
		</Reveal>
		<!-- Developer Integration, API Subpaths, Downloads & AI / MCP / ChatGPT Skills Hub -->
		<section id="integration" class="scroll-mt-20 space-y-5">
			<div class="hiai-surface space-y-5 p-5 sm:p-6" data-slot="card">
				<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
					<div class="space-y-1">
						<div class="flex items-center gap-2">
							<Terminal class="h-5 w-5 text-primary" aria-hidden="true" />
							<h2 class="text-xl font-bold text-foreground">Integration, API, MCP & AI Skills</h2>
						</div>
						<p class="text-xs text-muted-foreground">
							MIT open-source packages ready for Svelte 5 apps, ChatGPT Custom GPT Actions, MCP servers, and AI coding agents.
						</p>
					</div>
					<div class="flex flex-wrap gap-2">
						<a
							href="https://github.com/HiAi-gg/hiai-ui"
							target="_blank"
							rel="noopener noreferrer"
							class="inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-card px-3 text-xs font-semibold text-foreground hover:border-primary"
						>
							<Globe class="h-3.5 w-3.5" aria-hidden="true" />
							GitHub UI ↗
						</a>
						<a
							href="https://github.com/HiAi-gg/hiai-sdk"
							target="_blank"
							rel="noopener noreferrer"
							class="inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-card px-3 text-xs font-semibold text-foreground hover:border-primary"
						>
							<Globe class="h-3.5 w-3.5" aria-hidden="true" />
							GitHub SDK ↗
						</a>
					</div>
				</div>

				<!-- Install commands + machine-readable downloads -->
				<div class="grid gap-3 md:grid-cols-2">
					<div class="space-y-2 rounded-[var(--radius-control)] border border-border bg-muted/40 p-3.5">
						<div class="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Install Packages</div>
						{#each [
							{ label: 'Bun', cmd: 'bun add @hiai-gg/hiai-ui @hiai-gg/hiai-sdk' },
							{ label: 'npm', cmd: 'npm install @hiai-gg/hiai-ui @hiai-gg/hiai-sdk' },
						] as inst (inst.label)}
							<div class="flex items-center justify-between gap-2 rounded-[var(--radius-control)] border border-border bg-card px-3 py-2 font-mono text-xs text-foreground">
								<span class="truncate"><span class="mr-2 text-muted-foreground">{inst.label}</span>{inst.cmd}</span>
								<button
									type="button"
									onclick={() => copyText(inst.cmd, `Copied ${inst.label} command`)}
									aria-label="Copy {inst.label} install command"
									class="shrink-0 rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
								>
									<Copy class="h-3.5 w-3.5" aria-hidden="true" />
								</button>
							</div>
						{/each}
					</div>

					<div class="space-y-2 rounded-[var(--radius-control)] border border-border bg-muted/40 p-3.5">
						<div class="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Machine-Readable Specs (SEO / GEO / AI)</div>
						<div class="flex flex-wrap gap-2 pt-1">
							<a
								href="{base}/llms.txt"
								target="_blank"
								class="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground hover:border-primary"
							>
								<BookOpen class="h-3.5 w-3.5 text-primary" aria-hidden="true" />
								llms.txt
							</a>
							<a
								href="{base}/SKILL.md"
								download="SKILL.md"
								class="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground hover:border-primary"
							>
								<Download class="h-3.5 w-3.5 text-primary" aria-hidden="true" />
								SKILL.md
							</a>
							<a
								href="{base}/GEMINI.md"
								download="GEMINI.md"
								class="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground hover:border-primary"
							>
								<Download class="h-3.5 w-3.5 text-primary" aria-hidden="true" />
								GEMINI.md
							</a>
							<a
								href="{base}/CLAUDE.md"
								download="CLAUDE.md"
								class="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground hover:border-primary"
							>
								<Download class="h-3.5 w-3.5 text-primary" aria-hidden="true" />
								CLAUDE.md
							</a>
							<a
								href="{base}/openapi.json"
								target="_blank"
								class="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground hover:border-primary"
							>
								<Code class="h-3.5 w-3.5 text-primary" aria-hidden="true" />
								openapi.json
							</a>
							<a
								href="{base}/design-tokens.json"
								target="_blank"
								class="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground hover:border-primary"
							>
								<Code class="h-3.5 w-3.5 text-primary" aria-hidden="true" />
								design-tokens.json
							</a>
							<a
								href="{base}/hiai-ui-manifest.json"
								target="_blank"
								class="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground hover:border-primary"
							>
								<Code class="h-3.5 w-3.5 text-primary" aria-hidden="true" />
								manifest.json
							</a>
						</div>
						<p class="text-[11px] text-muted-foreground">
							Ready for <strong>Gemini</strong>, <strong>Claude</strong>, <strong>ChatGPT Actions</strong>, <strong>Antigravity</strong>, <strong>Cursor</strong> &amp; <strong>Native Mobile</strong> (SwiftUI / Kotlin / Flutter / RN).
						</p>
					</div>
				</div>

				<!-- Subpath API Table -->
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
										<button
											type="button"
											onclick={() => copyText(row.path, `Copied ${row.path}`)}
											aria-label="Copy {row.path}"
											class="inline-flex h-6 w-6 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
										>
											<Copy class="h-3 w-3" aria-hidden="true" />
										</button>
									</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>

				<!-- AI / MCP / Native Mobile Integration Tabs -->
				<div class="space-y-3 rounded-[var(--radius-control)] border border-border bg-muted/30 p-4">
					<div class="flex flex-wrap items-center justify-between gap-2">
						<div class="text-xs font-bold text-foreground">Connect Gemini, Claude, ChatGPT, MCP &amp; Native Apps</div>
						<div class="flex flex-wrap items-center gap-2">
							<div class="inline-flex flex-wrap gap-1 rounded-[var(--radius-control)] border border-border bg-card p-1 text-xs" role="tablist">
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
							<button
								type="button"
								onclick={() => copyText(AI_SNIPPETS[integrationTab], `Copied ${integrationTab.toUpperCase()} snippet`)}
								class="inline-flex h-8 items-center gap-1 rounded-[var(--radius-control)] border border-border bg-card px-2.5 text-xs font-semibold text-foreground hover:border-primary"
							>
								<Copy class="h-3.5 w-3.5" aria-hidden="true" />
								Copy
							</button>
						</div>
					</div>

					<pre class="overflow-x-auto rounded-[var(--radius-control)] border border-border bg-background p-3 font-mono text-[11px] leading-relaxed text-foreground">{AI_SNIPPETS[integrationTab]}</pre>
				</div>
			</div>
		</section>
	</main>
</div>

<CompareTray
	items={compareItems}
	compareLabel={t.compare}
	clearLabel={t.clear}
	onRemove={(id) => (compareItems = compareItems.filter((c) => c.id !== id))}
	onClear={() => (compareItems = [])}
	onCompare={() => (compareOpen = true)}
/>

{#if floatingLayout === 'split'}
	<FloatingDock position="bottom-left">
		<FloatingContacts
			channels={{
				email: 'hello@example.com',
				website: 'https://hiai.gg',
			}}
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
			channels={{
				email: 'hello@example.com',
				website: 'https://hiai.gg',
			}}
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
	channels={{
		email: 'hello@example.com',
		telegram: 'https://t.me/example',
		website: 'https://hiai.gg',
	}}
	onSubmit={async (payload) => {
		await new Promise((r) => setTimeout(r, 300));
		toast.success(`Feedback sent from ${payload.name} (${payload.category})`);
	}}
/>

<AiAssistantWindow
	bind:open={aiOpen}
	bind:mode={aiMode}
	position={activeFabCorner}
	onSend={demoAiRespond}
/>

<CookieConsentBanner
	bind:open={cookieBannerOpen}
	variant={cookieBannerVariant}
	position={activeFabCorner}
	policyHref="{base}/legal#cookies"
	onDecision={(d) => toast.success(`Cookie preference saved (${d})`)}
/>

<MobileBottomDock
	items={activeDockItems}
	activeId={activeSection}
	variant={dockVariant}
	mobileOnly={previewDockOnDesktop ? false : 'lg'}
	showMenuTrigger={dockVariant !== 'floating-icons'}
	dismissible={true}
	bind:dismissed={dockDismissed}
	onMenuTrigger={() => (drawerOpen = true)}
	onSelect={(item) => (activeSection = item.id)}
/>

<MobileDrawer bind:open={drawerOpen} side={drawerSide} variant={drawerVariant} title={t.navLabel}>
	<div class="space-y-4">
		<a
			href="https://hiai.gg"
			class="flex items-center gap-2 rounded-[var(--radius-control)] border border-border bg-muted/50 px-3 py-2 text-sm font-medium text-foreground hover:bg-accent"
		>
			<ArrowLeft class="h-4 w-4 {isRtl ? 'rotate-180' : ''}" aria-hidden="true" />
			<span>hiai.gg</span>
		</a>

		<div class="space-y-1">
			{#each dockItems as item (item.id)}
				<a
					href={item.href}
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
				</a>
			{/each}
		</div>

		<div class="border-t border-border pt-3">
			<div class="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t.language} ({TOP_WORLD_LANGUAGES.length})</div>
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
				Portaled cleanly to <code>document.body</code> with <code>z-index: 90</code>, backdrop blur, close button, and <code>Escape</code> dismissal.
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
	description="This demonstrates a standard non-destructive confirmation dialog with async busy state."
	confirmLabel="Publish now"
	busy={confirmBusy}
	onConfirm={handlePublishConfirm}
/>

<ConfirmDialog
	bind:open={confirmDeleteOpen}
	variant="destructive"
	title="Delete workspace?"
	description="Destructive actions require an explicit reason before the confirm button unlocks."
	confirmLabel="Delete workspace"
	requireReason={true}
	reasonLabel="Reason for deletion"
	reasonPlaceholder="Explain why this workspace is being removed..."
	busy={confirmBusy}
	onConfirm={handleDeleteConfirm}
/>

<BottomSheet bind:open={compareOpen} title={t.compareTitle}>
	{#if selectedProducts.length === 0}
		<p class="text-sm text-muted-foreground">Select modules above to compare them side by side.</p>
	{:else}
		<div class="grid gap-3 {selectedProducts.length > 1 ? 'sm:grid-cols-2' : 'grid-cols-1'}">
			{#each selectedProducts as prod (prod.id)}
				<div class="rounded-[var(--radius-control)] border border-border bg-card p-3.5 space-y-2">
					<div class="flex items-baseline justify-between gap-2">
						<h3 class="font-bold text-foreground">{prod.title}</h3>
						<span class="font-bold tabular-nums text-primary">{prod.price}</span>
					</div>
					<p class="text-xs text-muted-foreground">{prod.subtitle}</p>
					<ul class="space-y-1 text-xs text-foreground">
						{#each prod.features as feat (feat)}
							<li class="flex items-center gap-1.5">
								<Check class="h-3.5 w-3.5 text-success shrink-0" aria-hidden="true" />
								<span>{feat}</span>
							</li>
						{/each}
					</ul>
				</div>
			{/each}
		</div>
	{/if}
</BottomSheet>

<BottomSheet bind:open={sheetOpen} title={t.sheetTitle}>
	<p class="text-sm text-muted-foreground">{t.sheetBody}</p>
</BottomSheet>

<CartDrawer
	bind:open={cartOpen}
	items={cartItems}
	onUpdateQty={updateCartQty}
	onRemove={removeCartItem}
	onCheckout={() => {
		cartOpen = false;
		toast.success('Proceeding to checkout preview!');
	}}
/>

<SearchModal
	bind:open={searchOpen}
	items={[
		{ id: 'overview', title: 'Overview & Theme Controls', subtitle: '4-axis + scrollbar + dock + drawer', category: 'Core', href: '#overview' },
		{ id: 'editorial', title: 'DocsMint Rich-Text Editor', subtitle: 'Visual / Markdown / JSON', category: 'Editor', href: '#editorial' },
		{ id: 'motion', title: 'Video, Audio & Parallax', subtitle: 'VideoShowcase, AudioPlayer, Tilt3dCard', category: 'FX', href: '#motion-media' },
		{ id: 'emoji', title: '7 Emoji Packs (Lark 60)', subtitle: 'Own-style pack icons & zero blanks', category: 'Assets', href: '#emoji-showcase' },
		{ id: 'flags', title: 'SVG Flags (Round / Square / Rect / Glass)', subtitle: '24 languages inline', category: 'Assets', href: '#flags-showcase' },
		{ id: 'kits', title: 'Reference Style Kits', subtitle: 'TicketPanel, ColorWallTile, CartDrawer, FAQ', category: 'Patterns', href: '#reference-kits' },
		{ id: 'integrate', title: 'Gemini, Claude, ChatGPT & MCP Hub', subtitle: 'GEMINI.md, CLAUDE.md, openapi.json, design-tokens.json', category: 'AI', href: '#integration' },
	]}
/>

<AgeGate
	bind:open={ageGateOpen}
	minAge={18}
	onConfirm={() => toast.success('Age confirmation accepted')}
	onLeave={() => toast.info('Left restricted preview')}
/>

{#if showNoise}
	<NoiseOverlay opacity={0.06} fixed={true} />
{/if}
