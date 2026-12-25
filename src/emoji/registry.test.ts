import { describe, expect, it } from 'vitest';
import {
	createUrlEmojiSet,
	getEmojiSet,
	listEmojiSets,
	registerEmojiSet,
	unregisterEmojiSet,
} from './registry.js';

describe('Pluggable EmojiRegistry', () => {
	it('ships with native Unicode fallback and no bundled artwork', () => {
		const native = getEmojiSet('native');
		expect(native.resolve('rocket')).toEqual({ type: 'unicode', char: '🚀' });
		expect(native.resolve('🔥')).toEqual({ type: 'unicode', char: '🔥' });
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
		});
		expect(getEmojiSet('demo-pack').resolve('fire')).toEqual({ type: 'unicode', char: '🔥' });
		expect(unregisterEmojiSet('demo-pack')).toBe(true);
		expect(unregisterEmojiSet('native')).toBe(false);
	});
});
