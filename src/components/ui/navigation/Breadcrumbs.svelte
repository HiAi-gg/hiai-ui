<script lang="ts">
	import { ChevronRight } from 'lucide-svelte';
	import { cn } from '../../../lib/utils.js';

	export interface BreadcrumbItem {
		label: string;
		href?: string;
	}

	interface Props {
		items: ReadonlyArray<BreadcrumbItem>;
		class?: string;
	}

	let { items, class: className = '' }: Props = $props();
</script>

<nav aria-label="Breadcrumb" data-slot="breadcrumbs" class={cn('flex items-center', className)}>
	<ol class="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
		{#each items as item, idx (`${item.label}-${idx}`)}
			<li class="inline-flex items-center gap-1.5">
				{#if idx > 0}
					<ChevronRight class="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
				{/if}
				{#if item.href && idx < items.length - 1}
					<a href={item.href} class="hover:text-foreground transition-colors">{item.label}</a>
				{:else}
					<span
						aria-current={idx === items.length - 1 ? 'page' : undefined}
						class={idx === items.length - 1 ? 'font-medium text-foreground' : ''}
					>{item.label}</span>
				{/if}
			</li>
		{/each}
	</ol>
</nav>
