/**
 * @hiai-gg/hiai-ui/emoji — Lazy Dynamic Loaders for Built-in Packs
 * Keeps initial bundle & SSR payload tiny by loading each pack's data only when requested.
 */
import { DEFAULT_EMOJI_UNICODE, registerEmojiSet, type EmojiSetAdapter } from '../registry.js';
import type { EmojiCatalogEntry } from './iconic-drills-data.js';
import { BUILTIN_EMOJI_PACK_IDS, BUILTIN_EMOJI_PACK_META, type EmojiPackSummary } from './meta.js';

export interface EmojiPackMeta extends EmojiPackSummary {
	catalog: ReadonlyArray<EmojiCatalogEntry>;
}

const loadedCache = new Map<string, EmojiPackMeta>();
const inflightCache = new Map<string, Promise<EmojiPackMeta | null>>();

function normalizeKey(raw: string): string {
	return raw.replace(/^:+|:+$/g, '').trim().toLowerCase();
}

export function isBuiltInEmojiPack(id: string): boolean {
	return BUILTIN_EMOJI_PACK_IDS.has(id);
}

export function getLoadedEmojiPack(id: string): EmojiPackMeta | undefined {
	return loadedCache.get(id);
}

async function importAndRegister(id: string): Promise<EmojiPackMeta | null> {
	const summary = BUILTIN_EMOJI_PACK_META.find((p) => p.id === id);
	if (!summary) return null;

	let adapter: EmojiSetAdapter;
	let catalog: ReadonlyArray<EmojiCatalogEntry>;

	switch (id) {
		case 'sensa': {
			const { SENSA_ALIASES, SENSA_BY_CHAR, SENSA_CATALOG, SENSA_SVGS } = await import('./sensa-data.js');
			catalog = SENSA_CATALOG;
			adapter = {
				id: 'sensa',
				label: summary.label,
				resolve(nameOrChar) {
					const raw = nameOrChar.trim();
					const stripped = raw.replace(/\uFE0F/g, '');
					const key = normalizeKey(stripped);
					const SENSA_EXTRA_ALIASES: Record<string, string> = { neutral: 'thinking' };
					const slug =
						SENSA_SVGS[key] ? key :
						SENSA_EXTRA_ALIASES[key] ??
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
			break;
		}
		case 'emojitwo': {
			const { EMOJITWO_ALIASES, EMOJITWO_BY_CHAR, EMOJITWO_CATALOG, EMOJITWO_SVGS } = await import('./emojitwo-data.js');
			catalog = EMOJITWO_CATALOG;
			adapter = {
				id: 'emojitwo',
				label: summary.label,
				resolve(nameOrChar) {
					const raw = nameOrChar.trim();
					const stripped = raw.replace(/\uFE0F/g, '');
					const key = normalizeKey(stripped);
					const EMOJITWO_EXTRA_ALIASES: Record<string, string> = { neutral: 'thinking' };
					const slug =
						EMOJITWO_SVGS[key] ? key :
						EMOJITWO_EXTRA_ALIASES[key] ??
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
			break;
		}
		case 'lark': {
			const { LARK_ALIASES, LARK_BY_CHAR, LARK_CATALOG, LARK_DATA_URIS } = await import('./lark-data.js');
			catalog = LARK_CATALOG;
			adapter = {
				id: 'lark',
				label: summary.label,
				resolve(nameOrChar) {
					const raw = nameOrChar.trim();
					const stripped = raw.replace(/\uFE0F/g, '');
					const key = normalizeKey(stripped);
					const LARK_RATING_ALIASES: Record<string, string> = {
						sad: 'cry',
						neutral: 'thinking',
						smile: 'laugh',
						star_struck: 'heart_eyes',
					};
					const slug =
						LARK_RATING_ALIASES[key] ??
						(LARK_DATA_URIS[key] ? key :
						LARK_ALIASES[key] ??
						LARK_BY_CHAR[raw] ??
						LARK_BY_CHAR[stripped] ??
						LARK_BY_CHAR[DEFAULT_EMOJI_UNICODE[key] ?? ''] ??
						LARK_BY_CHAR[(DEFAULT_EMOJI_UNICODE[key] ?? '').replace(/\uFE0F/g, '')]);
					if (slug && LARK_DATA_URIS[slug]) {
						return { type: 'img', src: LARK_DATA_URIS[slug], alt: slug };
					}
					return { type: 'unicode', char: DEFAULT_EMOJI_UNICODE[key] ?? raw };
				},
			};
			break;
		}
		case 'dotto': {
			const { DOTTO_BY_CHAR, DOTTO_CATALOG, DOTTO_SVGS } = await import('./dotto-data.js');
			catalog = DOTTO_CATALOG;
			adapter = {
				id: 'dotto',
				label: summary.label,
				resolve(nameOrChar) {
					const raw = nameOrChar.trim();
					const key = normalizeKey(raw);
					const DOTTO_ALIASES: Record<string, string> = {
						angry: 'angry-face',
						sad: 'frowning-face',
						thinking: 'thinking-face',
						neutral: 'thinking-face',
						smile: 'slightly-smiling',
						star_struck: 'grinning-star-eyes',
						heart_eyes: 'smiling-hearts',
					};
					const slug =
						DOTTO_SVGS[key] ? key :
						DOTTO_ALIASES[key] ??
						DOTTO_BY_CHAR[raw] ??
						DOTTO_BY_CHAR[DEFAULT_EMOJI_UNICODE[key] ?? ''];
					if (slug && DOTTO_SVGS[slug]) {
						return { type: 'svg', html: DOTTO_SVGS[slug], pixelated: true };
					}
					return { type: 'unicode', char: DEFAULT_EMOJI_UNICODE[key] ?? raw };
				},
			};
			break;
		}
		case 'fun-emoji': {
			const { FUN_EMOJI_CATALOG, renderFunEmojiSvg } = await import('./fun-emoji.js');
			catalog = FUN_EMOJI_CATALOG;
			adapter = {
				id: 'fun-emoji',
				label: summary.label,
				resolve(nameOrChar) {
					const key = normalizeKey(nameOrChar);
					return { type: 'svg', html: renderFunEmojiSvg(key || nameOrChar) };
				},
			};
			break;
		}
		case 'iconic-drills': {
			const { ICONIC_DRILLS_BY_CHAR, ICONIC_DRILLS_CATALOG, ICONIC_DRILLS_SVGS } = await import('./iconic-drills-data.js');
			catalog = ICONIC_DRILLS_CATALOG;
			adapter = {
				id: 'iconic-drills',
				label: summary.label,
				resolve(nameOrChar) {
					const raw = nameOrChar.trim();
					const key = normalizeKey(raw);
					const DRILLS_ALIASES: Record<string, string> = {
						angry: 'enraged-face',
						sad: 'crying-face',
						thinking: 'thinking-face',
						neutral: 'thinking-face',
						smile: 'grinning-face',
						star_struck: 'smiling-face-with-heart-eyes',
						heart_eyes: 'smiling-face-with-heart-eyes',
					};
					const slug =
						ICONIC_DRILLS_SVGS[key] ? key :
						DRILLS_ALIASES[key] ??
						ICONIC_DRILLS_BY_CHAR[raw] ??
						ICONIC_DRILLS_BY_CHAR[DEFAULT_EMOJI_UNICODE[key] ?? ''];
					if (slug && ICONIC_DRILLS_SVGS[slug]) {
						return { type: 'svg', html: ICONIC_DRILLS_SVGS[slug] };
					}
					return { type: 'unicode', char: DEFAULT_EMOJI_UNICODE[key] ?? raw };
				},
			};
			break;
		}
		case 'beedii': {
			const [{ BEEDII_CATALOG, BEEDII_CHARS, BEEDII_CHAR_TO_SLUG, BEEDII_CUSTOM_SVGS, BEEDII_MAP }] = await Promise.all([
				import('./beedii-data.js'),
				import('./beedii-font.css'),
			]);
			catalog = BEEDII_CATALOG;
			adapter = {
				id: 'beedii',
				label: summary.label,
				resolve(nameOrChar) {
					const raw = nameOrChar.trim();
					const stripped = raw.replace(/\uFE0F/g, '');
					const key = normalizeKey(stripped);
					const BEEDII_EXTRA_ALIASES: Record<string, string> = {
						thinking: 'neutral',
						star_struck: 'happy',
					};
					const resolvedKey = BEEDII_EXTRA_ALIASES[key] ?? key;
					const customSlug = BEEDII_CUSTOM_SVGS[resolvedKey] ? resolvedKey : BEEDII_CHAR_TO_SLUG[stripped];
					if (customSlug && BEEDII_CUSTOM_SVGS[customSlug]) {
						return { type: 'svg', html: BEEDII_CUSTOM_SVGS[customSlug] };
					}
					const ch = BEEDII_MAP[resolvedKey] ?? (BEEDII_CHARS.has(stripped) ? stripped : undefined);
					if (ch) {
						return { type: 'font-glyph', char: ch, fontFamily: 'HiAiBeedii' };
					}
					return { type: 'unicode', char: DEFAULT_EMOJI_UNICODE[key] ?? raw };
				},
			};
			break;
		}
		default:
			return null;
	}

	const meta: EmojiPackMeta = { ...summary, catalog };
	loadedCache.set(id, meta);
	registerEmojiSet(adapter);
	return meta;
}

export async function loadEmojiPack(id: string): Promise<EmojiPackMeta | null> {
	const cached = loadedCache.get(id);
	if (cached) return cached;
	const existing = inflightCache.get(id);
	if (existing) return existing;
	const promise = importAndRegister(id).finally(() => {
		inflightCache.delete(id);
	});
	inflightCache.set(id, promise);
	return promise;
}

export async function loadAllEmojiPacks(): Promise<EmojiPackMeta[]> {
	const results = await Promise.all(BUILTIN_EMOJI_PACK_META.map((p) => loadEmojiPack(p.id)));
	return results.filter((p): p is EmojiPackMeta => p !== null);
}
