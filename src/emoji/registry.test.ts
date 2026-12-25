import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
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
import Flag from '../flags/Flag.svelte';

afterEach(cleanup);

describe('Pluggable EmojiRegistry & 4 built-in packs (zero blank SVGs)', () => {
	it('ships with native Unicode fallback', () => {
		const native = getEmojiSet('native');
		expect(native.resolve('rocket')).toEqual({ type: 'unicode', char: '🚀' });
		expect(native.resolve('🔥')).toEqual({ type: 'unicode', char: '🔥' });
	});

	it('every single item across ALL 4 packs resolves non-empty SVG or clean font-glyph without VS16', () => {
		registerBuiltInEmojiPacks();
		const hasShapeRe = /<(path|rect|circle|polygon|ellipse|line)\b/i;

		for (const pack of BUILTIN_EMOJI_PACKS) {
			const adapter = getEmojiSet(pack.id);
			expect(pack.catalog.length).toBeGreaterThan(0);
			for (const entry of pack.catalog) {
				const res = adapter.resolve(entry.id);
				if (res.type === 'svg') {
					expect(res.html, `${pack.id}/${entry.id} svg tag`).toContain('<svg');
					expect(
						hasShapeRe.test(res.html),
						`${pack.id}/${entry.id} must have visible vector shapes`,
					).toBe(true);
				} else if (res.type === 'font-glyph') {
					expect(
						res.char.includes('\uFE0F'),
						`${pack.id}/${entry.id} must NOT contain VS16 (U+FE0F)`,
					).toBe(false);
					expect(res.fontFamily).toBe('HiAiBeedii');
				} else {
					throw new Error(`Unexpected fallback descriptor for ${pack.id}/${entry.id}: ${res.type}`);
				}
			}
		}

		// Verify previously broken Beedii glyphs now use custom monochrome SVGs
		for (const slug of ['frown', 'relaxed', 'heart', 'rocket', 'sparkles', 'fire', 'check']) {
			const res = getEmojiSet('beedii').resolve(slug);
			expect(res.type, `beedii/${slug}`).toBe('svg');
		}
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

describe('Round SVG Flags (no duplicate mask IDs)', () => {
	it('renders EN, PT, RU flags as crisp SVGs without id="a" collisions', () => {
		const r1 = render(Flag, { props: { code: 'en', size: 18 } });
		const r2 = render(Flag, { props: { code: 'pt', size: 18 } });
		const r3 = render(Flag, { props: { code: 'ru', size: 18 } });

		for (const r of [r1, r2, r3]) {
			expect(r.container.querySelector('svg')).not.toBeNull();
			expect(r.container.innerHTML).not.toContain('id="a"');
			expect(r.container.innerHTML).not.toContain('url(#a)');
		}
	});
});
