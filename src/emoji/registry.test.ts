import { describe, expect, it } from 'vitest';
import {
	BUILTIN_EMOJI_PACKS,
	createAssetPolishEmojiSet,
	createUrlEmojiSet,
	getEmojiSet,
	listEmojiSets,
	registerBuiltInEmojiPacks,
	registerEmojiSet,
	unregisterEmojiSet,
} from './index.js';

describe('Pluggable EmojiRegistry & 4 built-in packs', () => {
	it('ships with native Unicode fallback', () => {
		const native = getEmojiSet('native');
		expect(native.resolve('rocket')).toEqual({ type: 'unicode', char: '🚀' });
		expect(native.resolve('🔥')).toEqual({ type: 'unicode', char: '🔥' });
	});

	it('registers all 4 live emoji packs cleanly', () => {
		registerBuiltInEmojiPacks();
		expect(BUILTIN_EMOJI_PACKS.map((p) => p.id)).toEqual([
			'dotto',
			'fun-emoji',
			'iconic-drills',
			'beedii',
		]);

		const dotto = getEmojiSet('dotto').resolve('grinning-face');
		expect(dotto.type).toBe('svg');
		if (dotto.type === 'svg') {
			expect(dotto.pixelated).toBe(true);
			expect(dotto.html).toContain('<svg');
		}

		const fun = getEmojiSet('fun-emoji').resolve('happy');
		expect(fun.type).toBe('svg');
		if (fun.type === 'svg') {
			expect(fun.html).toContain('<svg');
		}

		const drills = getEmojiSet('iconic-drills').resolve('grinning-face');
		expect(drills.type).toBe('svg');
		if (drills.type === 'svg') {
			expect(drills.html).toContain('<svg');
		}

		const beedii = getEmojiSet('beedii').resolve('cool');
		expect(beedii).toEqual({
			type: 'font-glyph',
			char: '😎',
			fontFamily: 'HiAiBeedii',
		});
	});

	it('provides ready AssetPolish adapter helper', () => {
		const adapter = createAssetPolishEmojiSet({
			baseUrl: 'https://cdn.example.com/assetpolish',
			map: { hug: 'warm-hug' },
		});
		expect(adapter.resolve('hug')).toEqual({
			type: 'img',
			src: 'https://cdn.example.com/assetpolish/warm-hug.svg',
			alt: 'hug',
			pixelated: undefined,
		});
	});

	it('registers and unregisters custom URL emoji packs cleanly', () => {
		const pack = createUrlEmojiSet({
			id: 'demo-pack',
			label: 'Demo Pack',
			baseUrl: 'https://cdn.example.com/emoji/',
			ext: 'svg',
			map: { rocket: '1f680' },
		});
		registerEmojiSet(pack);
		expect(listEmojiSets().some((s) => s.id === 'demo-pack')).toBe(true);
		expect(getEmojiSet('demo-pack').resolve(':rocket:')).toEqual({
			type: 'img',
			src: 'https://cdn.example.com/emoji/1f680.svg',
			alt: 'rocket',
			pixelated: undefined,
		});
		expect(getEmojiSet('demo-pack').resolve('fire')).toEqual({ type: 'unicode', char: '🔥' });
		expect(unregisterEmojiSet('demo-pack')).toBe(true);
		expect(unregisterEmojiSet('native')).toBe(false);
	});
});
