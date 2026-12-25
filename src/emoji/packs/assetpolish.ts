/**
 * @hiai-gg/hiai-ui/emoji — AssetPolish "Emoji Moments" Adapter (CC0 1.0)
 *
 * NOTE (2026-12-25): Upstream `assetpolish.com/assets/colour-emotions` returned a
 * Hostinger parked domain page when checked, so no artwork is bundled here.
 * Once you supply a local folder or CDN mirror of SVG/animated-SVG assets, register
 * it with one call:
 *
 *   import { registerEmojiSet, createAssetPolishEmojiSet } from '@hiai-gg/hiai-ui/emoji';
 *   registerEmojiSet(createAssetPolishEmojiSet({ baseUrl: '/emoji/assetpolish' }));
 */
import { createUrlEmojiSet, type EmojiSetAdapter } from '../registry.js';

export interface AssetPolishOptions {
	id?: string;
	label?: string;
	baseUrl: string;
	ext?: 'svg' | 'png' | 'webp';
	map?: Readonly<Record<string, string>>;
}

export function createAssetPolishEmojiSet(options: AssetPolishOptions): EmojiSetAdapter {
	return createUrlEmojiSet({
		id: options.id ?? 'assetpolish',
		label: options.label ?? 'AssetPolish Moments',
		baseUrl: options.baseUrl,
		ext: options.ext ?? 'svg',
		map: options.map,
	});
}
