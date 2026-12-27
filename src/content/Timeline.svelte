<!--
  @hiai-gg/hiai-ui/content — Timeline
  Responsive milestone / roadmap / changelog timeline driven by semantic theme tokens.
-->
<script lang="ts">
	import { cn } from '../lib/utils.js';

	export interface TimelineItem {
		id: string;
		period: string;
		title: string;
		body: string;
		current?: boolean;
	}

	interface Props {
		items?: ReadonlyArray<TimelineItem>;
		heading?: string;
		kicker?: string;
		indexLabel?: string;
		class?: string;
	}

	let {
		items = [],
		heading = '',
		kicker = '',
		indexLabel = '',
		class: className = '',
	}: Props = $props();
</script>

<section data-slot="timeline" class={cn('hiai-surface p-5 sm:p-6', className)}>
	{#if heading || kicker}
		<div class="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-[var(--surface-border)] pb-3">
			<div>
				{#if kicker}
					<div class="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-primary">{kicker}</div>
				{/if}
				{#if heading}
					<h3 class="mt-0.5 text-xl font-bold tracking-tight text-foreground">{heading}</h3>
				{/if}
			</div>
			{#if indexLabel}
				<span class="font-mono text-xs text-muted-foreground">{indexLabel}</span>
			{/if}
		</div>
	{/if}

	<ol class="m-0 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2 lg:grid-cols-4">
		{#each items as item (item.id)}
			<li
				data-current={item.current ? 'true' : undefined}
				class={cn(
					'rounded-[var(--radius-card)] border p-3.5 transition-colors',
					item.current
						? 'border-primary bg-primary text-primary-foreground shadow-sm'
						: 'border-[var(--surface-border)] bg-[var(--surface-bg)] text-foreground',
				)}
			>
				<span class={cn('font-mono text-xs font-bold', item.current ? 'text-primary-foreground/90' : 'text-primary')}>
					{item.period}
				</span>
				<h4 class="mt-1 text-sm font-bold">{item.title}</h4>
				<p class={cn('mt-1 text-xs leading-relaxed', item.current ? 'text-primary-foreground/85' : 'text-muted-foreground')}>
					{item.body}
				</p>
			</li>
		{/each}
	</ol>
</section>
