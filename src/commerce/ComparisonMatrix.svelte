<!--
  @hiai-gg/hiai-ui/commerce — ComparisonMatrix
  Clean responsive format / pricing tier comparison table with accessible caption & highlight row.
-->
<script lang="ts">
	import { cn } from '../lib/utils.js';

	export interface MatrixRow {
		label: string;
		values: ReadonlyArray<string>;
		highlight?: boolean;
	}

	interface Props {
		title: string;
		subtitle?: string;
		columns: ReadonlyArray<string>;
		rows: ReadonlyArray<MatrixRow>;
		class?: string;
	}

	let { title, subtitle, columns, rows, class: className = '' }: Props = $props();
</script>

<div data-slot="comparison-matrix" class={cn('hiai-surface space-y-4 p-5 sm:p-6', className)}>
	<div class="space-y-1">
		<h3 class="text-lg font-bold text-foreground sm:text-xl">{title}</h3>
		{#if subtitle}
			<p class="text-xs leading-relaxed text-muted-foreground sm:text-sm">{subtitle}</p>
		{/if}
	</div>

	<div class="overflow-x-auto rounded-[var(--radius-card)] border border-border">
		<table class="w-full min-w-[540px] border-collapse text-left text-xs sm:text-sm">
			<caption class="sr-only">{title}</caption>
			<thead class="bg-muted text-[11px] font-extrabold uppercase tracking-wider text-foreground">
				<tr>
					{#each columns as col (col)}
						<th scope="col" class="px-4 py-3">{col}</th>
					{/each}
				</tr>
			</thead>
			<tbody class="divide-y divide-border bg-card text-muted-foreground">
				{#each rows as row (row.label)}
					<tr class={row.highlight ? 'bg-accent/55' : ''}>
						<th scope="row" class="px-4 py-3 font-bold text-foreground">{row.label}</th>
						{#each row.values as val, idx (`${row.label}-${idx}`)}
							<td class={cn('px-4 py-3', idx === 0 && 'font-semibold text-foreground')}>{val}</td>
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
</div>
