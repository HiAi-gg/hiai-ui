<!--
  @hiai-gg/hiai-ui/chrome — AnalyticsGtm
  Consent-aware Google Tag Manager loader synced with cookie-consent store.
  Injects gtm.js only when analytics consent is explicitly granted.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import {
		COOKIE_CONSENT_STORAGE_KEY,
		readCookiePreferences,
		subscribeCookiePreferences,
	} from './cookie-consent.js';

	interface Props {
		gtmId: string;
		storageKey?: string;
	}

	let { gtmId, storageKey = COOKIE_CONSENT_STORAGE_KEY }: Props = $props();
	let granted = $state(false);
	let injected = $state(false);

	function sync(prefs = readCookiePreferences(storageKey)) {
		granted = Boolean(prefs?.analytics);
	}

	onMount(() => {
		sync();
		return subscribeCookiePreferences((prefs, key) => {
			if (key === storageKey) sync(prefs);
		});
	});

	$effect(() => {
		if (!granted || injected || !gtmId.trim() || typeof document === 'undefined') return;
		injected = true;
		const w = window as unknown as { dataLayer?: unknown[] };
		w.dataLayer = w.dataLayer || [];
		w.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
		const script = document.createElement('script');
		script.async = true;
		script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId.trim())}`;
		document.head.appendChild(script);
	});
</script>

{#if granted && gtmId.trim()}
	<noscript>
		<iframe
			src="https://www.googletagmanager.com/ns.html?id={encodeURIComponent(gtmId.trim())}"
			height="0"
			width="0"
			style="display:none;visibility:hidden"
			title="Google Tag Manager"
		></iframe>
	</noscript>
{/if}
