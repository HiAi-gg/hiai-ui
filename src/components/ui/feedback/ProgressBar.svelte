<script lang="ts">
	import { cn } from '../../../lib/utils.js';

	interface Props {
		value?: number;
		max?: number;
		label?: string;
		showValue?: boolean;
		class?: string;
	}

	let {
		value = 0,
		max = 100,
		label,
		showValue = false,
		class: className = '',
	}: Props = $props();

	const pct = $derived(Math.min(100, Math.max(0, (value / Math.max(1, max)) * 100)));
</script>

<div class={cn('w-full space-y-1', className)}>
	{#if label || showValue}
		<div class="flex items-center justify-between text-xs text-muted-foreground">
			<span>{label ?? ''}</span>
			{#if showValue}
				<span class="tabular-nums font-medium text-foreground">{Math.round(pct)}%</span>
			{/if}
		</div>
	{/if}
	<div
		role="progressbar"
		aria-valuenow={value}
		aria-valuemin={0}
		aria-valuemax={max}
		aria-label={label ?? 'Progress'}
		data-slot="progress-bar"
		class="h-2 w-full overflow-hidden rounded-full bg-muted"
	>
		<div
			class="h-full rounded-full bg-primary transition-[width] duration-200 ease-out"
			style="width: {pct}%;"
		></div>
	</div>
</div>
