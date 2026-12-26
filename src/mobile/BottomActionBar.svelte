<!-- Sticky bottom action bar with safe-area padding -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '../lib/utils.js';

	interface Props {
		children?: Snippet;
		class?: string;
	}

	let { children, class: className = '' }: Props = $props();
</script>

<div
	data-slot="bottom-action-bar"
	class={cn(
		'sticky bottom-0 z-30 flex items-center gap-2 border-t border-[var(--surface-border)] bg-[var(--surface-bg)] px-4 py-3 backdrop-blur-md',
		className,
	)}
	style="padding-bottom: calc(0.75rem + env(safe-area-inset-bottom));"
>
	{@render children?.()}
</div>
