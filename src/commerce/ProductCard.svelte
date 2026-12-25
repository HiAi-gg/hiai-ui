<!--
  @hiai-gg/hiai-ui/commerce — ProductCard (generalized editorial commerce card)
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '../lib/utils.js';

	interface Props {
		title: string;
		price?: string;
		compareAtPrice?: string;
		badge?: string;
		subtitle?: string;
		image?: string;
		cover?: Snippet;
		href?: string;
		selected?: boolean;
		onAction?: () => void;
		actionLabel?: string;
		selectedLabel?: string;
		class?: string;
	}

	let {
		title,
		price,
		compareAtPrice,
		badge,
		subtitle,
		image,
		cover,
		href,
		selected = false,
		onAction,
		actionLabel = 'Add',
		selectedLabel = 'Selected',
		class: className = '',
	}: Props = $props();
</script>

<article
	data-slot="card"
	class={cn(
		'hiai-surface group flex flex-col overflow-hidden transition-all hover:-translate-y-0.5',
		selected && 'ring-2 ring-primary',
		className,
	)}
>
	<div class="relative aspect-[4/3] w-full overflow-hidden bg-muted">
		{#if image}
			<img src={image} alt={title} loading="lazy" class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
		{:else if cover}
			{@render cover()}
		{/if}
		{#if badge}
			<span class="absolute left-2.5 top-2.5 rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-semibold text-primary-foreground">
				{badge}
			</span>
		{/if}
	</div>
	<div class="flex flex-1 flex-col gap-2 p-4">
		<div class="space-y-0.5">
			{#if href}
				<a {href} class="text-base font-semibold text-foreground hover:text-primary">{title}</a>
			{:else}
				<h3 class="text-base font-semibold text-foreground">{title}</h3>
			{/if}
			{#if subtitle}
				<p class="text-xs text-muted-foreground">{subtitle}</p>
			{/if}
		</div>
		<div class="mt-auto flex items-center justify-between pt-2">
			<div class="flex items-baseline gap-2">
				{#if price}
					<span class="text-base font-bold tabular-nums text-foreground">{price}</span>
				{/if}
				{#if compareAtPrice}
					<span class="text-xs tabular-nums text-muted-foreground line-through">{compareAtPrice}</span>
				{/if}
			</div>
			{#if onAction}
				<button
					type="button"
					aria-pressed={selected}
					onclick={onAction}
					class={cn(
						'rounded-[var(--radius-control)] px-3 py-1.5 text-xs font-semibold transition-colors',
						selected
							? 'border border-primary bg-accent text-accent-foreground'
							: 'bg-primary text-primary-foreground hover:opacity-90',
					)}
				>{selected ? `✓ ${selectedLabel}` : actionLabel}</button>
			{/if}
		</div>
	</div>
</article>
