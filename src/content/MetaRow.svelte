<!--
  @hiai-gg/hiai-ui/content — MetaRow
  Compact semantic <dl> key/value metadata rows with semantic tone highlights.
-->
<script lang="ts">
	import { cn } from '../lib/utils.js';

	export interface MetaRowItem {
		label: string;
		value: string;
		tone?: 'default' | 'success' | 'danger' | 'info';
	}

	interface Props {
		rows: ReadonlyArray<MetaRowItem>;
		class?: string;
	}

	let { rows, class: className = '' }: Props = $props();

	function valueClass(tone?: MetaRowItem['tone']): string {
		if (tone === 'success') return 'text-success';
		if (tone === 'danger') return 'text-destructive';
		if (tone === 'info') return 'text-primary';
		return 'text-foreground';
	}
</script>

<dl data-slot="meta-row" class={cn('m-0 grid gap-1.5 font-mono text-xs font-semibold', className)}>
	{#each rows as row (row.label)}
		<div class="flex items-baseline justify-between gap-4" data-tone={row.tone ?? 'default'}>
			<dt class="text-muted-foreground">{row.label}</dt>
			<dd class={cn('m-0 text-right tabular-nums', valueClass(row.tone))}>{row.value}</dd>
		</div>
	{/each}
</dl>
