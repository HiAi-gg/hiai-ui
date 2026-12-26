<script lang="ts">
	import '../app.css';
	import type { Snippet } from 'svelte';
	import { ThemeProvider } from '../theme/index.js';
	import { Sonner } from '../components/ui/sonner/index.js';

	let { children }: { children?: Snippet } = $props();
</script>

<ThemeProvider
	defaultMode="light"
	defaultStyle="hiai"
	defaultPalette="mint-canon"
	defaultFont="hiai"
	defaultEmojiSet="sensa"
	loadGoogleFonts={true}
>
	{@render children?.()}
	<Sonner position="bottom-right" />
</ThemeProvider>
