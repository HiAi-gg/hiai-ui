<!--
  @hiai-gg/hiai-ui — <Emoji />
  Renders via the active EmojiSetAdapter (built-in: dotto, fun-emoji, iconic-drills, beedii, native;
  or any custom set registered with registerEmojiSet()).
-->
<script lang="ts">
	import './packs/beedii-font.css';
	import { getEmojiSet } from './registry.js';
	import { registerBuiltInEmojiPacks } from './packs/index.js';
	import { getThemeContext } from '../theme/theme.svelte.js';

	registerBuiltInEmojiPacks();

	interface Props {
		/** Shortcode (e.g. "rocket", "happy") or literal Unicode emoji */
		name: string;
		/** Optional explicit emoji set id; inherits from ThemeProvider otherwise */
		set?: string;
		/** Pixel size */
		size?: number;
		/** Accessible label (when omitted, treated as decorative aria-hidden) */
		label?: string;
		class?: string;
	}

	let {
		name,
		set,
		size = 20,
		label,
		class: className = '',
	}: Props = $props();

	const themeCtx = getThemeContext();
	const activeSetId = $derived(set ?? themeCtx?.emojiSet ?? 'native');
	const descriptor = $derived(getEmojiSet(activeSetId).resolve(name));
</script>

{#if descriptor.type === 'img'}
	<img
		src={descriptor.src}
		alt={label ?? descriptor.alt ?? ''}
		width={size}
		height={size}
		aria-hidden={label ? undefined : 'true'}
		loading="lazy"
		decoding="async"
		class="inline-block shrink-0 align-[-0.18em] {descriptor.pixelated ? 'hiai-emoji-pixelated' : ''} {className}"
	/>
{:else if descriptor.type === 'component'}
	{@const Comp = descriptor.component}
	<Comp {size} {label} class="inline-block shrink-0 align-[-0.18em] {className}" />
{:else if descriptor.type === 'svg'}
	<span
		class="hiai-emoji-svg inline-flex shrink-0 items-center justify-center align-[-0.18em] {descriptor.pixelated ? 'hiai-emoji-pixelated' : ''} {className}"
		style="width: {size}px; height: {size}px;"
		role={label ? 'img' : undefined}
		aria-label={label}
		aria-hidden={label ? undefined : 'true'}
	>
		{@html descriptor.html}
	</span>
{:else if descriptor.type === 'font-glyph'}
	<span
		class="inline-block shrink-0 leading-none align-[-0.1em] text-current {className}"
		style="font-family: '{descriptor.fontFamily}', sans-serif; font-size: {size}px;"
		role={label ? 'img' : undefined}
		aria-label={label}
		aria-hidden={label ? undefined : 'true'}
	>{descriptor.char}</span>
{:else}
	<span
		class="inline-block shrink-0 leading-none {className}"
		style="font-size: {size}px;"
		role={label ? 'img' : undefined}
		aria-label={label}
		aria-hidden={label ? undefined : 'true'}
	>{descriptor.char}</span>
{/if}

<style>
	.hiai-emoji-svg :global(svg) {
		width: 100%;
		height: 100%;
		display: block;
	}
	.hiai-emoji-pixelated {
		image-rendering: pixelated;
		image-rendering: crisp-edges;
	}
</style>
