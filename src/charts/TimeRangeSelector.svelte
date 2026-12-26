<!--
  @hiai-gg/hiai-ui/charts — TimeRangeSelector
  Compact segmented time-range selector absorbed from hiai-observe with roving tabindex.
-->
<script lang="ts">
	import { cn } from '../lib/utils.js';
	import { rovingTabindex } from '../lib/interactions/keyboard.js';

	export interface TimeRangeOption {
		value: string;
		label: string;
	}

	const DEFAULT_OPTIONS: ReadonlyArray<TimeRangeOption> = [
		{ value: '15m', label: '15m' },
		{ value: '1h', label: '1h' },
		{ value: '6h', label: '6h' },
		{ value: '24h', label: '24h' },
		{ value: '7d', label: '7d' },
		{ value: '30d', label: '30d' },
	];

	interface Props {
		value?: string;
		options?: ReadonlyArray<TimeRangeOption>;
		onChange?: (value: string) => void;
		ariaLabel?: string;
		class?: string;
	}

	let {
		value = $bindable('24h'),
		options = DEFAULT_OPTIONS,
		onChange,
		ariaLabel = 'Time range',
		class: className = '',
	}: Props = $props();

	function select(next: string) {
		value = next;
		onChange?.(next);
	}
</script>

<div
	role="radiogroup"
	aria-label={ariaLabel}
	use:rovingTabindex={{ orientation: 'horizontal' }}
	data-slot="time-range-selector"
	class={cn('inline-flex flex-wrap items-center gap-0.5 rounded-[var(--radius-control)] border border-border bg-muted/60 p-0.5 text-xs', className)}
>
	{#each options as opt (opt.value)}
		{@const active = value === opt.value}
		<button
			type="button"
			role="radio"
			aria-checked={active}
			onclick={() => select(opt.value)}
			class={cn(
				'min-h-[30px] rounded-[var(--radius-control)] px-2.5 font-mono text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
				active ? 'bg-primary text-primary-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground',
			)}
			style="touch-action: manipulation;"
		>
			{opt.label}
		</button>
	{/each}
</div>
