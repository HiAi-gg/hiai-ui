<script lang="ts">
	import { Sun, Moon } from 'lucide-svelte';
	import { tick } from 'svelte';
	import { applyTheme } from '../lib/themes.js';
	import { runThemeSpread } from '../lib/theme-spread.js';
	import { getThemeContext } from '../theme/theme.svelte.js';

	let {
		storageKey = 'hiai-theme',
		themeId = 'hiai',
		applyInlineTheme = false,
		dark = $bindable(false),
	}: {
		storageKey?: string;
		themeId?: string;
		/** Legacy opt-in: writes inline palette variables over the active CSS theme. */
		applyInlineTheme?: boolean;
		dark?: boolean;
	} = $props();

	const ctx = getThemeContext();

	function persistStandalone(next: boolean) {
		dark = next;
		document.documentElement.classList.toggle('dark', next);
		document.documentElement.setAttribute('data-mode', next ? 'dark' : 'light');
		document.documentElement.style.colorScheme = next ? 'dark' : 'light';
		if (applyInlineTheme) {
			applyTheme(themeId, next);
		}
		try {
			localStorage.setItem(storageKey, next ? 'dark' : 'light');
		} catch {
			// Storage may be unavailable (Safari private mode, SSR, quota).
			// Theme still applies in-memory for this session.
		}
	}

	function toggle(event: MouseEvent) {
		if (ctx) {
			ctx.toggleMode(event);
			dark = ctx.resolvedMode === 'dark';
			return;
		}
		const next = !dark;
		void runThemeSpread(
			async () => {
				persistStandalone(next);
				await tick();
			},
			{ x: event.clientX, y: event.clientY },
		);
	}

	$effect(() => {
		if (ctx) {
			dark = ctx.resolvedMode === 'dark';
			return;
		}
		let saved: string | null = null;
		try {
			saved = localStorage.getItem(storageKey);
		} catch {
			// Storage may be unavailable — fall through to OS preference.
		}
		const prefersDark =
			typeof window !== 'undefined' &&
			window.matchMedia('(prefers-color-scheme: dark)').matches;
		dark = saved === 'dark' || (!saved && prefersDark);
		document.documentElement.classList.toggle('dark', dark);
		document.documentElement.setAttribute('data-mode', dark ? 'dark' : 'light');
		document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
		if (applyInlineTheme) {
			applyTheme(themeId, dark);
		}
	});
</script>

<button
	type="button"
	onclick={toggle}
	class="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-input bg-background text-sm hover:bg-accent hover:text-accent-foreground"
	aria-label="Toggle theme"
>
	{#if dark}
		<Sun class="h-4 w-4" aria-hidden="true" />
	{:else}
		<Moon class="h-4 w-4" aria-hidden="true" />
	{/if}
</button>
