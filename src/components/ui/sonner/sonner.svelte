<script lang="ts">
	// Thin wrapper around svelte-sonner's Toaster, synced with the app's active theme.
	import { onMount } from 'svelte';
	import { Toaster } from 'svelte-sonner';
	import { getThemeContext } from '../../../theme/theme.svelte.js';

	let {
		position = 'bottom-right',
		richColors = true,
		closeButton = true,
		theme,
	}: {
		position?: 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';
		richColors?: boolean;
		closeButton?: boolean;
		theme?: 'light' | 'dark' | 'system';
	} = $props();

	const ctx = getThemeContext();

	function readDomTheme(): 'light' | 'dark' {
		if (typeof document === 'undefined') return 'light';
		const root = document.documentElement;
		if (root.classList.contains('dark') || root.getAttribute('data-mode') === 'dark') {
			return 'dark';
		}
		return 'light';
	}

	let domTheme = $state<'light' | 'dark'>(readDomTheme());

	onMount(() => {
		domTheme = readDomTheme();
		if (typeof MutationObserver === 'undefined') return;
		const observer = new MutationObserver(() => {
			domTheme = readDomTheme();
		});
		observer.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ['class', 'data-mode'],
		});
		return () => observer.disconnect();
	});

	const resolvedTheme = $derived<'light' | 'dark' | 'system'>(
		theme ?? (ctx ? ctx.resolvedMode : domTheme),
	);
</script>

<Toaster
	{position}
	{richColors}
	{closeButton}
	theme={resolvedTheme}
	toastOptions={{
		classes: {
			toast: 'group toast !bg-background !text-foreground !border-border !shadow-lg',
			title: 'text-sm font-semibold',
			description: '!text-muted-foreground text-xs',
			actionButton: '!bg-primary !text-primary-foreground',
			cancelButton: '!bg-muted !text-muted-foreground',
			success: '!text-success',
			error: '!text-destructive',
		},
	}}
/>
