<!--
  @hiai-gg/hiai-ui — Unified 4-Axis ThemeProvider (Svelte 5 runes)
  Manages `mode × style × palette × font (+ emojiSet)` via clean data-* attributes on <html>.
-->
<script lang="ts">
	import { onDestroy, untrack, type Snippet } from 'svelte';
	import { Tooltip } from 'bits-ui';
	import { createThemeState, setThemeContext } from './theme.svelte.js';
	import type { EditorialDensity, ThemeModePreference, ThemeStyleId } from './palettes.js';
	import type { FontPresetId } from '../lib/fonts.js';
	import FontHead from '../components/theme/FontHead.svelte';

	interface Props {
		children?: Snippet;
		storageKey?: string;
		defaultMode?: ThemeModePreference;
		defaultStyle?: ThemeStyleId;
		defaultPalette?: string;
		defaultFont?: FontPresetId;
		defaultDensity?: EditorialDensity;
		defaultEmojiSet?: string;
		applyToDocument?: boolean;
		writeCookie?: boolean;
		/** Automatically emit Google Fonts <link> via FontHead */
		loadGoogleFonts?: boolean;
		includeCyrillic?: boolean;
	}

	let {
		children,
		storageKey = 'hiai-theme',
		defaultMode = 'system',
		defaultStyle = 'hiai',
		defaultPalette = 'mint-canon',
		defaultFont = 'hiai',
		defaultDensity = 'default',
		defaultEmojiSet = 'native',
		applyToDocument = true,
		writeCookie = true,
		loadGoogleFonts = false,
		includeCyrillic = true,
	}: Props = $props();

	const controller = untrack(() =>
		createThemeState({
			storageKey,
			applyToDocument,
			writeCookie,
			defaults: {
				mode: defaultMode,
				style: defaultStyle,
				palette: defaultPalette,
				font: defaultFont,
				density: defaultDensity,
				emojiSet: defaultEmojiSet,
			},
		}),
	);

	setThemeContext(controller);

	$effect(() => {
		if (applyToDocument && typeof document !== 'undefined') {
			controller.applyToElement(document.documentElement);
		}
	});

	onDestroy(() => {
		controller.dispose();
	});
</script>

{#if loadGoogleFonts}
	<FontHead preset={controller.font} {includeCyrillic} />
{/if}

<Tooltip.Provider delayDuration={250} skipDelayDuration={200}>
	{@render children?.()}
</Tooltip.Provider>
