<!--
  @hiai-gg/hiai-ui/discover — DiscoverFilterBar
  Search bar, Websites / Apps toggle, active filter chips, and one-click reset.
-->
<script lang="ts">
	import { RotateCcw, Search } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';

	export type DiscoverKindFilter = 'all' | 'website' | 'app';

	let {
		query = $bindable(''),
		kind = $bindable<DiscoverKindFilter>('all'),
		selectedOnly = $bindable(false),
		resultCount,
		onReset,
		class: className = '',
	}: {
		query?: string;
		kind?: DiscoverKindFilter;
		selectedOnly?: boolean;
		resultCount?: number;
		onReset?: () => void;
		class?: string;
	} = $props();

	const hasFilters = $derived(query.trim().length > 0 || kind !== 'all' || selectedOnly);

	function reset() {
		query = '';
		kind = 'all';
		selectedOnly = false;
		onReset?.();
	}
</script>

<div class={cn('space-y-2.5', className)} data-slot="discover-filter-bar">
	<div class="flex flex-wrap items-center gap-2">
		<label class="relative min-w-[200px] flex-1">
			<Search class="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
			<input
				bind:value={query}
				type="search"
				placeholder="Search websites & apps…"
				class="h-9 w-full rounded-[var(--radius-control)] border border-input bg-background pl-8 pr-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
			/>
		</label>

		<div role="group" aria-label="Filter by type" class="inline-flex items-center gap-0.5 rounded-[var(--radius-control)] border border-border bg-muted/60 p-0.5 text-[11px]">
			{#each [
				{ id: 'all', label: 'All' },
				{ id: 'website', label: 'Websites' },
				{ id: 'app', label: 'Apps' },
			] as opt (opt.id)}
				<button
					type="button"
					aria-pressed={kind === opt.id}
					onclick={() => (kind = opt.id as DiscoverKindFilter)}
					class={cn(
						'rounded-[calc(var(--radius-control)-2px)] px-2.5 py-1 font-semibold transition-colors',
						kind === opt.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
					)}
				>{opt.label}</button>
			{/each}
		</div>

		<button
			type="button"
			aria-pressed={selectedOnly}
			onclick={() => (selectedOnly = !selectedOnly)}
			class={cn(
				'h-9 rounded-[var(--radius-control)] border px-3 text-[11px] font-semibold transition-colors',
				selectedOnly ? 'border-primary bg-accent text-accent-foreground' : 'border-border bg-card text-foreground hover:border-primary/60',
			)}
		>Selected only</button>

		{#if hasFilters}
			<button
				type="button"
				onclick={reset}
				class="inline-flex h-9 items-center gap-1 rounded-[var(--radius-control)] px-2.5 text-[11px] font-semibold text-muted-foreground hover:bg-muted hover:text-foreground"
			>
				<RotateCcw class="h-3 w-3" aria-hidden="true" />
				<span>Reset</span>
			</button>
		{/if}
	</div>

	{#if resultCount === 0}
		<div class="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] border border-dashed border-border bg-muted/35 px-4 py-3 text-xs text-muted-foreground" role="status">
			<span>No examples match your current filters.</span>
			<button type="button" onclick={reset} class="font-semibold text-primary underline">Reset filters</button>
		</div>
	{/if}
</div>
