/**
 * @hiai-gg/hiai-ui/emoji — Fun Emoji Set (Davis Uche / DiceBear, CC BY 4.0 + MIT)
 * Source: https://www.dicebear.com/styles/fun-emoji
 * Procedural deterministic SVG generation offline via @dicebear/core + @dicebear/fun-emoji.
 */
import { createAvatar } from '@dicebear/core';
import * as funEmoji from '@dicebear/fun-emoji';
import type { EmojiCatalogEntry } from './iconic-drills-data.js';

export const FUN_EMOJI_CATALOG: ReadonlyArray<EmojiCatalogEntry> = [
	{ id: 'happy', emoji: '😀', label: 'Happy', category: 'mood' },
	{ id: 'laugh', emoji: '😂', label: 'Laugh', category: 'mood' },
	{ id: 'love', emoji: '🥰', label: 'Love', category: 'mood' },
	{ id: 'cool', emoji: '😎', label: 'Cool', category: 'mood' },
	{ id: 'wink', emoji: '😉', label: 'Wink', category: 'mood' },
	{ id: 'party', emoji: '🥳', label: 'Party', category: 'mood' },
	{ id: 'shock', emoji: '😲', label: 'Shock', category: 'mood' },
	{ id: 'sad', emoji: '😢', label: 'Sad', category: 'mood' },
	{ id: 'angry', emoji: '😡', label: 'Angry', category: 'mood' },
	{ id: 'thinking', emoji: '🤔', label: 'Thinking', category: 'mood' },
	{ id: 'sleepy', emoji: '😴', label: 'Sleepy', category: 'mood' },
	{ id: 'star', emoji: '🤩', label: 'Star Eyes', category: 'mood' },
	{ id: 'rocket', emoji: '🚀', label: 'Launch', category: 'vibe' },
	{ id: 'sparkles', emoji: '✨', label: 'Sparkles', category: 'vibe' },
	{ id: 'fire', emoji: '🔥', label: 'Fire', category: 'vibe' },
	{ id: 'heart', emoji: '❤️', label: 'Heart', category: 'vibe' },
	{ id: 'check', emoji: '✅', label: 'Done', category: 'vibe' },
	{ id: 'coffee', emoji: '☕', label: 'Coffee', category: 'vibe' },
	{ id: 'code', emoji: '💻', label: 'Coding', category: 'vibe' },
	{ id: 'zap', emoji: '⚡', label: 'Energy', category: 'vibe' },
	{ id: 'shield', emoji: '🛡️', label: 'Secure', category: 'vibe' },
	{ id: 'gift', emoji: '🎁', label: 'Gift', category: 'vibe' },
	{ id: 'bell', emoji: '🔔', label: 'Alert', category: 'vibe' },
	{ id: 'globe', emoji: '🌍', label: 'Global', category: 'vibe' },
];

const svgCache = new Map<string, string>();

export function renderFunEmojiSvg(seed: string): string {
	const key = seed.trim().toLowerCase() || 'smile';
	const cached = svgCache.get(key);
	if (cached) return cached;
	const svg = createAvatar(funEmoji, {
		seed: key,
		radius: 18,
	}).toString();
	svgCache.set(key, svg);
	return svg;
}
