<!--
  @hiai-gg/hiai-ui/sections — PricingSection
  Universal pricing tier cards driven by semantic tokens & all 11 surface styles.
-->
<script lang="ts">
	import { Check } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';

	export interface PricingPlanItem {
		id: string;
		name: string;
		price: string;
		period?: string;
		description?: string;
		features: ReadonlyArray<string>;
		ctaLabel: string;
		ctaHref?: string;
		onSelect?: () => void;
		highlighted?: boolean;
		badge?: string;
	}

	interface Props {
		eyebrow?: string;
		title?: string;
		subtitle?: string;
		plans: ReadonlyArray<PricingPlanItem>;
		class?: string;
	}

	let { eyebrow, title, subtitle, plans, class: className = '' }: Props = $props();

	const gridCols = $derived(
		plans.length === 2
			? 'grid-cols-1 md:grid-cols-2'
			: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
	);
</script>

<section data-slot="pricing-section" class={cn('space-y-6', className)}>
	{#if eyebrow || title || subtitle}
		<div class="max-w-2xl space-y-1.5">
			{#if eyebrow}
				<span class="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-primary">{eyebrow}</span>
			{/if}
			{#if title}
				<h2 class="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{title}</h2>
			{/if}
			{#if subtitle}
				<p class="text-sm text-muted-foreground">{subtitle}</p>
			{/if}
		</div>
	{/if}

	<div class={cn('grid gap-4', gridCols)}>
		{#each plans as plan (plan.id)}
			<article
				data-slot="card"
				data-highlighted={plan.highlighted ? 'true' : undefined}
				class={cn(
					'hiai-surface flex flex-col justify-between gap-5 p-6',
					plan.highlighted && 'ring-2 ring-primary',
				)}
			>
				<div class="space-y-4">
					<div class="flex items-start justify-between gap-2">
						<div>
							<h3 class="text-lg font-bold text-foreground">{plan.name}</h3>
							{#if plan.description}
								<p class="mt-0.5 text-xs text-muted-foreground">{plan.description}</p>
							{/if}
						</div>
						{#if plan.badge}
							<span class="shrink-0 rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-bold text-primary-foreground">
								{plan.badge}
							</span>
						{/if}
					</div>

					<div class="flex items-baseline gap-1">
						<span class="text-3xl font-extrabold tracking-tight text-foreground tabular-nums">{plan.price}</span>
						{#if plan.period}
							<span class="text-xs text-muted-foreground">{plan.period}</span>
						{/if}
					</div>

					<ul class="m-0 list-none space-y-2 p-0 text-xs text-foreground sm:text-sm">
						{#each plan.features as feat (feat)}
							<li class="flex items-start gap-2">
								<Check class="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
								<span>{feat}</span>
							</li>
						{/each}
					</ul>
				</div>

				{#if plan.ctaHref}
					<a
						href={plan.ctaHref}
						onclick={plan.onSelect}
						data-slot="button"
						class={cn(
							'inline-flex min-h-10 w-full items-center justify-center rounded-[var(--radius-control)] px-4 py-2 text-sm font-semibold transition-opacity hover:opacity-90',
							plan.highlighted
								? 'bg-primary text-primary-foreground'
								: 'border border-[var(--surface-border)] bg-[var(--surface-bg)] text-foreground hover:bg-accent',
						)}
					>
						{plan.ctaLabel}
					</a>
				{:else}
					<button
						type="button"
						onclick={plan.onSelect}
						data-slot="button"
						class={cn(
							'inline-flex min-h-10 w-full cursor-pointer items-center justify-center rounded-[var(--radius-control)] px-4 py-2 text-sm font-semibold transition-opacity hover:opacity-90',
							plan.highlighted
								? 'bg-primary text-primary-foreground'
								: 'border border-[var(--surface-border)] bg-[var(--surface-bg)] text-foreground hover:bg-accent',
						)}
					>
						{plan.ctaLabel}
					</button>
				{/if}
			</article>
		{/each}
	</div>
</section>
