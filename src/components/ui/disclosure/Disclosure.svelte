<script lang="ts">
	import type { Snippet } from 'svelte';
	import { ChevronDown } from 'lucide-svelte';
	import { cn } from '../../../lib/utils.js';

	interface Props {
		title: string;
		open?: boolean;
		children?: Snippet;
		class?: string;
	}

	let {
		title,
		open = $bindable(false),
		children,
		class: className = '',
	}: Props = $props();
</script>

<div data-slot="disclosure" class={cn('hiai-surface overflow-hidden', className)}>
	<button
		type="button"
		aria-expanded={open}
		onclick={() => (open = !open)}
		class="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-medium text-foreground hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
	>
		<span>{title}</span>
		<ChevronDown
			class={cn('h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200', open && 'rotate-180')}
			aria-hidden="true"
		/>
	</button>
	{#if open}
		<div class="border-t border-border px-4 py-3 text-sm text-muted-foreground">
			{@render children?.()}
		</div>
	{/if}
</div>
