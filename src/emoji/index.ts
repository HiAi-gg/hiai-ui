import { registerBuiltInEmojiPacks } from './packs/index.js';

registerBuiltInEmojiPacks();

export {
	registerEmojiSet,
	unregisterEmojiSet,
	getEmojiSet,
	listEmojiSets,
	createUrlEmojiSet,
	DEFAULT_EMOJI_UNICODE,
	type EmojiSetAdapter,
	type EmojiRenderDescriptor,
	type UrlEmojiSetConfig,
} from './registry.js';
export {
	registerBuiltInEmojiPacks,
	BUILTIN_EMOJI_PACKS,
	SENSA_CATALOG,
	EMOJITWO_CATALOG,
	LARK_CATALOG,
	DOTTO_CATALOG,
	ICONIC_DRILLS_CATALOG,
	BEEDII_CATALOG,
	FUN_EMOJI_CATALOG,
	createAssetPolishEmojiSet,
	type EmojiPackMeta,
	type EmojiCatalogEntry,
	type AssetPolishOptions,
} from './packs/index.js';
export { default as Emoji } from './Emoji.svelte';
