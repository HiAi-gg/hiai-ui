import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
import {
	BUILTIN_EMOJI_PACK_META,
	createUrlEmojiSet,
	getEmojiSet,
	listEmojiSets,
	loadAllEmojiPacks,
	registerEmojiSet,
	unregisterEmojiSet,
} from './index.js';
import Flag from '../flags/Flag.svelte';

afterEach(cleanup);

describe('Pluggable EmojiRegistry & 7 lazy-loaded built-in packs', () => {
	it('ships with native Unicode fallback', () => {
		const native = getEmojiSet('native');
		expect(native.resolve('rocket')).toEqual({ type: 'unicode', char: '🚀' });
		expect(native.resolve('🔥')).toEqual({ type: 'unicode', char: '🔥' });
	});

	it('every single item across ALL 7 packs resolves cleanly via lazy loader with zero empty SVGs or raw colliding IDs', async () => {
		const packs = await loadAllEmojiPacks();
		const hasShapeRe = /<(path|rect|circle|polygon|ellipse|line)\b/i;

		expect(BUILTIN_EMOJI_PACK_META.map((p) => p.id)).toEqual([
			'sensa',
			'emojitwo',
			'lark',
			'dotto',
			'fun-emoji',
			'iconic-drills',
			'beedii',
		]);
		expect(packs.map((p) => p.id)).toEqual(BUILTIN_EMOJI_PACK_META.map((p) => p.id));

		for (const pack of packs) {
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
					if (pack.id === 'sensa' || pack.id === 'emojitwo') {
						expect(res.html, `${pack.id}/${entry.id} raw id="a"`).not.toContain('id="a"');
						expect(res.html, `${pack.id}/${entry.id} raw paint0_linear`).not.toContain('id="paint0_linear"');
					}
				} else if (res.type === 'img') {
					expect(
						res.src.startsWith('data:image/webp;base64,') || res.src.startsWith('data:image/svg+xml;base64,'),
						`${pack.id}/${entry.id} image data URI`,
					).toBe(true);
					expect(res.src.length, `${pack.id}/${entry.id} non-empty base64`).toBeGreaterThan(300);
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

		// Verify key shortcodes across the 3 main packs
		for (const slug of ['happy', 'fire', 'rocket', 'heart', 'party']) {
			expect(getEmojiSet('sensa').resolve(slug).type, `sensa/${slug}`).toBe('svg');
			expect(getEmojiSet('emojitwo').resolve(slug).type, `emojitwo/${slug}`).toBe('svg');
		}
		for (const slug of ['wave', 'coffee', 'flight', 'mindblown']) {
			expect(getEmojiSet('lark').resolve(slug).type, `lark/${slug}`).toBe('img');
		}

		// Verify previously broken Beedii glyphs now use custom monochrome SVGs
		for (const slug of ['frown', 'relaxed', 'heart', 'rocket', 'sparkles', 'fire', 'check']) {
			expect(getEmojiSet('beedii').resolve(slug).type, `beedii/${slug}`).toBe('svg');
		}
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
