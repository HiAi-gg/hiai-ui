<!--
  @hiai-gg/hiai-ui/content — TelemetryBar
  Compact live HUD status & monospace metrics strip (great for labs, dashboards & newsrooms).
-->
<script lang="ts">
	import { cn } from '../lib/utils.js';

	export interface TelemetryMetric {
		label: string;
		value: string;
		tone?: 'default' | 'ok' | 'warn';
	}

	interface Props {
		status?: string;
		metrics: ReadonlyArray<TelemetryMetric>;
		live?: boolean;
		class?: string;
	}

	let {
		status = 'SYSTEM LIVE',
		metrics,
		live = true,
		class: className = '',
	}: Props = $props();
</script>

<div
	data-slot="telemetry-bar"
	class={cn(
		'flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[var(--radius-control)] border border-border bg-card px-3.5 py-2 font-mono text-[11px]',
		className,
	)}
>
	<span class="inline-flex items-center gap-1.5 font-bold uppercase tracking-wider text-foreground">
		<span class={cn('h-2 w-2 rounded-full', live ? 'animate-pulse bg-success' : 'bg-muted-foreground')} aria-hidden="true"></span>
		{status}
	</span>
	<span class="hidden h-3.5 w-px bg-border sm:inline-block" aria-hidden="true"></span>
	{#each metrics as m (m.label)}
		<div class="inline-flex items-center gap-1.5">
			<span class="uppercase text-muted-foreground">{m.label}:</span>
			<span
				class={cn(
					'font-bold tabular-nums',
					m.tone === 'ok' ? 'text-success' : m.tone === 'warn' ? 'text-warning' : 'text-foreground',
				)}
			>
				{m.value}
			</span>
		</div>
	{/each}
</div>
