<!--
  @hiai-gg/hiai-ui/theme — ThemeScope
  Isolates a preview's mode, style, palette, font, width, radius, motion,
  AND portals (selects/popovers/dialogs) so editing a preview theme never leaks
  to `document.documentElement` or sibling preview scopes.
-->
<script lang="ts">
	import { onDestroy, untrack, type Snippet } from 'svelte';
	import { cn } from '../lib/utils.js';
	import { setPortalTarget } from '../lib/portal.js';
	import { createThemeState, setThemeContext } from './theme.svelte.js';
	import type {
		ComponentVariantId,
		CornerRadius,
		EditorialDensity,
		LayoutWidth,
		MotionLevel,
		ScrollbarStyle,
		ThemeModePreference,
		ThemeStyleId,
	} from './palettes.js';
	import type { FontPresetId } from '../lib/fonts.js';

	interface Props {
		mode?: ThemeModePreference;
		style?: ThemeStyleId;
		palette?: string;
		font?: FontPresetId;
		density?: EditorialDensity;
		emojiSet?: string;
		scrollbar?: ScrollbarStyle;
		width?: LayoutWidth;
		radius?: CornerRadius;
		motion?: MotionLevel;
		componentVariant?: ComponentVariantId;
		class?: string;
		children?: Snippet;
	}

	let {
		mode = 'light',
		style = 'hiai',
		palette = 'mint-canon',
		font = 'hiai',
		density = 'default',
		emojiSet = 'native',
		scrollbar = 'default',
		width = 'standard',
		radius = 'balanced',
		motion = 'full',
		componentVariant = 'v1',
		class: className = '',
		children,
	}: Props = $props();

	let portalHost = $state<HTMLDivElement | null>(null);

	const controller = untrack(() =>
		createThemeState({
			applyToDocument: false,
			writeCookie: false,
			defaults: {
				mode,
				style,
				palette,
				font,
				density,
				emojiSet,
				scrollbar,
				width,
				radius,
				motion,
				componentVariant,
			},
		}),
	);

	setThemeContext(controller);
	setPortalTarget(() => portalHost);

	$effect(() => {
		if (controller.mode !== mode) controller.setMode(mode);
	});
	$effect(() => {
		if (controller.style !== style) controller.setStyle(style);
	});
	$effect(() => {
		if (controller.palette !== palette) controller.setPalette(palette);
	});
	$effect(() => {
		if (controller.font !== font) controller.setFont(font);
	});
	$effect(() => {
		if (controller.density !== density) controller.setDensity(density);
	});
	$effect(() => {
		if (controller.emojiSet !== emojiSet) controller.setEmojiSet(emojiSet);
	});
	$effect(() => {
		if (controller.scrollbar !== scrollbar) controller.setScrollbar(scrollbar);
	});
	$effect(() => {
		if (controller.width !== width) controller.setWidth(width);
	});
	$effect(() => {
		if (controller.radius !== radius) controller.setRadius(radius);
	});
	$effect(() => {
		if (controller.motion !== motion) controller.setMotion(motion);
	});
	$effect(() => {
		if (controller.componentVariant !== componentVariant) controller.setComponentVariant(componentVariant);
	});

	onDestroy(() => controller.dispose());
</script>

<div
	data-theme-scope=""
	data-mode={controller.resolvedMode}
	data-style={controller.style}
	data-palette={controller.palette}
	data-font={controller.font}
	data-emoji-set={controller.emojiSet}
	data-style-density={controller.density !== 'default' ? controller.density : undefined}
	data-scrollbar={controller.scrollbar !== 'default' ? controller.scrollbar : undefined}
	data-width={controller.width}
	data-radius={controller.radius}
	data-motion={controller.motion}
	data-component-variant={controller.componentVariant}
	class={cn(
		'relative isolate bg-background text-foreground',
		controller.resolvedMode === 'dark' && 'dark',
		className,
	)}
>
	{@render children?.()}
	<div bind:this={portalHost} data-slot="theme-scope-portal" class="relative z-[var(--z-popover,80)]"></div>
</div>
