<!--
  @hiai-gg/hiai-ui/content — TickerStrip (horizontal marquee / breaking strip, reduced-motion safe)
-->
<script lang="ts">
	import { cn } from '../lib/utils.js';

	interface Props {
		items: ReadonlyArray<string>;
		label?: string;
		class?: string;
	}

	let { items, label, class: className = '' }: Props = $props();
</script>

<div
	data-slot="ticker-strip"
	class={cn(
		'flex items-center gap-3 overflow-hidden border-y border-border bg-muted/60 px-3 py-2 text-xs font-medium text-foreground',
		className,
	)}
>
	{#if label}
		<span class="shrink-0 rounded-[var(--radius-control)] bg-primary px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary-foreground">
			{label}
		</span>
	{/if}
	<div class="hiai-no-scrollbar flex items-center gap-6 overflow-x-auto whitespace-nowrap">
		{#each items as item, idx (`${item}-${idx}`)}
			<span class="inline-flex items-center gap-2">
				<span class="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true"></span>
				{item}
			</span>
		{/each}
	</div>
</div>
