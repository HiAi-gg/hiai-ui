<!--
  @hiai-gg/hiai-ui/content — Chip
  Selectable filter / category / tag pill (renders <a> when href is set, <button aria-pressed> otherwise).
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '../lib/utils.js';

	interface Props {
		selected?: boolean;
		pressed?: boolean;
		size?: 'sm' | 'md';
		href?: string;
		type?: 'button' | 'submit';
		disabled?: boolean;
		onclick?: (e: MouseEvent) => void;
		class?: string;
		children?: Snippet;
	}

	let {
		selected = false,
		pressed,
		size = 'sm',
		href,
		type = 'button',
		disabled = false,
		onclick,
		class: className = '',
		children,
	}: Props = $props();

	const isPressed = $derived(pressed ?? selected);

	const classes = $derived(
		cn(
			'inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border font-semibold leading-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
			size === 'md' ? 'min-h-9 px-4 py-1.5 text-xs' : 'min-h-7 px-2.5 py-1 text-xs',
			isPressed
				? 'border-primary bg-primary text-primary-foreground shadow-sm'
				: 'border-[var(--surface-border)] bg-[var(--surface-bg)] text-foreground hover:border-primary/50 hover:bg-accent/60',
			className,
		),
	);
</script>

{#if href}
	<a
		data-slot="chip"
		data-size={size}
		data-selected={isPressed ? 'true' : undefined}
		{href}
		{onclick}
		class={classes}
	>
		{@render children?.()}
	</a>
{:else}
	<button
		data-slot="chip"
		data-size={size}
		data-selected={isPressed ? 'true' : undefined}
		{type}
		{disabled}
		aria-pressed={isPressed}
		{onclick}
		class={classes}
	>
		{@render children?.()}
	</button>
{/if}
