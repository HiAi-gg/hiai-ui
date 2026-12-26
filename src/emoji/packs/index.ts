/**
 * @hiai-gg/hiai-ui/emoji — Built-in Open-Source Emoji Packs (7 live packs)
 *
 *   - `sensa`         — Sensa Emoji (Base / Default, MIT) — 102 crisp vector SVGs
 *   - `emojitwo`      — EmojiTwo (3D / Shaded Vector, CC BY 4.0 / MIT) — 95 shaded SVGs
 *   - `lark`          — Lark Stickers (HiAi, MIT) — 24 transparent WebP mascot stickers
 *   - `dotto`         — Dotto Emoji (Meritite Union, CC BY 4.0 / MIT) — 96 pixel-art 16×16 SVGs
 *   - `fun-emoji`     — Fun Emoji Set (Davis Uche / DiceBear, CC BY 4.0 / MIT) — procedural pop-geometric SVGs
 *   - `iconic-drills` — Iconic Drills Pack (Roman Kuzhel, CC BY 4.0) — 96 hand-drawn neo-brutalist SVGs
 *   - `beedii`        — Beedii (Webkul Design, CC0 1.0 Public Domain) — 52 hand-drawn doodle glyphs & SVGs
 *
 * Ready adapter (upstream currently parked):
 *   - `createAssetPolishEmojiSet()` — AssetPolish Emoji Moments (CC0 1.0)
 */
import { DEFAULT_EMOJI_UNICODE, registerEmojiSet, type EmojiSetAdapter } from '../registry.js';
import { SENSA_ALIASES, SENSA_BY_CHAR, SENSA_CATALOG, SENSA_SVGS } from './sensa-data.js';
import { EMOJITWO_ALIASES, EMOJITWO_BY_CHAR, EMOJITWO_CATALOG, EMOJITWO_SVGS } from './emojitwo-data.js';
import { LARK_ALIASES, LARK_BY_CHAR, LARK_CATALOG, LARK_DATA_URIS } from './lark-data.js';
import { DOTTO_BY_CHAR, DOTTO_CATALOG, DOTTO_SVGS } from './dotto-data.js';
import { ICONIC_DRILLS_BY_CHAR, ICONIC_DRILLS_CATALOG, ICONIC_DRILLS_SVGS, type EmojiCatalogEntry } from './iconic-drills-data.js';
import { BEEDII_CATALOG, BEEDII_CHARS, BEEDII_CHAR_TO_SLUG, BEEDII_CUSTOM_SVGS, BEEDII_MAP } from './beedii-data.js';
import { FUN_EMOJI_CATALOG, renderFunEmojiSvg } from './fun-emoji.js';

export type { EmojiCatalogEntry };
export {
	SENSA_CATALOG,
	EMOJITWO_CATALOG,
	LARK_CATALOG,
	DOTTO_CATALOG,
	ICONIC_DRILLS_CATALOG,
	BEEDII_CATALOG,
	FUN_EMOJI_CATALOG,
};
export { createAssetPolishEmojiSet, type AssetPolishOptions } from './assetpolish.js';

export interface EmojiPackMeta {
	id: string;
	label: string;
	author: string;
	license: string;
	description: string;
	countLabel: string;
	sourceUrl: string;
	catalog: ReadonlyArray<EmojiCatalogEntry>;
}

