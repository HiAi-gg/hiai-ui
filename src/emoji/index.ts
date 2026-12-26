export {
	registerEmojiSet,
	unregisterEmojiSet,
	hasEmojiSet,
	subscribeEmojiRegistry,
	getEmojiSet,
	listEmojiSets,
	createUrlEmojiSet,
	DEFAULT_EMOJI_UNICODE,
	type EmojiSetAdapter,
	type EmojiRenderDescriptor,
	type UrlEmojiSetConfig,
} from './registry.js';
export {
	BUILTIN_EMOJI_PACK_META,
	BUILTIN_EMOJI_PACK_IDS,
	type EmojiPackSummary,
} from './packs/meta.js';
export {
	loadEmojiPack,
	loadAllEmojiPacks,
	getLoadedEmojiPack,
	isBuiltInEmojiPack,
	type EmojiPackMeta,
} from './packs/loaders.js';
export type { EmojiCatalogEntry } from './packs/iconic-drills-data.js';
export { default as Emoji } from './Emoji.svelte';
