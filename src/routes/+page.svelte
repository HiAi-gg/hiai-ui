<script lang="ts">
	import {
		Home,
		Layers,
		Sparkles,
		ShoppingBag,
		Newspaper,
		Flag as FlagIcon,
		ArrowLeft,
		Check,
	} from 'lucide-svelte';
	import { ThemeModeToggle, ThemeCustomizer, getThemeContext } from '../theme/index.js';
	import { MobileBottomDock, BottomSheet, MobileDrawer, type MobileDockItem } from '../mobile/index.js';
	import { FloatingDock, FloatingContacts, ScrollToTop, CompareTray, type CompareItem } from '../floating/index.js';
	import { Emoji, BUILTIN_EMOJI_PACKS } from '../emoji/index.js';
	import { Flag, CANON_LANGUAGES, TOP_WORLD_LANGUAGES, getLanguageDir, type WorldLocaleCode } from '../flags/index.js';
	import { HiAiUiLogo } from '../icons/index.js';
	import { ProductCard, CompareButton, BookmarkButton } from '../commerce/index.js';
	import { TickerStrip, LeadStory, ProvenanceNote } from '../content/index.js';
	import { ReadingProgress, LanguageSelector } from '../chrome/index.js';
	import FontHead from '../components/theme/FontHead.svelte';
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
	let compareOpen = $state(false);
	let previewDockOnDesktop = $state(false);
	let floatingLayout = $state<'split' | 'right' | 'left'>('split');
	let locale = $state<WorldLocaleCode>('en');
	let saved = $state(false);
	let compareItems = $state<CompareItem[]>([]);
	let activeEmojiPack = $state('sensa');
	let emojiSize = $state(36);
	let copiedEmoji = $state<string | null>(null);

	const isRtl = $derived(getLanguageDir(locale) === 'rtl');
	const needsScriptFont = $derived(['zh', 'hi', 'ar', 'bn'].includes(locale));

	$effect(() => {
		if (typeof document !== 'undefined') {
			document.documentElement.lang = locale;
			document.documentElement.dir = getLanguageDir(locale);
		}
	});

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
		editorialTitle: string;
		emojiTitle: string;
		emojiHint: string;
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
		showingFirst: string;
		of: string;
		navLabel: string;
		language: string;
		tickerLive: string;
	}

	const COPY: Readonly<Record<WorldLocaleCode, PlaygroundCopy>> = {
		en: {
			back: 'hiai.gg',
			title: 'HiAi-UI Design System',
			subtitle: 'Test 4-axis themes (mode × style × palette × font), top 10 world languages (with RTL), 7 emoji packs (Sensa, EmojiTwo 3D, Lark Stickers), 24 round flags, mobile dock, and split/dual floating stack.',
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
			controlsTitle: 'Feedback & Controls',
			editorialTitle: 'Editorial & Citation',
			emojiTitle: 'Emoji Collections',
			emojiHint: 'Click any item to copy its component tag. Switching packs also updates the global ThemeProvider emoji set.',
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
			showingFirst: 'Showing first',
			of: 'of',
			navLabel: 'Navigation',
			language: 'Language',
			tickerLive: 'Live',
		},
		pt: {
			back: 'hiai.gg',
			title: 'Sistema de Design HiAi-UI',
			subtitle: 'Teste temas em 4 eixos, os 10 principais idiomas do mundo (com RTL), 7 pacotes de emoji (Sensa, EmojiTwo 3D, Lark Stickers), 24 bandeiras redondas e dock flutuante.',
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
			controlsTitle: 'Feedback e Controles',
			editorialTitle: 'Editorial e Citação',
			emojiTitle: 'Coleções de Emoji',
			emojiHint: 'Clique em qualquer item para copiar a tag do componente. Trocar a aba também atualiza o ThemeProvider.',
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
			showingFirst: 'Exibindo os primeiros',
			of: 'de',
			navLabel: 'Navegação',
			language: 'Idioma',
			tickerLive: 'Ativo',
		},
		ru: {
			back: 'hiai.gg',
			title: 'Дизайн-система HiAi-UI',
			subtitle: 'Проверьте 4 оси темизации, топ-10 языков мира (с RTL), 7 паков эмоджи (Sensa, EmojiTwo 3D, Lark Stickers), 24 круглых флага, нижний док и плавающий стек.',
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
			controlsTitle: 'Обратная связь и формы',
			editorialTitle: 'Редакционный блок',
			emojiTitle: 'Коллекции эмоджи',
			emojiHint: 'Клик по элементу копирует тег компонента. Переключение вкладок меняет глобальный набор в ThemeProvider.',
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
			showingFirst: 'Показаны первые',
			of: 'из',
			navLabel: 'Навигация',
			language: 'Язык',
			tickerLive: 'Live',
		},
		es: {
			back: 'hiai.gg',
			title: 'Sistema de Diseño HiAi-UI',
			subtitle: 'Prueba temas de 4 ejes, los 10 idiomas más hablados (con RTL), 7 paquetes de emoji (Sensa, EmojiTwo 3D, Lark Stickers), 24 banderas redondas y barra móvil.',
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
			controlsTitle: 'Comentarios y Controles',
			editorialTitle: 'Editorial y Cita',
			emojiTitle: 'Colecciones de Emoji',
			emojiHint: 'Haz clic en cualquier elemento para copiar la etiqueta del componente.',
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
			showingFirst: 'Mostrando los primeros',
			of: 'de',
			navLabel: 'Navegación',
			language: 'Idioma',
			tickerLive: 'Activo',
		},
		fr: {
			back: 'hiai.gg',
			title: 'Système de Design HiAi-UI',
			subtitle: 'Testez les thèmes à 4 axes, les 10 langues principales (avec RTL), 7 packs d’emojis (Sensa, EmojiTwo 3D, Lark Stickers), 24 drapeaux ronds et le dock mobile.',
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
			controlsTitle: 'Retours et Contrôles',
			editorialTitle: 'Éditorial et Citation',
			emojiTitle: 'Collections d’Emojis',
			emojiHint: 'Cliquez sur un élément pour copier sa balise de composant.',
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
			showingFirst: 'Affichage des premiers',
			of: 'sur',
			navLabel: 'Navigation',
			language: 'Langue',
			tickerLive: 'Direct',
		},
		zh: {
			back: 'hiai.gg',
			title: 'HiAi-UI 设计系统',
			subtitle: '体验四轴主题、全球十大语言（支持 RTL）、7 套表情包（Sensa、EmojiTwo 3D、Lark 贴纸）、24 枚圆形国旗以及移动端底部坞和浮动按钮组。',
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
			controlsTitle: '反馈与表单控件',
			editorialTitle: '编辑与引用',
			emojiTitle: '表情集合',
			emojiHint: '点击任意表情即可复制组件标签，切换标签页会同步更新全局主题。',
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
			showingFirst: '显示前',
			of: '/',
			navLabel: '导航',
			language: '语言',
			tickerLive: '实时',
		},
		hi: {
			back: 'hiai.gg',
			title: 'HiAi-UI डिज़ाइन सिस्टम',
			subtitle: '4-एक्सिस थीम, दुनिया की 10 प्रमुख भाषाएँ (RTL सहित), 7 इमोजी पैक (Sensa, EmojiTwo 3D, Lark Stickers), 24 गोल झंडे और मोबाइल डॉक का परीक्षण करें।',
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
			controlsTitle: 'फ़ीडबैक और फ़ॉर्म',
			editorialTitle: 'संपादकीय ब्लॉक',
			emojiTitle: 'इमोजी संग्रह',
			emojiHint: 'कंपोनेंट टैग कॉपी करने के लिए किसी भी आइटम पर क्लिक करें।',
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
			showingFirst: 'पहले दिखा रहे हैं',
			of: 'में से',
			navLabel: 'नेविगेशन',
			language: 'भाषा',
			tickerLive: 'लाइव',
		},
		ar: {
			back: 'hiai.gg',
			title: 'نظام التصميم HiAi-UI',
			subtitle: 'اختبر السمات رباعية المحاور، وأكثر 10 لغات انتشاراً في العالم (مع دعم RTL)، و7 حزم إيموجي (Sensa وEmojiTwo 3D وملصقات Lark)، و24 علماً دائرياً وشريط الجوال السفلي.',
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
			controlsTitle: 'التفاعل والنماذج',
			editorialTitle: 'التحرير والاقتباس',
			emojiTitle: 'مجموعات الإيموجي',
			emojiHint: 'انقر فوق أي عنصر لنسخ وسم المكوّن وتحديث المجموعة العالمية.',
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
			showingFirst: 'عرض أول',
			of: 'من',
			navLabel: 'التنقل',
			language: 'اللغة',
			tickerLive: 'مباشر',
		},
		bn: {
			back: 'hiai.gg',
			title: 'HiAi-UI ডিজাইন সিস্টেম',
			subtitle: '৪-অক্ষের থিম, বিশ্বের শীর্ষ ১০টি ভাষা (RTL সহ), ৭টি ইমোজি প্যাক (Sensa, EmojiTwo 3D, Lark Stickers), ২৪টি গোল পতাকা ও মোবাইল ডক পরীক্ষা করুন।',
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
			controlsTitle: 'ফিডব্যাক ও ফর্ম',
			editorialTitle: 'সম্পাদকীয় ব্লক',
			emojiTitle: 'ইমোজি সংগ্রহ',
			emojiHint: 'কম্পোনেন্ট ট্যাগ কপি করতে যেকোনো আইটেমে ক্লিক করুন।',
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
			showingFirst: 'প্রথমটি দেখানো হচ্ছে',
			of: 'এর মধ্যে',
			navLabel: 'নেভিগেশন',
			language: 'ভাষা',
			tickerLive: 'লাইভ',
		},
		id: {
			back: 'hiai.gg',
			title: 'Sistem Desain HiAi-UI',
			subtitle: 'Uji tema 4 sumbu, 10 bahasa utama dunia (termasuk RTL), 7 paket emoji (Sensa, EmojiTwo 3D, Lark Stickers), 24 bendera bulat, dan dok seluler.',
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
			controlsTitle: 'Umpan Balik & Kontrol',
			editorialTitle: 'Editorial & Sitasi',
			emojiTitle: 'Koleksi Emoji',
			emojiHint: 'Klik item mana saja untuk menyalin tag komponen.',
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
			showingFirst: 'Menampilkan pertama',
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
		{ id: 'emoji', label: t.navEmoji, href: '#emoji-showcase', icon: Sparkles },
		{ id: 'flags', label: t.navFlags, href: '#flags-showcase', icon: FlagIcon },
		{ id: 'commerce', label: t.navCommerce, href: '#commerce', icon: ShoppingBag, badge: compareItems.length || undefined },
		{ id: 'editorial', label: t.navEditorial, href: '#editorial', icon: Newspaper },
	]);

	const currentEmojiMeta = $derived(
		BUILTIN_EMOJI_PACKS.find((p) => p.id === activeEmojiPack) ?? BUILTIN_EMOJI_PACKS[0],
	);

	const selectedProducts = $derived(
		PRODUCTS.filter((p) => compareItems.some((c) => c.id === p.id)),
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

	function toggleCompare(item: CompareItem) {
		if (compareItems.some((c) => c.id === item.id)) {
			compareItems = compareItems.filter((c) => c.id !== item.id);
		} else {
			compareItems = [...compareItems, item];
		}
	}
</script>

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
			'4-axis theming: mode × style × palette × font',
			'24 WCAG AA dual-mode palettes (48 schemes)',
			'Top 10 world languages (EN, PT, RU, ES, FR, ZH, HI, AR RTL, BN, ID)',
			'7 emoji packs: Sensa Base, EmojiTwo 3D, Lark Stickers + 4 more',
			'24 round SVG flags (zero duplicate IDs)',
			'Split / Left / Right FloatingContacts & ScrollToTop',
		]}
	/>

	<main class="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:space-y-12 sm:py-10">
		<section
			id="overview"
			class="relative overflow-hidden rounded-[var(--radius-panel)] border border-[var(--surface-border)] bg-[var(--surface-bg)] p-6 sm:p-8"
		>
			<GlowBlobs />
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
					<button
						type="button"
						onclick={() => (sheetOpen = true)}
						class="rounded-[var(--radius-control)] bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
					>{t.openSheet}</button>
					<button
						type="button"
						onclick={() => (drawerOpen = true)}
						class="rounded-[var(--radius-control)] border border-[var(--surface-border)] bg-card px-4 py-2 text-sm font-medium text-foreground hover:bg-accent"
					>{t.openDrawer}</button>
					<button
						type="button"
						aria-pressed={previewDockOnDesktop}
						onclick={() => (previewDockOnDesktop = !previewDockOnDesktop)}
						class="hidden rounded-[var(--radius-control)] border border-[var(--surface-border)] bg-card px-4 py-2 text-sm font-medium text-foreground hover:bg-accent lg:inline-flex"
					>{previewDockOnDesktop ? t.hideDock : t.previewDock}</button>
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
					{#if theme}
						<span class="rounded-full border border-border bg-card/70 px-3 py-1 text-xs text-muted-foreground">
							{theme.resolvedMode} · {theme.style} · {theme.palette} · {theme.font} · {theme.emojiSet} · {locale.toUpperCase()}
						</span>
					{/if}
				</div>
			</div>
		</section>

		<Reveal>
			<section id="controls" class="grid gap-4 md:grid-cols-2">
				<div class="hiai-surface space-y-4 p-5" data-slot="card">
					<h2 class="text-lg font-semibold text-foreground">{t.controlsTitle}</h2>
					<Alert variant="info" title="OSS Hygiene & WCAG AA">
						All 48 palette schemes pass WCAG AA contrast verification. Zero private domain/IP leaks.
					</Alert>
					<ProgressBar label="Migration readiness" value={94} showValue />
					<Field label="Email address" forId="pg-email" description="Top 10 world languages with dynamic LTR / RTL switching">
						<input
							id="pg-email"
							type="email"
							placeholder="you@example.com"
							class="h-10 w-full rounded-[var(--radius-control)] border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
						/>
					</Field>
					<Disclosure title="Pluggable Emoji Registry">
						Use <code>registerEmojiSet()</code> from <code>@hiai-gg/hiai-ui/emoji</code> to attach any custom SVG, WebP, or component emoji pack alongside the {BUILTIN_EMOJI_PACKS.length} bundled sets.
					</Disclosure>
				</div>

				<div id="editorial" class="hiai-surface space-y-4 p-5" data-slot="card">
					<h2 class="text-lg font-semibold text-foreground">{t.editorialTitle}</h2>
					<LeadStory
						kicker="Architecture"
						title="One design core across docs, admin dashboards, commerce, and newsrooms"
						summary="Switching data-style swaps every card, popover, header, and mobile dock cleanly without duplicating components."
						author="HiAi-UI Core"
						date="2026-12-25"
					/>
					<ProvenanceNote source="DocsMint Editor Extraction" updatedAt="v1.0" href="https://docsmint.com" />
				</div>
			</section>
		</Reveal>

		<Reveal delayMs={40}>
			<section id="emoji-showcase" class="hiai-surface space-y-5 p-5 sm:p-6" data-slot="card">
				<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
					<div class="space-y-1">
						<h2 class="text-xl font-bold text-foreground">{t.emojiTitle} ({BUILTIN_EMOJI_PACKS.length})</h2>
						<p class="text-xs text-muted-foreground">{t.emojiHint}</p>
					</div>
					<label class="flex items-center gap-2 text-xs text-muted-foreground">
						<span>{t.size}: <strong class="tabular-nums text-foreground">{emojiSize}px</strong></span>
						<input
							type="range"
							min="20"
							max="72"
							step="4"
							bind:value={emojiSize}
							class="w-28 accent-primary"
						/>
					</label>
				</div>

				<div class="flex flex-wrap gap-2" role="tablist" aria-label={t.emojiTitle}>
					{#each BUILTIN_EMOJI_PACKS as pack (pack.id)}
						{@const isActive = activeEmojiPack === pack.id}
						<button
							type="button"
							role="tab"
							aria-selected={isActive}
							onclick={() => selectEmojiPack(pack.id)}
							class="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors {isActive ? 'border-primary bg-primary text-primary-foreground shadow-sm' : 'border-border bg-card text-foreground hover:bg-muted'}"
						>
							<Emoji name={pack.catalog[0]?.id ?? 'sparkles'} set={pack.id} size={18} />
							<span>{pack.label}</span>
							<span class={isActive ? 'opacity-90' : 'text-muted-foreground'}>{pack.countLabel}</span>
						</button>
					{/each}
				</div>

				<div class="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] border border-border bg-muted/50 px-3.5 py-2.5 text-xs">
					<div class="space-y-0.5">
						<div class="font-semibold text-foreground">
							{currentEmojiMeta.label} — <span class="font-normal text-muted-foreground">{currentEmojiMeta.description}</span>
						</div>
						<div class="text-muted-foreground">
							{t.author}: <span class="text-foreground">{currentEmojiMeta.author}</span> · {t.license}: <span class="font-medium text-foreground">{currentEmojiMeta.license}</span>
						</div>
					</div>
					<a
						href={currentEmojiMeta.sourceUrl}
						target="_blank"
						rel="noopener noreferrer"
						class="font-medium text-primary underline"
					>{t.source} ↗</a>
				</div>

				<div class="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10">
					{#each currentEmojiMeta.catalog.slice(0, 60) as item (item.id)}
						<button
							type="button"
							onclick={() => copyShortcode(item.id)}
							title={item.label}
							class="flex flex-col items-center justify-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-card p-2.5 text-foreground transition-colors hover:border-primary hover:bg-accent"
						>
							<Emoji name={item.id} set={currentEmojiMeta.id} size={emojiSize} />
							<span class="w-full truncate text-center text-[10px] text-muted-foreground">
								{copiedEmoji === item.id ? t.copied : item.id}
							</span>
						</button>
					{/each}
				</div>

				<p class="text-xs text-muted-foreground">
					{#if currentEmojiMeta.catalog.length <= 60}
						{t.showingAll} {currentEmojiMeta.catalog.length} — <strong>{currentEmojiMeta.label}</strong>.
					{:else}
						{t.showingFirst} 60 {t.of} {currentEmojiMeta.catalog.length} — <strong>{currentEmojiMeta.label}</strong>.
					{/if}
				</p>

				<Alert variant="warning" title="AssetPolish — Emoji Moments (CC0 1.0)">
					<code>assetpolish.com/assets/colour-emotions</code> returns a Hostinger parked domain page. The adapter helper <code>createAssetPolishEmojiSet(&#123; baseUrl &#125;)</code> is ready in <code>@hiai-gg/hiai-ui/emoji</code>.
				</Alert>
			</section>
		</Reveal>

		<Reveal delayMs={60}>
			<section id="flags-showcase" class="hiai-surface space-y-4 p-5 sm:p-6" data-slot="card">
				<div class="space-y-1">
					<h2 class="text-xl font-bold text-foreground">{t.flagsTitle}</h2>
					<p class="text-xs text-muted-foreground">{t.flagsHint}</p>
				</div>
				<div class="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
					{#each CANON_LANGUAGES as lang (lang.code)}
						<div class="flex items-center gap-2 rounded-[var(--radius-control)] border border-border bg-card px-2.5 py-2 text-xs">
							<Flag code={lang.code} size={20} label={lang.name} />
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
			<section id="commerce" class="space-y-4">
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
			onOpenInquiry={() => (sheetOpen = true)}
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
			onOpenInquiry={() => (sheetOpen = true)}
		/>
	</FloatingDock>
{/if}

<MobileBottomDock
	items={dockItems}
	activeId={activeSection}
	variant="scrollable"
	mobileOnly={previewDockOnDesktop ? false : 'lg'}
	showMenuTrigger={true}
	onMenuTrigger={() => (drawerOpen = true)}
	onSelect={(item) => (activeSection = item.id)}
/>

<MobileDrawer bind:open={drawerOpen} title={t.navLabel}>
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