export const BUILTIN_EMOJI_PACKS: ReadonlyArray<EmojiPackMeta> = [
	{
		id: 'sensa',
		label: 'Sensa Base',
		author: 'Sensa Design',
		license: 'MIT',
		description: 'Clean modern vector base emoji set (ID-namespaced SVGs)',
		countLabel: `${SENSA_CATALOG.length} SVGs`,
		sourceUrl: 'https://github.com/sensadesign/sensaemoji',
		catalog: SENSA_CATALOG,
	},
	{
		id: 'emojitwo',
		label: 'EmojiTwo 3D',
		author: 'EmojiTwo / EmojiOne 2 Contributors',
		license: 'CC BY 4.0 / MIT',
		description: 'Rich shaded classic 3D-style vector emoji SVGs (ID-namespaced)',
		countLabel: `${EMOJITWO_CATALOG.length} SVGs`,
		sourceUrl: 'https://emojitwo.github.io/',
		catalog: EMOJITWO_CATALOG,
	},
	{
		id: 'lark',
		label: 'Lark Stickers',
		author: 'HiAi',
		license: 'MIT',
		description: 'Hand-sliced transparent WebP explorer-bird mascot stickers',
		countLabel: `${LARK_CATALOG.length} stickers`,
		sourceUrl: 'https://hiai.gg/ui',
		catalog: LARK_CATALOG,
	},
	{
		id: 'dotto',
		label: 'Dotto Pixel',
		author: 'Henry Chandler & Meritite Union',
		license: 'CC BY 4.0 / MIT',
		description: 'Crisp 16×16 Japanese indie-game pixel art SVGs',
		countLabel: `${DOTTO_CATALOG.length} SVGs`,
		sourceUrl: 'https://github.com/meritite-union/dotto-emoji',
		catalog: DOTTO_CATALOG,
	},
	{
		id: 'fun-emoji',
		label: 'Fun Emoji',
		author: 'Davis Uche / DiceBear',
		license: 'CC BY 4.0 / MIT',
		description: 'Procedural pop-geometric expressive faces (offline DiceBear v9)',
		countLabel: `${FUN_EMOJI_CATALOG.length}+ procedural`,
		sourceUrl: 'https://www.dicebear.com/styles/fun-emoji',
		catalog: FUN_EMOJI_CATALOG,
	},
	{
		id: 'iconic-drills',
		label: 'Iconic Drills',
		author: 'Roman Kuzhel',
		license: 'CC BY 4.0',
		description: 'Raw hand-drawn zine & neo-brutalist SVG illustrations',
		countLabel: `${ICONIC_DRILLS_CATALOG.length} SVGs`,
		sourceUrl: 'https://github.com/roblo3x/iconic-drills-pack',
		catalog: ICONIC_DRILLS_CATALOG,
	},
	{
		id: 'beedii',
		label: 'Beedii Doodle',
		author: 'Webkul Design',
		license: 'CC0 1.0',
		description: 'Hand-drawn marker doodle glyphs & custom SVGs (adapts to currentColor)',
		countLabel: `${BEEDII_CATALOG.length} glyphs`,
		sourceUrl: 'https://github.com/webkul/beedii',
		catalog: BEEDII_CATALOG,
	},
];

function normalizeKey(raw: string): string {
	return raw.replace(/^:+|:+$/g, '').trim().toLowerCase();
}

export const SENSA_ADAPTER: EmojiSetAdapter = {
	id: 'sensa',
	label: 'Sensa Base',
	resolve(nameOrChar) {
		const raw = nameOrChar.trim();
		const stripped = raw.replace(/\uFE0F/g, '');
		const key = normalizeKey(stripped);
		const slug =
			SENSA_SVGS[key] ? key :
			SENSA_ALIASES[key] ??
			SENSA_BY_CHAR[raw] ??
			SENSA_BY_CHAR[stripped] ??
			SENSA_BY_CHAR[DEFAULT_EMOJI_UNICODE[key] ?? ''] ??
			SENSA_BY_CHAR[(DEFAULT_EMOJI_UNICODE[key] ?? '').replace(/\uFE0F/g, '')];
		if (slug && SENSA_SVGS[slug]) {
			return { type: 'svg', html: SENSA_SVGS[slug] };
		}
		return { type: 'unicode', char: DEFAULT_EMOJI_UNICODE[key] ?? raw };
	},
};

export const EMOJITWO_ADAPTER: EmojiSetAdapter = {
	id: 'emojitwo',
	label: 'EmojiTwo 3D',
	resolve(nameOrChar) {
		const raw = nameOrChar.trim();
		const stripped = raw.replace(/\uFE0F/g, '');
		const key = normalizeKey(stripped);
		const slug =
			EMOJITWO_SVGS[key] ? key :
			EMOJITWO_ALIASES[key] ??
			EMOJITWO_BY_CHAR[raw] ??
			EMOJITWO_BY_CHAR[stripped] ??
			EMOJITWO_BY_CHAR[DEFAULT_EMOJI_UNICODE[key] ?? ''] ??
			EMOJITWO_BY_CHAR[(DEFAULT_EMOJI_UNICODE[key] ?? '').replace(/\uFE0F/g, '')];
		if (slug && EMOJITWO_SVGS[slug]) {
			return { type: 'svg', html: EMOJITWO_SVGS[slug] };
		}
		return { type: 'unicode', char: DEFAULT_EMOJI_UNICODE[key] ?? raw };
	},
};

