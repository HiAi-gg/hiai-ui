<!--
  @hiai-gg/hiai-ui/content — ProvenanceNote (source/freshness citation badge)
-->
<script lang="ts">
	import { Info } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';

	interface Props {
		source: string;
		updatedAt?: string;
		href?: string;
		class?: string;
	}

	let { source, updatedAt, href, class: className = '' }: Props = $props();
</script>

<div
	data-slot="provenance-note"
	class={cn('inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/60 px-2.5 py-1 text-[11px] text-muted-foreground', className)}
>
	<Info class="h-3 w-3 shrink-0" aria-hidden="true" />
	<span>
		Source:
		{#if href}
			<a {href} target="_blank" rel="noopener noreferrer" class="font-medium text-foreground underline">{source}</a>
		{:else}
			<strong class="font-medium text-foreground">{source}</strong>
		{/if}
		{#if updatedAt}
			<span class="ml-1 opacity-80">({updatedAt})</span>
		{/if}
	</span>
</div>
