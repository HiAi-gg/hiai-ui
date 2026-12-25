<script lang="ts">
	import '../app.css';
	import type { Snippet } from 'svelte';
	import { ThemeProvider } from '../theme/index.js';

	let { children }: { children?: Snippet } = $props();
</script>

<ThemeProvider
	defaultMode="light"
	defaultStyle="hiai"
	defaultPalette="mint-canon"
	defaultFont="hiai"
	loadGoogleFonts={true}
>
	{@render children?.()}
</ThemeProvider>