export const LARK_ADAPTER: EmojiSetAdapter = {
	id: 'lark',
	label: 'Lark Stickers',
	resolve(nameOrChar) {
		const raw = nameOrChar.trim();
		const stripped = raw.replace(/\uFE0F/g, '');
		const key = normalizeKey(stripped);
		const slug =
			LARK_DATA_URIS[key] ? key :
			LARK_ALIASES[key] ??
			LARK_BY_CHAR[raw] ??
			LARK_BY_CHAR[stripped] ??
			LARK_BY_CHAR[DEFAULT_EMOJI_UNICODE[key] ?? ''] ??
			LARK_BY_CHAR[(DEFAULT_EMOJI_UNICODE[key] ?? '').replace(/\uFE0F/g, '')];
		if (slug && LARK_DATA_URIS[slug]) {
			return { type: 'img', src: LARK_DATA_URIS[slug], alt: slug };
		}
		return { type: 'unicode', char: DEFAULT_EMOJI_UNICODE[key] ?? raw };
	},
};

export const DOTTO_ADAPTER: EmojiSetAdapter = {
	id: 'dotto',
	label: 'Dotto Pixel',
	resolve(nameOrChar) {
		const raw = nameOrChar.trim();
		const key = normalizeKey(raw);
		const slug =
			DOTTO_SVGS[key] ? key :
			DOTTO_BY_CHAR[raw] ??
			DOTTO_BY_CHAR[DEFAULT_EMOJI_UNICODE[key] ?? ''];
		if (slug && DOTTO_SVGS[slug]) {
			return { type: 'svg', html: DOTTO_SVGS[slug], pixelated: true };
		}
		return { type: 'unicode', char: DEFAULT_EMOJI_UNICODE[key] ?? raw };
	},
};

export const FUN_EMOJI_ADAPTER: EmojiSetAdapter = {
	id: 'fun-emoji',
	label: 'Fun Emoji',
	resolve(nameOrChar) {
		const key = normalizeKey(nameOrChar);
		return { type: 'svg', html: renderFunEmojiSvg(key || nameOrChar) };
	},
};

export const ICONIC_DRILLS_ADAPTER: EmojiSetAdapter = {
	id: 'iconic-drills',
	label: 'Iconic Drills',
	resolve(nameOrChar) {
		const raw = nameOrChar.trim();
		const key = normalizeKey(raw);
		const slug =
			ICONIC_DRILLS_SVGS[key] ? key :
			ICONIC_DRILLS_BY_CHAR[raw] ??
			ICONIC_DRILLS_BY_CHAR[DEFAULT_EMOJI_UNICODE[key] ?? ''];
		if (slug && ICONIC_DRILLS_SVGS[slug]) {
			return { type: 'svg', html: ICONIC_DRILLS_SVGS[slug] };
		}
		return { type: 'unicode', char: DEFAULT_EMOJI_UNICODE[key] ?? raw };
	},
};

export const BEEDII_ADAPTER: EmojiSetAdapter = {
	id: 'beedii',
	label: 'Beedii Doodle',
	resolve(nameOrChar) {
		const raw = nameOrChar.trim();
		const stripped = raw.replace(/\uFE0F/g, '');
		const key = normalizeKey(stripped);
		const customSlug = BEEDII_CUSTOM_SVGS[key] ? key : BEEDII_CHAR_TO_SLUG[stripped];
		if (customSlug && BEEDII_CUSTOM_SVGS[customSlug]) {
			return { type: 'svg', html: BEEDII_CUSTOM_SVGS[customSlug] };
		}
		const ch = BEEDII_MAP[key] ?? (BEEDII_CHARS.has(stripped) ? stripped : undefined);
		if (ch) {
			return { type: 'font-glyph', char: ch, fontFamily: 'HiAiBeedii' };
		}
		return { type: 'unicode', char: DEFAULT_EMOJI_UNICODE[key] ?? raw };
	},
};

let builtInsRegistered = false;

export function registerBuiltInEmojiPacks(): void {
	if (builtInsRegistered) return;
	builtInsRegistered = true;
	registerEmojiSet(SENSA_ADAPTER);
	registerEmojiSet(EMOJITWO_ADAPTER);
	registerEmojiSet(LARK_ADAPTER);
	registerEmojiSet(DOTTO_ADAPTER);
	registerEmojiSet(FUN_EMOJI_ADAPTER);
	registerEmojiSet(ICONIC_DRILLS_ADAPTER);
	registerEmojiSet(BEEDII_ADAPTER);
}
