<!--
  @hiai-gg/hiai-ui/commerce — CompareButton (toggles item in CompareTray)
-->
<script lang="ts">
	import { Scale, Check } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';

	interface Props {
		active?: boolean;
		onToggle?: () => void;
		label?: string;
		activeLabel?: string;
		class?: string;
	}

	let {
		active = false,
		onToggle,
		label = 'Compare',
		activeLabel = 'In compare',
		class: className = '',
	}: Props = $props();
</script>

<button
	type="button"
	aria-pressed={active}
	onclick={onToggle}
	data-slot="compare-button"
	class={cn(
		'inline-flex items-center gap-1.5 rounded-[var(--radius-control)] border px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
		active
			? 'border-primary bg-primary text-primary-foreground'
			: 'border-border bg-card text-foreground hover:bg-accent',
		className,
	)}
>
	{#if active}
		<Check class="h-3.5 w-3.5" aria-hidden="true" />
		<span>{activeLabel}</span>
	{:else}
		<Scale class="h-3.5 w-3.5" aria-hidden="true" />
		<span>{label}</span>
	{/if}
</button>
