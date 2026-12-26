<!--
  @hiai-gg/hiai-ui — <Emoji />
  Renders via the active EmojiSetAdapter. Built-in packs are lazy-loaded client-side
  on first use so SSR and initial JS stay lightweight.
-->
<script lang="ts">
	import { onDestroy } from 'svelte';
	import { getEmojiSet, hasEmojiSet, subscribeEmojiRegistry } from './registry.js';
	import { isBuiltInEmojiPack, loadEmojiPack } from './packs/loaders.js';
	import { getThemeContext } from '../theme/theme.svelte.js';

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
	let registryTick = $state(0);

	const unsub = subscribeEmojiRegistry(() => {
		registryTick += 1;
	});
	onDestroy(unsub);

	const activeSetId = $derived(set ?? themeCtx?.emojiSet ?? 'native');

	$effect(() => {
		if (typeof window === 'undefined') return;
		const id = activeSetId;
		if (id !== 'native' && isBuiltInEmojiPack(id) && !hasEmojiSet(id)) {
			void loadEmojiPack(id);
		}
	});

	const descriptor = $derived.by(() => {
		void registryTick;
		return getEmojiSet(activeSetId).resolve(name);
	});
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
