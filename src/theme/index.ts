export {
	THEME_STYLES,
	CORE_PALETTES,
	EXTENDED_PALETTES,
	ALL_PALETTES,
	getPaletteById,
	type ThemeMode,
	type ThemeModePreference,
	type ThemeStyleId,
	type ScrollbarStyle,
	type EditorialDensity,
	type LayoutWidth,
	type CornerRadius,
	type MotionLevel,
	type ComponentVariantId,
	type ThemeStyleDef,
	type PaletteTokens,
	type PaletteDef,
} from './palettes.js';

export {
	FONT_PRESETS,
	getFontPresetById,
	buildGoogleFontsUrl,
	type FontPresetId,
	type FontPresetDef,
} from '../lib/fonts.js';

export {
	DEFAULT_THEME_PREFS,
	buildThemeInitScript,
	buildIframeThemeInitScript,
	applyThemeToIframe,
	parseThemeCookie,
	resolveSystemMode,
	type ThemePreferences,
	type ThemeInitScriptOptions,
} from './init-script.js';

export {
	createThemeState,
	setThemeContext,
	getThemeContext,
	type ThemeController,
	type CreateThemeStateOptions,
} from './theme.svelte.js';

export {
	relativeLuminance,
	contrastRatio,
	pickReadable,
} from './contrast.js';

export {
	runColorModeTransition,
	type ColorModeOrigin,
} from './color-mode-transition.js';

export { default as ThemeProvider } from './ThemeProvider.svelte';
export { default as ThemeScope } from './ThemeScope.svelte';
export { default as ThemeModeToggle } from './ThemeModeToggle.svelte';
export { default as ThemeCustomizer } from './ThemeCustomizer.svelte';
export { default as FontHead } from '../components/theme/FontHead.svelte';
