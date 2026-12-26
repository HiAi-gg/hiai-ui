<!--
  @hiai-gg/hiai-ui/sections — FeatureGrid
  Universal landing feature grid (cards | bento | minimal).
-->
<script lang="ts">
	import type { Component } from 'svelte';
	import { cn } from '../lib/utils.js';

	export interface FeatureSectionItem {
		title: string;
		description: string;
		badge?: string;
		// Accepts both Svelte 5 Component functions and legacy class-based icon components (e.g. lucide-svelte).
		icon?: Component<{ class?: string; 'aria-hidden'?: boolean | 'true' | 'false' }> | (new (...args: never[]) => unknown);
		wide?: boolean;
	}

	interface Props {
		eyebrow?: string;
		title?: string;
		subtitle?: string;
		items: ReadonlyArray<FeatureSectionItem>;
		columns?: 2 | 3 | 4;
		variant?: 'cards' | 'bento' | 'minimal';
		class?: string;
	}

	let {
		eyebrow,
		title,
		subtitle,
		items,
		columns = 3,
		variant = 'cards',
		class: className = '',
	}: Props = $props();

	const gridCols = $derived(
		variant === 'bento'
			? 'grid-cols-1 md:grid-cols-3'
			: columns === 2
				? 'grid-cols-1 sm:grid-cols-2'
				: columns === 4
					? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
					: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
	);
</script>

<section data-slot="feature-grid" data-variant={variant} class={cn('space-y-6', className)}>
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
		{#each items as item (item.title)}
			{@const ItemIcon = item.icon}
			<article
				data-slot="card"
				class={cn(
					'flex flex-col gap-2.5 p-5',
					variant === 'minimal'
						? 'border-t border-[var(--surface-border)] px-0 pt-4'
						: 'hiai-surface',
					variant === 'bento' && item.wide && 'md:col-span-2',
				)}
			>
				<div class="flex items-center justify-between gap-2">
					{#if ItemIcon}
						{@const RenderIcon = ItemIcon as Component<{ class?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>}
						<div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-control)] bg-accent text-primary">
							<RenderIcon class="h-4.5 w-4.5" aria-hidden="true" />
						</div>
					{/if}
					{#if item.badge}
						<span class="rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-accent-foreground">
							{item.badge}
						</span>
					{/if}
				</div>
				<h3 class="text-base font-bold text-foreground">{item.title}</h3>
				<p class="text-xs leading-relaxed text-muted-foreground sm:text-sm">{item.description}</p>
			</article>
		{/each}
	</div>
</section>
