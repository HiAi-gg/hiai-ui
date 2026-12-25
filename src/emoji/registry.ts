/**
 * @hiai-gg/hiai-ui — Pluggable Emoji Registry (no bundled artwork packs)
 *
 * Register any emoji pack (custom SVG URL, inline SVG, WebP/APNG, or Svelte component)
 * without baking artwork licenses or opinions into the UI core.
 *
 * Example:
 *   registerEmojiSet(createUrlEmojiSet({
 *     id: 'custom-svg',
 *     label: 'Custom SVG',
 *     baseUrl: '/emoji',
 *     ext: 'svg',
 *     map: { rocket: '1f680', fire: '1f525' },
 *   }));
 */
import type { Component } from 'svelte';

export type EmojiRenderDescriptor =
	| { type: 'img'; src: string; alt?: string }
	| { type: 'svg'; html: string }
	| { type: 'component'; component: Component<{ size?: number; class?: string; label?: string }> }
	| { type: 'unicode'; char: string };

export interface EmojiSetAdapter {
	id: string;
	label: string;
	resolve(nameOrChar: string): EmojiRenderDescriptor;
}

/** Minimal fallback map for common shortcodes when using the built-in `native` adapter. */
export const DEFAULT_EMOJI_UNICODE: Readonly<Record<string, string>> = {
	rocket: '🚀',
	sparkles: '✨',
	fire: '🔥',
	check: '✅',
	star: '⭐',
	heart: '❤️',
	warning: '⚠️',
	info: 'ℹ️',
	sun: '☀️',
	moon: '🌙',
	palette: '🎨',
	globe: '🌍',
	book: '📘',
	wrench: '🔧',
	zap: '⚡',
	lock: '🔒',
	search: '🔍',
	mail: '✉️',
	chat: '💬',
	pin: '📌',
	folder: '📁',
	code: '💻',
	chart: '📊',
	bell: '🔔',
	gift: '🎁',
	coffee: '☕',
	compass: '🧭',
	shield: '🛡️',
};

const NATIVE_ADAPTER: EmojiSetAdapter = {
	id: 'native',
	label: 'System Unicode',
	resolve(nameOrChar: string): EmojiRenderDescriptor {
		const key = nameOrChar.replace(/^:+|:+$/g, '').toLowerCase();
		return { type: 'unicode', char: DEFAULT_EMOJI_UNICODE[key] ?? nameOrChar };
	},
};

const registry = new Map<string, EmojiSetAdapter>([['native', NATIVE_ADAPTER]]);

export function registerEmojiSet(adapter: EmojiSetAdapter): void {
	registry.set(adapter.id, adapter);
}

export function unregisterEmojiSet(id: string): boolean {
	if (id === 'native') return false;
	return registry.delete(id);
}

export function getEmojiSet(id = 'native'): EmojiSetAdapter {
	return registry.get(id) ?? NATIVE_ADAPTER;
}

export function listEmojiSets(): EmojiSetAdapter[] {
	return Array.from(registry.values());
}

export interface UrlEmojiSetConfig {
	id: string;
	label: string;
	/** Base URL without trailing slash, e.g. "/assets/emoji" or "https://cdn.example.com/emoji" */
	baseUrl: string;
	/** File extension without leading dot, e.g. "svg", "webp", "png" */
	ext: string;
	/** Optional map from shortcode -> filename stem (e.g. { rocket: "1f680" }) */
	map?: Readonly<Record<string, string>>;
	/** Optional unicode fallback map when an entry is missing */
	fallback?: Readonly<Record<string, string>>;
}

export function createUrlEmojiSet(config: UrlEmojiSetConfig): EmojiSetAdapter {
	const base = config.baseUrl.replace(/\/+$/, '');
	const ext = config.ext.replace(/^\./, '');
	return {
		id: config.id,
		label: config.label,
		resolve(nameOrChar: string): EmojiRenderDescriptor {
			const key = nameOrChar.replace(/^:+|:+$/g, '').toLowerCase();
			const stem = config.map?.[key];
			if (stem) {
				return { type: 'img', src: `${base}/${stem}.${ext}`, alt: key };
			}
			const char = config.fallback?.[key] ?? DEFAULT_EMOJI_UNICODE[key] ?? nameOrChar;
			return { type: 'unicode', char };
		},
	};
}
