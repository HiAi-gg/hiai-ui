<!--
  @hiai-gg/hiai-ui/commerce — ProductCard (generalized editorial commerce card)
-->
<script lang="ts">
	import { cn } from '../lib/utils.js';

	interface Props {
		title: string;
		price?: string;
		compareAtPrice?: string;
		badge?: string;
		subtitle?: string;
		image?: string;
		href?: string;
		onAction?: () => void;
		actionLabel?: string;
		class?: string;
	}

	let {
		title,
		price,
		compareAtPrice,
		badge,
		subtitle,
		image,
		href,
		onAction,
		actionLabel = 'Add',
		class: className = '',
	}: Props = $props();
</script>

<article data-slot="card" class={cn('hiai-surface group flex flex-col overflow-hidden transition-transform hover:-translate-y-0.5', className)}>
	<div class="relative aspect-[4/3] w-full overflow-hidden bg-muted">
		{#if image}
			<img src={image} alt={title} loading="lazy" class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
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
					<span class="text-base font-bold text-foreground tabular-nums">{price}</span>
				{/if}
				{#if compareAtPrice}
					<span class="text-xs text-muted-foreground line-through tabular-nums">{compareAtPrice}</span>
				{/if}
			</div>
			{#if onAction}
				<button
					type="button"
					onclick={onAction}
					class="rounded-[var(--radius-control)] bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:opacity-90"
				>{actionLabel}</button>
			{/if}
		</div>
	</div>
</article>
