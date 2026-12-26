/**
 * @hiai-gg/hiai-ui — Zero-FOUC inline bootstrap script & SSR cookie parser
 */
import type {
	ComponentVariantId,
	CornerRadius,
	EditorialDensity,
	LayoutWidth,
	MotionLevel,
	ScrollbarStyle,
	ThemeMode,
	ThemeModePreference,
	ThemeStyleId,
} from './palettes.js';
import type { FontPresetId } from '../lib/fonts.js';

export interface ThemePreferences {
	mode: ThemeModePreference;
	style: ThemeStyleId;
	palette: string;
	font: FontPresetId;
	density?: EditorialDensity;
	emojiSet?: string;
	scrollbar?: ScrollbarStyle;
	width?: LayoutWidth;
	radius?: CornerRadius;
	motion?: MotionLevel;
	componentVariant?: ComponentVariantId;
}

export const DEFAULT_THEME_PREFS: ThemePreferences = {
	mode: 'system',
	style: 'hiai',
	palette: 'mint-canon',
	font: 'hiai',
	density: 'default',
	emojiSet: 'native',
	scrollbar: 'default',
	width: 'standard',
	radius: 'balanced',
	motion: 'full',
	componentVariant: 'v1',
};

export interface ThemeInitScriptOptions {
	storageKey?: string;
	defaults?: Partial<ThemePreferences>;
}

/**
 * Generates a small synchronous script for `app.html` `<head>` so `.dark`,
 * `data-mode`, `data-style`, `data-palette`, and `data-font` are applied before first paint.
 */
export function buildThemeInitScript(options: ThemeInitScriptOptions = {}): string {
	const key = options.storageKey ?? 'hiai-theme';
	const d = { ...DEFAULT_THEME_PREFS, ...options.defaults };
	return `(function(){try{var r=document.documentElement,k=${JSON.stringify(key)},raw=localStorage.getItem(k),p=raw?JSON.parse(raw):{},m=p.mode||${JSON.stringify(d.mode)},res=m==='system'?(window.matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'):m,s=p.style||${JSON.stringify(d.style)},pal=p.palette||${JSON.stringify(d.palette)},f=p.font||${JSON.stringify(d.font)},den=p.density||${JSON.stringify(d.density ?? 'default')},sb=p.scrollbar||${JSON.stringify(d.scrollbar ?? 'default')};r.classList.toggle('dark',res==='dark');r.setAttribute('data-mode',res);r.setAttribute('data-style',s);r.setAttribute('data-palette',pal);r.setAttribute('data-font',f);if(den&&den!=='default'){r.setAttribute('data-style-density',den);}else{r.removeAttribute('data-style-density');}if(sb&&sb!=='default'){r.setAttribute('data-scrollbar',sb);}else{r.removeAttribute('data-scrollbar');}}catch(e){}})();`;
}

export function parseThemeCookie(
	cookieHeader: string | null | undefined,
	cookieName = 'hiai-theme',
): Partial<ThemePreferences> {
	if (!cookieHeader) return {};
	const pairs = cookieHeader.split(';');
	for (const part of pairs) {
		const idx = part.indexOf('=');
		if (idx < 0) continue;
		const name = part.slice(0, idx).trim();
		if (name !== cookieName) continue;
		try {
			const decoded = decodeURIComponent(part.slice(idx + 1).trim());
			const parsed = JSON.parse(decoded) as Record<string, unknown>;
			const out: Partial<ThemePreferences> = {};
			if (parsed.mode === 'light' || parsed.mode === 'dark' || parsed.mode === 'system') {
				out.mode = parsed.mode;
			}
			if (typeof parsed.style === 'string') out.style = parsed.style as ThemeStyleId;
			if (typeof parsed.palette === 'string') out.palette = parsed.palette;
			if (typeof parsed.font === 'string') out.font = parsed.font as FontPresetId;
			if (parsed.density === 'default' || parsed.density === 'pop' || parsed.density === 'broadcast') {
				out.density = parsed.density;
			}
			if (typeof parsed.emojiSet === 'string') out.emojiSet = parsed.emojiSet;
			if (parsed.scrollbar === 'default' || parsed.scrollbar === 'thin' || parsed.scrollbar === 'bold' || parsed.scrollbar === 'accent' || parsed.scrollbar === 'hidden') {
				out.scrollbar = parsed.scrollbar;
			}
			return out;
		} catch {
			return {};
		}
	}
	return {};
}

export function resolveSystemMode(): ThemeMode {
	if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return 'light';
	return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/**
 * Generates a minimal synchronous init script suitable for an isolated preview iframe `<head>`.
 */
export function buildIframeThemeInitScript(prefs: Partial<ThemePreferences>): string {
	const d = { ...DEFAULT_THEME_PREFS, ...prefs };
	return `(function(){try{var r=document.documentElement,m=${JSON.stringify(d.mode)},res=m==='system'?(window.matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'):m;r.classList.toggle('dark',res==='dark');r.setAttribute('data-mode',res);r.setAttribute('data-style',${JSON.stringify(d.style)});r.setAttribute('data-palette',${JSON.stringify(d.palette)});r.setAttribute('data-font',${JSON.stringify(d.font)});r.setAttribute('data-width',${JSON.stringify(d.width ?? 'standard')});r.setAttribute('data-radius',${JSON.stringify(d.radius ?? 'balanced')});r.setAttribute('data-motion',${JSON.stringify(d.motion ?? 'full')});}catch(e){}})();`;
}

/**
 * Applies theme attributes to a same-origin preview iframe document without touching the host page.
 */
export function applyThemeToIframe(iframe: HTMLIFrameElement | null | undefined, prefs: Partial<ThemePreferences>): boolean {
	if (!iframe) return false;
	try {
		const doc = iframe.contentDocument;
		if (!doc?.documentElement) return false;
		const r = doc.documentElement;
		const d = { ...DEFAULT_THEME_PREFS, ...prefs };
		const res = d.mode === 'system' ? resolveSystemMode() : d.mode;
		r.classList.toggle('dark', res === 'dark');
		r.setAttribute('data-mode', res);
		r.setAttribute('data-style', d.style);
		r.setAttribute('data-palette', d.palette);
		r.setAttribute('data-font', d.font);
		r.setAttribute('data-width', d.width ?? 'standard');
		r.setAttribute('data-radius', d.radius ?? 'balanced');
		r.setAttribute('data-motion', d.motion ?? 'full');
		if (d.density && d.density !== 'default') r.setAttribute('data-style-density', d.density);
		else r.removeAttribute('data-style-density');
		if (d.scrollbar && d.scrollbar !== 'default') r.setAttribute('data-scrollbar', d.scrollbar);
		else r.removeAttribute('data-scrollbar');
		return true;
	} catch {
		return false;
	}
}
