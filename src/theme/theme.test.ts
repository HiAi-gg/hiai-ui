/**
 * WCAG AA Contrast Gate — validates ALL 16 core + 8 extended dual-mode palettes (48 schemes total).
 */
import { describe, expect, it } from 'vitest';
import { ALL_PALETTES } from './palettes.js';
import { contrastRatio } from './contrast.js';
import { buildThemeInitScript, parseThemeCookie } from './init-script.js';
import { buildGoogleFontsUrl, FONT_PRESETS } from '../lib/fonts.js';
import { createThemeState } from './theme.svelte.js';

describe('4-axis theme palettes (WCAG AA contrast)', () => {
	for (const palette of ALL_PALETTES) {
		for (const mode of ['light', 'dark'] as const) {
			const tokens = palette[mode];
			it(`${palette.id} (${mode}) meets WCAG AA contrast`, () => {
				expect(
					contrastRatio(tokens.foreground, tokens.background),
					`${palette.id}/${mode} foreground vs background`,
				).toBeGreaterThanOrEqual(4.5);
				expect(
					contrastRatio(tokens.mutedForeground, tokens.background),
					`${palette.id}/${mode} mutedForeground vs background`,
				).toBeGreaterThanOrEqual(4.5);
				expect(
					contrastRatio(tokens.primaryForeground, tokens.primary),
					`${palette.id}/${mode} primaryForeground vs primary`,
				).toBeGreaterThanOrEqual(4.5);
				expect(
					contrastRatio(tokens.accentForeground, tokens.accent),
					`${palette.id}/${mode} accentForeground vs accent`,
				).toBeGreaterThanOrEqual(4.5);
			});
		}
	}
});

describe('Theme init script & SSR cookie parser', () => {
	it('generates synchronous anti-FOUC bootstrap script', () => {
		const script = buildThemeInitScript({
			storageKey: 'test-theme',
			defaults: { mode: 'dark', style: 'glass', palette: 'cyber-cyan', font: 'tech' },
		});
		expect(script).toContain('test-theme');
		expect(script).toContain('data-style');
		expect(script).toContain('data-palette');
		expect(script).toContain('data-font');
	});

	it('parses theme preferences cookie safely', () => {
		const raw = encodeURIComponent(JSON.stringify({ mode: 'dark', style: 'material', palette: 'botanical', font: 'modern' }));
		expect(parseThemeCookie(`foo=bar; hiai-theme=${raw}`)).toEqual({
			mode: 'dark',
			style: 'material',
			palette: 'botanical',
			font: 'modern',
		});
		expect(parseThemeCookie('hiai-theme=%invalid%')).toEqual({});
	});
});

describe('EN + PT + RU + top 10 world language font presets', () => {
	it('builds Google Fonts URLs with Cyrillic and script fallbacks when requested', () => {
		expect(FONT_PRESETS.length).toBeGreaterThanOrEqual(9);
		const url = buildGoogleFontsUrl('editorial', { includeCyrillic: true });
		expect(url).toContain('Newsreader');
		expect(url).toContain('Lora');
		expect(url).toContain('Manrope');
		expect(url).toContain('display=swap');

		expect(buildGoogleFontsUrl('hiai', { locale: 'ar' })).toContain('Noto+Sans+Arabic');
		expect(buildGoogleFontsUrl('hiai', { locale: 'zh' })).toContain('Noto+Sans+SC');
		expect(buildGoogleFontsUrl('hiai', { locale: 'hi' })).toContain('Noto+Sans+Devanagari');
		expect(buildGoogleFontsUrl('hiai', { locale: 'bn' })).toContain('Noto+Sans+Bengali');
	});
});

describe('ThemeController applies all 4 axes + density + scrollbar + emojiSet', () => {
	it('sets matching data-* attributes on target element', () => {
		const el = document.createElement('html');
		const ctrl = createThemeState({ applyToDocument: false, writeCookie: false });
		ctrl.setMode('dark');
		ctrl.setStyle('editorial');
		ctrl.setDensity('pop');
		ctrl.setPalette('travel-postcard');
		ctrl.setFont('travel');
		ctrl.setScrollbar('accent');
		ctrl.setEmojiSet('lark');
		ctrl.applyToElement(el);

		expect(el.classList.contains('dark')).toBe(true);
		expect(el.getAttribute('data-mode')).toBe('dark');
		expect(el.getAttribute('data-style')).toBe('editorial');
		expect(el.getAttribute('data-style-density')).toBe('pop');
		expect(el.getAttribute('data-palette')).toBe('travel-postcard');
		expect(el.getAttribute('data-font')).toBe('travel');
		expect(el.getAttribute('data-scrollbar')).toBe('accent');
		expect(el.getAttribute('data-emoji-set')).toBe('lark');

		ctrl.setScrollbar('default');
		ctrl.applyToElement(el);
		expect(el.getAttribute('data-scrollbar')).toBeNull();
		ctrl.dispose();
	});
});
