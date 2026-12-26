/**
 * @hiai-gg/hiai-ui/emoji — Lightweight Emoji Pack Metadata (zero heavy artwork imports)
 * Safe to import eagerly in ThemeCustomizer, Emoji, and SSR shells without pulling ~2.9 MB of data.
 */
import { EMOJI_PACK_THUMBS } from './thumbs.js';

export interface EmojiPackSummary {
	id: string;
	label: string;
	author: string;
	license: string;
	description: string;
	count: number;
	countLabel: string;
	previewChar: string;
	previewId: string;
	previewThumb?: string;
	sourceUrl: string;
}

export const BUILTIN_EMOJI_PACK_META: ReadonlyArray<EmojiPackSummary> = [
	{
		id: 'sensa',
		label: 'Sensa Base',
		author: 'Sensa Design',
		license: 'MIT',
		description: 'Clean modern vector base emoji set (ID-namespaced SVGs)',
		count: 102,
		countLabel: '102 SVGs',
		previewChar: '😀',
		previewId: 'happy',
		previewThumb: EMOJI_PACK_THUMBS.sensa,
		sourceUrl: 'https://github.com/sensadesign/sensaemoji',
	},
	{
		id: 'emojitwo',
		label: 'EmojiTwo 3D',
		author: 'EmojiTwo / EmojiOne 2 Contributors',
		license: 'CC BY 4.0 / MIT',
		description: 'Rich shaded classic 3D-style vector emoji SVGs (ID-namespaced)',
		count: 95,
		countLabel: '95 SVGs',
		previewChar: '😍',
		previewId: 'heart_eyes',
		previewThumb: EMOJI_PACK_THUMBS.emojitwo,
		sourceUrl: 'https://emojitwo.github.io/',
	},
	{
		id: 'lark',
		label: 'Lark Stickers',
		author: 'HiAi · lark.tours',
		license: 'MIT',
		description: 'Unified 60-sticker explorer-bird die-cut SVG set from lark.tours (square eyes, safari hat, crisp at any size)',
		count: 60,
		countLabel: '60 unified SVGs',
		previewChar: '👋',
		previewId: 'wave',
		previewThumb: EMOJI_PACK_THUMBS.lark,
		sourceUrl: 'https://lark.tours',
	},
	{
		id: 'dotto',
		label: 'Dotto Pixel',
		author: 'Henry Chandler & Meritite Union',
		license: 'CC BY 4.0 / MIT',
		description: 'Crisp 16×16 Japanese indie-game pixel art SVGs',
		count: 96,
		countLabel: '96 SVGs',
		previewChar: '😀',
		previewId: 'grinning-face',
		previewThumb: EMOJI_PACK_THUMBS.dotto,
		sourceUrl: 'https://github.com/meritite-union/dotto-emoji',
	},
	{
		id: 'fun-emoji',
		label: 'Fun Emoji',
		author: 'Davis Uche / DiceBear',
		license: 'CC BY 4.0 / MIT',
		description: 'Procedural pop-geometric expressive faces (30 exact expression presets)',
		count: 30,
		countLabel: '30 presets',
		previewChar: '😎',
		previewId: 'cool',
		previewThumb: EMOJI_PACK_THUMBS['fun-emoji'],
		sourceUrl: 'https://www.dicebear.com/styles/fun-emoji',
	},
	{
		id: 'iconic-drills',
		label: 'Iconic Drills',
		author: 'Roman Kuzhel',
		license: 'CC BY 4.0',
		description: 'Raw hand-drawn zine & neo-brutalist SVG illustrations',
		count: 96,
		countLabel: '96 SVGs',
		previewChar: '🔥',
		previewId: 'fire',
		previewThumb: EMOJI_PACK_THUMBS['iconic-drills'],
		sourceUrl: 'https://github.com/roblo3x/iconic-drills-pack',
	},
	{
		id: 'beedii',
		label: 'Beedii Doodle',
		author: 'Webkul Design',
		license: 'CC0 1.0',
		description: 'Hand-drawn marker doodle glyphs & custom SVGs (adapts to currentColor)',
		count: 52,
		countLabel: '52 glyphs',
		previewChar: '✨',
		previewId: 'sparkles',
		previewThumb: EMOJI_PACK_THUMBS.beedii,
		sourceUrl: 'https://github.com/webkul/beedii',
	},
];

export const BUILTIN_EMOJI_PACK_IDS: ReadonlySet<string> = new Set(
	BUILTIN_EMOJI_PACK_META.map((p) => p.id),
);
