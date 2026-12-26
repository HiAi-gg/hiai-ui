/**
 * @hiai-gg/hiai-ui — Unified 4-Axis Theme Controller (Svelte 5 runes)
 *
 * Single source of truth for `mode × style × palette × font (+ emojiSet)`.
 * Applies clean attributes on `document.documentElement` (no inline style walls!).
 */
import { getContext, setContext } from 'svelte';
import {
	DEFAULT_THEME_PREFS,
	resolveSystemMode,
	type ThemePreferences,
} from './init-script.js';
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
import { runColorModeTransition, type ColorModeOrigin } from './color-mode-transition.js';

const THEME_CONTEXT_KEY = Symbol('hiai-ui-theme-context');

export interface ThemeController {
	readonly mode: ThemeModePreference;
	readonly resolvedMode: ThemeMode;
	readonly style: ThemeStyleId;
	readonly palette: string;
	readonly font: FontPresetId;
	readonly density: EditorialDensity;
	readonly emojiSet: string;
	readonly scrollbar: ScrollbarStyle;
	readonly width: LayoutWidth;
	readonly radius: CornerRadius;
	readonly motion: MotionLevel;
	readonly componentVariant: ComponentVariantId;
	setMode(next: ThemeModePreference, origin?: ColorModeOrigin | MouseEvent | null): void;
	toggleMode(origin?: ColorModeOrigin | MouseEvent | null): void;
	setStyle(next: ThemeStyleId): void;
	setPalette(next: string): void;
	setFont(next: FontPresetId): void;
	setDensity(next: EditorialDensity): void;
	setEmojiSet(next: string): void;
	setScrollbar(next: ScrollbarStyle): void;
	setWidth(next: LayoutWidth): void;
	setRadius(next: CornerRadius): void;
	setMotion(next: MotionLevel): void;
	setComponentVariant(next: ComponentVariantId): void;
	applyToElement(target: HTMLElement): void;
	dispose(): void;
}

export interface CreateThemeStateOptions {
	storageKey?: string;
	defaults?: Partial<ThemePreferences>;
	applyToDocument?: boolean;
	writeCookie?: boolean;
}

function readStored(key: string): Partial<ThemePreferences> {
	if (typeof window === 'undefined') return {};
	try {
		const raw = window.localStorage.getItem(key);
		if (!raw) return {};
		return JSON.parse(raw) as Partial<ThemePreferences>;
	} catch {
		return {};
	}
}

function persist(key: string, prefs: ThemePreferences, writeCookie: boolean): void {
	if (typeof window === 'undefined') return;
	const serialized = JSON.stringify(prefs);
	try {
		window.localStorage.setItem(key, serialized);
	} catch {
		// private mode / quota
	}
	if (writeCookie && typeof document !== 'undefined') {
		try {
			document.cookie = `${key}=${encodeURIComponent(serialized)}; Path=/; Max-Age=31536000; SameSite=Lax`;
		} catch {
			// cookie blocked
		}
	}
}

