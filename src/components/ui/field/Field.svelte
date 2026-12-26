<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '../../../lib/utils.js';

	interface Props {
		label?: string;
		forId?: string;
		description?: string;
		error?: string;
		required?: boolean;
		children?: Snippet;
		class?: string;
	}

	let {
		label,
		forId,
		description,
		error,
		required = false,
		children,
		class: className = '',
	}: Props = $props();
</script>

<div data-slot="field" class={cn('space-y-1.5', className)}>
	{#if label}
		<label
			for={forId}
			class="block text-sm font-medium leading-none text-foreground"
		>
			{label}
			{#if required}
				<span class="ml-0.5 text-destructive" aria-hidden="true">*</span>
			{/if}
		</label>
	{/if}
	{@render children?.()}
	{#if description && !error}
		<p class="text-xs text-muted-foreground">{description}</p>
	{/if}
	{#if error}
		<p role="alert" class="text-xs font-medium text-destructive">{error}</p>
	{/if}
</div>
