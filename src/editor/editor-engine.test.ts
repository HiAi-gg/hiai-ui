import { describe, expect, it } from 'vitest';
import { isSafeEditorImageSource, sanitizeEditorContent } from './engine/editor-content-sanitizer.js';
import { LARGE_MARKDOWN_THRESHOLD, shouldDeferMarkdownParsing } from './engine/large-markdown.js';
import { computeScrollTopDockBottom } from './engine/editor-scroll-top-dock.js';
import { resolveEditorLabels } from './i18n.js';

describe('Extracted DocsMint editor engine utilities', () => {
	it('validates safe editor image sources', () => {
		expect(isSafeEditorImageSource('https://example.com/a.png')).toBe(true);
		expect(isSafeEditorImageSource('blob:https://example.com/abc-123')).toBe(true);
		expect(isSafeEditorImageSource('data:image/png;base64,AAAA')).toBe(true);
		expect(isSafeEditorImageSource('javascript:alert(1)')).toBe(false);
		expect(isSafeEditorImageSource('/arbitrary/untrusted/path.png')).toBe(false);
	});

	it('sanitizes editor content preserving text nodes', () => {
		const doc = {
			type: 'doc',
			content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Hello DocsMint' }] }],
		};
		const clean = sanitizeEditorContent(doc);
		expect(clean.type).toBe('doc');
	});

	it('detects large markdown documents', () => {
		expect(shouldDeferMarkdownParsing('short')).toBe(false);
		expect(shouldDeferMarkdownParsing('a'.repeat(LARGE_MARKDOWN_THRESHOLD + 1))).toBe(true);
	});

	it('computes scroll-to-top dock bottom offset', () => {
		expect(
			computeScrollTopDockBottom({
				toolbarRect: null,
				viewportHeight: 800,
				viewportWidth: 390,
			}),
		).toBeNull();
		const docked = computeScrollTopDockBottom({
			toolbarRect: { top: 720, bottom: 780, left: 16, right: 374 },
			viewportHeight: 800,
			viewportWidth: 390,
		});
		expect(docked).toBe(100);
	});

	it('resolves EN / PT / RU editor labels with overrides', () => {
		expect(resolveEditorLabels('en').bold).toBe('Bold');
		expect(resolveEditorLabels('pt').bold).toBe('Negrito');
		expect(resolveEditorLabels('ru', { bold: 'Полужирный' }).bold).toBe('Полужирный');
	});
});
