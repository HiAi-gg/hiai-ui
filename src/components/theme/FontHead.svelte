<!--
  @hiai-gg/hiai-ui — FontHead
  Injects Google Fonts preconnect + stylesheet links for an EN/PT/RU font preset.
  For self-hosted zero-CDN setups, import `@fontsource-variable/*` instead.
-->
<script lang="ts">
	import { buildGoogleFontsUrl, type FontPresetId } from '../../lib/fonts.js';

	interface Props {
		preset?: FontPresetId;
		includeCyrillic?: boolean;
		/** Optional BCP-47 locale (e.g. "zh", "hi", "ar", "bn") to load matching Noto Sans script fonts */
		locale?: string;
		preconnect?: boolean;
	}

	let {
		preset = 'hiai',
		includeCyrillic = true,
		locale,
		preconnect = true,
	}: Props = $props();

	const href = $derived(buildGoogleFontsUrl(preset, { includeCyrillic, locale }));
</script>

<svelte:head>
	{#if preconnect}
		<link rel="preconnect" href="https://fonts.googleapis.com" />
		<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	{/if}
	<link rel="stylesheet" {href} />
</svelte:head>
