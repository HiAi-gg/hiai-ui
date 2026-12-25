/**
 * @hiai-gg/hiai-ui — Pluggable Emoji Registry
 * Supports built-in packs (Dotto Pixel, Fun Emoji / DiceBear, Iconic Drills, Beedii Doodle),
 * system Unicode fallback, and custom packs via `registerEmojiSet()`.
 */
import type { Component } from 'svelte';

export type EmojiRenderDescriptor =
	| { type: 'img'; src: string; alt?: string; pixelated?: boolean }
	| { type: 'svg'; html: string; pixelated?: boolean }
	| { type: 'font-glyph'; char: string; fontFamily: string }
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
	smile: '🙂',
	happy: '😀',
	laugh: '😂',
	love: '🥰',
	cool: '😎',
	wink: '😉',
	party: '🎉',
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
	baseUrl: string;
	ext: string;
	map?: Readonly<Record<string, string>>;
	fallback?: Readonly<Record<string, string>>;
	pixelated?: boolean;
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
				return {
					type: 'img',
					src: `${base}/${stem}.${ext}`,
					alt: key,
					pixelated: config.pixelated,
				};
			}
			const char = config.fallback?.[key] ?? DEFAULT_EMOJI_UNICODE[key] ?? nameOrChar;
			return { type: 'unicode', char };
		},
	};
}
