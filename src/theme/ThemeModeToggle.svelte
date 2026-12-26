<!--
  @hiai-gg/hiai-ui — ThemeModeToggle
  Light / Dark (or 3-state Light / Dark / System) toggle using circular View Transitions.
-->
<script lang="ts">
	import { Monitor } from 'lucide-svelte';
	import { getThemeContext } from './theme.svelte.js';
	import { runColorModeTransition } from './color-mode-transition.js';
	import SunMoonIcon from '../icons/morph/SunMoonIcon.svelte';
	import { cn } from '../lib/utils.js';

	interface Props {
		/** Include 'system' in the cycle when true */
		allowSystem?: boolean;
		/** Optional controlled mode when used without ThemeProvider */
		isDark?: boolean;
		onToggle?: (nextDark: boolean) => void;
		size?: 'sm' | 'md' | 'lg';
		class?: string;
		label?: string;
	}

	let {
		allowSystem = false,
		isDark: controlledDark,
		onToggle,
		size = 'md',
		class: className = '',
		label,
	}: Props = $props();

	const ctx = getThemeContext();

	const resolvedDark = $derived(
		controlledDark !== undefined ? controlledDark : (ctx?.resolvedMode === 'dark'),
	);
	const modePref = $derived(ctx?.mode ?? (resolvedDark ? 'dark' : 'light'));

	const sizeClass = $derived(
		size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-11 w-11' : 'h-9 w-9',
	);

	const ariaLabel = $derived(
		label ??
			(allowSystem && modePref === 'system'
				? 'Theme: System (click to switch to Light)'
				: resolvedDark
					? 'Switch to light mode'
					: 'Switch to dark mode'),
	);

	function handleClick(event: MouseEvent) {
		if (ctx) {
			if (allowSystem) {
				const order = ['light', 'dark', 'system'] as const;
				const next = order[(order.indexOf(ctx.mode) + 1) % order.length];
				ctx.setMode(next, event);
			} else {
				ctx.toggleMode(event);
			}
			onToggle?.(ctx.resolvedMode === 'dark');
			return;
		}
		if (typeof document !== 'undefined') {
			const nextDark = !document.documentElement.classList.contains('dark');
			runColorModeTransition(() => {
				document.documentElement.classList.toggle('dark', nextDark);
				document.documentElement.setAttribute('data-mode', nextDark ? 'dark' : 'light');
				onToggle?.(nextDark);
			}, event);
		}
	}
</script>

<button
	type="button"
	onclick={handleClick}
	aria-label={ariaLabel}
	title={ariaLabel}
	data-slot="theme-mode-toggle"
	class={cn(
		'inline-flex shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-[var(--surface-border)] bg-[var(--surface-bg)] text-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
		sizeClass,
		className,
	)}
>
	{#if allowSystem && modePref === 'system'}
		<Monitor class="h-4 w-4" aria-hidden="true" />
	{:else}
		<SunMoonIcon dark={resolvedDark} size={18} />
	{/if}
</button>
