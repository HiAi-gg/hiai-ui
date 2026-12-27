<!--
  @hiai-gg/hiai-ui/sections — StatsSection
  Responsive KPI / metric band styled with semantic tokens.
-->
<script lang="ts">
	import { cn } from '../lib/utils.js';

	export interface StatSectionItem {
		value: string;
		label: string;
		hint?: string;
	}

	interface Props {
		title?: string;
		subtitle?: string;
		items: ReadonlyArray<StatSectionItem>;
		class?: string;
	}

	let { title, subtitle, items, class: className = '' }: Props = $props();
</script>

<section data-slot="stats-section" class={cn('hiai-surface space-y-5 p-5 sm:p-7', className)}>
	{#if title || subtitle}
		<div class="space-y-1">
			{#if title}
				<h2 class="text-xl font-bold text-foreground sm:text-2xl">{title}</h2>
			{/if}
			{#if subtitle}
				<p class="text-xs text-muted-foreground sm:text-sm">{subtitle}</p>
			{/if}
		</div>
	{/if}

	<dl class="m-0 grid grid-cols-2 gap-4 sm:grid-cols-4">
		{#each items as item (item.label)}
			<div class="space-y-0.5 border-l-2 border-primary pl-3">
				<dd class="m-0 text-2xl font-extrabold tracking-tight text-foreground tabular-nums sm:text-3xl">
					{item.value}
				</dd>
				<dt class="text-xs font-semibold text-foreground">{item.label}</dt>
				{#if item.hint}
					<p class="m-0 text-[11px] text-muted-foreground">{item.hint}</p>
				{/if}
			</div>
		{/each}
	</dl>
</section>
