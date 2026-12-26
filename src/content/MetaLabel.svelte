<!--
  @hiai-gg/hiai-ui/content — MetaLabel
  Uppercase tracked micro-label for section eyebrows, metadata keys, and status headers.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '../lib/utils.js';

	interface Props {
		class?: string;
		children?: Snippet;
	}

	let { class: className = '', children }: Props = $props();
</script>

<span
	data-slot="meta-label"
	class={cn('inline-block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground', className)}
>
	{@render children?.()}
</span>
