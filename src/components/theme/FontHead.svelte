<!--
  @hiai-gg/hiai-ui — FontHead
  Injects Google Fonts preconnect + stylesheet links for an EN/PT/RU font preset.
  Updates href via client effect only when hydrated so SSR/client font preferences
  from localStorage never emit Svelte 5 hydration_attribute_changed warnings.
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

	let mounted = $state(false);
	$effect(() => {
		mounted = true;
	});

	const href = $derived(buildGoogleFontsUrl(preset, { includeCyrillic, locale }));

	$effect(() => {
		if (!mounted || typeof document === 'undefined') return;
		const id = `hiai-gf-${locale ? `loc-${locale}` : 'main'}`;
		let link = document.getElementById(id) as HTMLLinkElement | null;
		if (!link) {
			link = document.createElement('link');
			link.id = id;
			link.rel = 'stylesheet';
			document.head.appendChild(link);
		}
		if (link.href !== href) {
			link.href = href;
		}
	});
</script>

<svelte:head>
	{#if preconnect}
		<link rel="preconnect" href="https://fonts.googleapis.com" />
		<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	{/if}
</svelte:head>