export function createThemeState(options: CreateThemeStateOptions = {}): ThemeController {
	const storageKey = options.storageKey ?? 'hiai-theme';
	const applyToDocument = options.applyToDocument ?? true;
	const writeCookie = options.writeCookie ?? true;

	const initial: ThemePreferences = {
		...DEFAULT_THEME_PREFS,
		...options.defaults,
		...(applyToDocument ? readStored(storageKey) : {}),
	};

	let mode = $state<ThemeModePreference>(initial.mode);
	let systemMode = $state<ThemeMode>(resolveSystemMode());
	let style = $state<ThemeStyleId>(initial.style);
	let palette = $state<string>(initial.palette);
	let font = $state<FontPresetId>(initial.font);
	let density = $state<EditorialDensity>(initial.density ?? 'default');
	let emojiSet = $state<string>(initial.emojiSet ?? 'native');
	let scrollbar = $state<ScrollbarStyle>(initial.scrollbar ?? 'default');
	let width = $state<LayoutWidth>(initial.width ?? 'standard');
	let radius = $state<CornerRadius>(initial.radius ?? 'balanced');
	let motion = $state<MotionLevel>(initial.motion ?? 'full');
	let componentVariant = $state<ComponentVariantId>(initial.componentVariant ?? 'v1');

	const resolvedMode = $derived<ThemeMode>(mode === 'system' ? systemMode : mode);

	function snapshot(): ThemePreferences {
		return { mode, style, palette, font, density, emojiSet, scrollbar, width, radius, motion, componentVariant };
	}

	function applyToElement(target: HTMLElement): void {
		target.classList.toggle('dark', resolvedMode === 'dark');
		target.setAttribute('data-mode', resolvedMode);
		target.setAttribute('data-style', style);
		target.setAttribute('data-palette', palette);
		target.setAttribute('data-font', font);
		target.setAttribute('data-emoji-set', emojiSet);
		target.setAttribute('data-width', width);
		target.setAttribute('data-radius', radius);
		target.setAttribute('data-motion', motion);
		target.setAttribute('data-component-variant', componentVariant);
		if (density && density !== 'default') {
			target.setAttribute('data-style-density', density);
		} else {
			target.removeAttribute('data-style-density');
		}
		if (scrollbar && scrollbar !== 'default') {
			target.setAttribute('data-scrollbar', scrollbar);
		} else {
			target.removeAttribute('data-scrollbar');
		}
	}

	function syncDoc(): void {
		if (!applyToDocument || typeof document === 'undefined') return;
		applyToElement(document.documentElement);
		persist(storageKey, snapshot(), writeCookie);
	}

	let mql: MediaQueryList | null = null;
	const onSystemChange = (e: MediaQueryListEvent) => {
		systemMode = e.matches ? 'dark' : 'light';
		if (mode === 'system') syncDoc();
	};
	const onStorage = (e: StorageEvent) => {
		if (e.key !== storageKey || !e.newValue) return;
		try {
			const next = JSON.parse(e.newValue) as Partial<ThemePreferences>;
			if (next.mode) mode = next.mode;
			if (next.style) style = next.style;
			if (next.palette) palette = next.palette;
			if (next.font) font = next.font;
			if (next.density) density = next.density;
			if (next.emojiSet) emojiSet = next.emojiSet;
			if (next.scrollbar) scrollbar = next.scrollbar;
			if (applyToDocument && typeof document !== 'undefined') {
				applyToElement(document.documentElement);
			}
		} catch {
			// ignore corrupt payload
		}
	};

	if (typeof window !== 'undefined' && applyToDocument) {
		if (typeof window.matchMedia === 'function') {
			mql = window.matchMedia('(prefers-color-scheme: dark)');
			mql.addEventListener?.('change', onSystemChange);
		}
		window.addEventListener('storage', onStorage);
	}

	return {
		get mode() { return mode; },
		get resolvedMode() { return resolvedMode; },
		get style() { return style; },
		get palette() { return palette; },
		get font() { return font; },
		get density() { return density; },
		get emojiSet() { return emojiSet; },
		get scrollbar() { return scrollbar; },
		get width() { return width; },
		get radius() { return radius; },
		get motion() { return motion; },
		get componentVariant() { return componentVariant; },
		setMode(next, origin) {
			runColorModeTransition(() => {
				mode = next;
				syncDoc();
			}, origin);
		},
		toggleMode(origin) {
			const next: ThemeMode = resolvedMode === 'dark' ? 'light' : 'dark';
			runColorModeTransition(() => {
				mode = next;
				syncDoc();
			}, origin);
		},
		setStyle(next) {
			style = next;
			syncDoc();
		},
		setPalette(next) {
			palette = next;
			syncDoc();
		},
		setFont(next) {
			font = next;
			syncDoc();
		},
		setDensity(next) {
			density = next;
			syncDoc();
		},
		setEmojiSet(next) {
			emojiSet = next;
			syncDoc();
		},
		setScrollbar(next) {
			scrollbar = next;
			syncDoc();
		},
		setWidth(next) {
			width = next;
			syncDoc();
		},
		setRadius(next) {
			radius = next;
			syncDoc();
		},
		setMotion(next) {
			motion = next;
			syncDoc();
		},
		setComponentVariant(next) {
			componentVariant = next;
			syncDoc();
		},
		applyToElement,
		dispose() {
			mql?.removeEventListener?.('change', onSystemChange);
			if (typeof window !== 'undefined') {
				window.removeEventListener('storage', onStorage);
			}
		},
	};
}

export function setThemeContext(controller: ThemeController): ThemeController {
	setContext(THEME_CONTEXT_KEY, controller);
	return controller;
}

export function getThemeContext(): ThemeController | undefined {
	try {
		return getContext<ThemeController | undefined>(THEME_CONTEXT_KEY);
	} catch {
		return undefined;
	}
}
