<!--
  @hiai-gg/hiai-ui/directory — ActiveFilterChips
  Dismissible active filter chips with one-click Reset all.
-->
<script lang="ts">
	import { X } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';

	export interface ActiveFilterChip {
		key: string;
		label: string;
		value: string;
	}

	let {
		chips,
		onRemove,
		onResetAll,
		class: className = '',
	}: {
		chips: ReadonlyArray<ActiveFilterChip>;
		onRemove: (key: string) => void;
		onResetAll: () => void;
		class?: string;
	} = $props();
</script>

{#if chips.length > 0}
	<div class={cn('flex flex-wrap items-center gap-1.5', className)} data-slot="active-filter-chips" role="list" aria-label="Active filters">
		{#each chips as chip (chip.key)}
			<button
				type="button"
				onclick={() => onRemove(chip.key)}
				aria-label={`Remove filter ${chip.label}: ${chip.value}`}
				class="inline-flex items-center gap-1 rounded-full border border-primary/40 bg-accent px-2.5 py-1 text-[11px] font-medium text-accent-foreground hover:border-primary"
			>
				<span class="text-muted-foreground">{chip.label}:</span>
				<span class="font-semibold">{chip.value}</span>
				<X class="h-3 w-3" aria-hidden="true" />
			</button>
		{/each}
		<button
			type="button"
			onclick={onResetAll}
			class="rounded-full px-2.5 py-1 text-[11px] font-semibold text-muted-foreground underline hover:text-foreground"
		>
			Reset all
		</button>
	</div>
{/if}
