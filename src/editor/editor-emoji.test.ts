import { describe, expect, it } from 'vitest';
import { getEditorExtensions } from '../lib/editor/editorExtensions.js';
import {
	HiAiEmoji,
	notifyEditorEmojiPackChange,
	subscribeEditorEmojiPack,
} from '../lib/editor/emojiExtension.js';

describe('Editor HiAiEmoji extension', () => {
	it('is registered inside getEditorExtensions({ getActivePack })', () => {
		const exts = getEditorExtensions({ getActivePack: () => 'lark' });
		const emojiExt = exts.find((e) => e.name === 'hiaiEmoji');
		expect(emojiExt).toBeDefined();
	});

	it('renders portable Markdown fallback via renderMarkdown', () => {
		const renderMd = HiAiEmoji.config.renderMarkdown as (node: { attrs?: Record<string, unknown> }) => string;
		expect(renderMd({ attrs: { name: 'rocket', char: '🚀' } })).toBe('🚀');
		expect(renderMd({ attrs: { name: 'passport', char: '' } })).toBe(':passport:');
	});

	it('notifies subscribers when active emoji pack changes', () => {
		let count = 0;
		const unsub = subscribeEditorEmojiPack(() => {
			count += 1;
		});
		notifyEditorEmojiPackChange();
		expect(count).toBe(1);
		unsub();
		notifyEditorEmojiPackChange();
		expect(count).toBe(1);
	});
});
