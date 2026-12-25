<!--
  @hiai-gg/hiai-ui — <Emoji />
  Renders via the pluggable EmojiRegistry (active theme set or explicit `set` prop).
  Zero bundled artwork packs — defaults cleanly to system Unicode until a custom set is registered.
-->
<script lang="ts">
	import { getEmojiSet } from './registry.js';
	import { getThemeContext } from '../theme/theme.svelte.js';

	interface Props {
		/** Shortcode (e.g. "rocket") or literal Unicode emoji */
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
		class="inline-block shrink-0 align-[-0.18em] {className}"
	/>
{:else if descriptor.type === 'component'}
	{@const Comp = descriptor.component}
	<Comp {size} {label} class="inline-block shrink-0 align-[-0.18em] {className}" />
{:else if descriptor.type === 'svg'}
	<span
		class="inline-flex shrink-0 items-center justify-center align-[-0.18em] {className}"
		style="width: {size}px; height: {size}px;"
		role={label ? 'img' : undefined}
		aria-label={label}
		aria-hidden={label ? undefined : 'true'}
	>
		{@html descriptor.html}
	</span>
{:else}
	<span
		class="inline-block shrink-0 leading-none {className}"
		style="font-size: {size}px;"
		role={label ? 'img' : undefined}
		aria-label={label}
		aria-hidden={label ? undefined : 'true'}
	>{descriptor.char}</span>
{/if}
