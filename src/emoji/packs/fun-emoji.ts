/**
 * @hiai-gg/hiai-ui/emoji — Fun Emoji Set (Davis Uche / DiceBear, CC BY 4.0 + MIT)
 * Source: https://www.dicebear.com/styles/fun-emoji
 * Explicit eyes + mouth + backgroundColor presets ensure every face matches its exact label 100%.
 * Offline deterministic SVG generation via @dicebear/core + @dicebear/fun-emoji v9.
 */
import { createAvatar } from '@dicebear/core';
import * as funEmoji from '@dicebear/fun-emoji';
import type { EmojiCatalogEntry } from './iconic-drills-data.js';

interface FunEmojiPreset {
	id: string;
	emoji: string;
	label: string;
	category: string;
	eyes: funEmoji.Options['eyes'];
	mouth: funEmoji.Options['mouth'];
	backgroundColor: string[];
}

const FUN_EMOJI_PRESETS: ReadonlyArray<FunEmojiPreset> = [
	{ id: 'happy', emoji: '😀', label: 'Happy Smile', category: 'mood', eyes: ['plain'], mouth: ['wideSmile'], backgroundColor: ['fcbc34'] },
	{ id: 'grin', emoji: '😁', label: 'Big Grin', category: 'mood', eyes: ['closed'], mouth: ['smileTeeth'], backgroundColor: ['ffdfbf'] },
	{ id: 'laugh', emoji: '😂', label: 'Laughing Out Loud', category: 'mood', eyes: ['closed2'], mouth: ['smileLol'], backgroundColor: ['ffd5dc'] },
	{ id: 'joy-tear', emoji: '🥹', label: 'Tears of Joy', category: 'mood', eyes: ['tearDrop'], mouth: ['lilSmile'], backgroundColor: ['c0aede'] },
	{ id: 'love', emoji: '😍', label: 'Heart Eyes', category: 'mood', eyes: ['love'], mouth: ['wideSmile'], backgroundColor: ['ff5e7e'] },
	{ id: 'kiss', emoji: '😘', label: 'Blowing a Kiss', category: 'mood', eyes: ['wink2'], mouth: ['kissHeart'], backgroundColor: ['f472b6'] },
	{ id: 'cool', emoji: '😎', label: 'Cool Sunglasses', category: 'mood', eyes: ['shades'], mouth: ['lilSmile'], backgroundColor: ['059ff2'] },
	{ id: 'wink', emoji: '😉', label: 'Playful Wink', category: 'mood', eyes: ['wink'], mouth: ['cute'], backgroundColor: ['71cf62'] },
	{ id: 'silly', emoji: '😜', label: 'Winking Tongue Out', category: 'mood', eyes: ['wink'], mouth: ['tongueOut'], backgroundColor: ['f97316'] },
	{ id: 'star', emoji: '🤩', label: 'Star-Struck', category: 'mood', eyes: ['stars'], mouth: ['wideSmile'], backgroundColor: ['eab308'] },
	{ id: 'cute', emoji: '😊', label: 'Warm Cute Smile', category: 'mood', eyes: ['cute'], mouth: ['cute'], backgroundColor: ['fed7aa'] },
	{ id: 'shy', emoji: '😳', label: 'Shy Blush', category: 'mood', eyes: ['cute'], mouth: ['shy'], backgroundColor: ['fbcfe8'] },
	{ id: 'nerd', emoji: '🤓', label: 'Glasses Nerd', category: 'mood', eyes: ['glasses'], mouth: ['smileTeeth'], backgroundColor: ['38bdf8'] },
	{ id: 'zen', emoji: '😌', label: 'Calm & Peaceful', category: 'mood', eyes: ['closed'], mouth: ['lilSmile'], backgroundColor: ['6ee7b7'] },
	{ id: 'sleepy', emoji: '😴', label: 'Sleepy Eyes', category: 'mood', eyes: ['sleepClose'], mouth: ['plain'], backgroundColor: ['818cf8'] },
	{ id: 'sad', emoji: '🙁', label: 'Sad Frown', category: 'reaction', eyes: ['sad'], mouth: ['sad'], backgroundColor: ['94a3b8'] },
	{ id: 'cry', emoji: '😭', label: 'Crying Hard', category: 'reaction', eyes: ['crying'], mouth: ['shout'], backgroundColor: ['60a5fa'] },
	{ id: 'angry', emoji: '😠', label: 'Angry Pissed', category: 'reaction', eyes: ['pissed'], mouth: ['pissed'], backgroundColor: ['ef4444'] },
	{ id: 'rage', emoji: '🤬', label: 'Shouting Rage', category: 'reaction', eyes: ['pissed'], mouth: ['shout'], backgroundColor: ['dc2626'] },
	{ id: 'shock', emoji: '😲', label: 'Shocked Shout', category: 'reaction', eyes: ['plain'], mouth: ['shout'], backgroundColor: ['fb923c'] },
	{ id: 'drool', emoji: '🤤', label: 'Drooling Happy', category: 'reaction', eyes: ['closed'], mouth: ['drip'], backgroundColor: ['facc15'] },
	{ id: 'sick', emoji: '🤢', label: 'Feeling Sick', category: 'reaction', eyes: ['closed2'], mouth: ['sick'], backgroundColor: ['84cc16'] },
	{ id: 'mask', emoji: '😷', label: 'Face Mask', category: 'reaction', eyes: ['plain'], mouth: ['faceMask'], backgroundColor: ['22d3ee'] },
	{ id: 'neutral', emoji: '😐', label: 'Poker Face', category: 'reaction', eyes: ['plain'], mouth: ['plain'], backgroundColor: ['cbd5e1'] },
	{ id: 'smirk', emoji: '😏', label: 'Sly Smirk', category: 'reaction', eyes: ['wink2'], mouth: ['lilSmile'], backgroundColor: ['a855f7'] },
	{ id: 'sweet-kiss', emoji: '😚', label: 'Closed-Eye Kiss', category: 'reaction', eyes: ['closed'], mouth: ['kissHeart'], backgroundColor: ['f43f5e'] },
	{ id: 'party', emoji: '🥳', label: 'Party Hype', category: 'vibe', eyes: ['stars'], mouth: ['smileLol'], backgroundColor: ['d84be5'] },
	{ id: 'chill', emoji: '🥸', label: 'Chill Shades', category: 'vibe', eyes: ['shades'], mouth: ['smileTeeth'], backgroundColor: ['14b8a6'] },
	{ id: 'goofy', emoji: '😛', label: 'Goofy Tongue', category: 'vibe', eyes: ['closed2'], mouth: ['tongueOut'], backgroundColor: ['fb7185'] },
	{ id: 'worried', emoji: '😥', label: 'Worried Tear', category: 'vibe', eyes: ['tearDrop'], mouth: ['sad'], backgroundColor: ['64748b'] },
];

const PRESET_MAP = new Map<string, FunEmojiPreset>(FUN_EMOJI_PRESETS.map((p) => [p.id, p]));

export const FUN_EMOJI_CATALOG: ReadonlyArray<EmojiCatalogEntry> = FUN_EMOJI_PRESETS.map(
	({ id, emoji, label, category }) => ({ id, emoji, label, category }),
);

const svgCache = new Map<string, string>();

export function renderFunEmojiSvg(seed: string): string {
	const key = seed.trim().toLowerCase() || 'happy';
	const cached = svgCache.get(key);
	if (cached) return cached;
	const preset = PRESET_MAP.get(key);
	const svg = preset
		? createAvatar(funEmoji, {
				seed: preset.id,
				eyes: preset.eyes,
				mouth: preset.mouth,
				backgroundColor: preset.backgroundColor,
				radius: 18,
			}).toString()
		: createAvatar(funEmoji, {
				seed: key,
				radius: 18,
			}).toString();
	svgCache.set(key, svg);
	return svg;
}
