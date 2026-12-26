<!--
  @hiai-gg/hiai-ui/commerce — StorefrontHero
  Two clean storefront hero variants:
    - `bold-grid`: high-contrast color field with crisp grid framing & primary CTA
    - `editorial`: calm magazine cover layout with kicker, display headline, and disclosure note
-->
<script lang="ts">
	import { ArrowRight } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';

	let {
		kicker,
		title,
		subtitle,
		ctaLabel = 'Explore collection',
		ctaHref,
		onCtaClick,
		disclosure,
		variant = 'bold-grid',
		imageUrl,
		imageAlt = '',
		class: className = '',
	}: {
		kicker?: string;
		title: string;
		subtitle?: string;
		ctaLabel?: string;
		ctaHref?: string;
		onCtaClick?: () => void;
		disclosure?: string;
		variant?: 'bold-grid' | 'editorial';
		imageUrl?: string;
		imageAlt?: string;
		class?: string;
	} = $props();
</script>

<section
	data-slot="storefront-hero"
	data-variant={variant}
	class={cn(
		'grid gap-5 overflow-hidden rounded-[var(--radius-panel)] p-6 sm:p-8 md:grid-cols-[1.2fr_1fr] md:items-center',
		variant === 'editorial'
			? 'border border-border bg-accent/45 text-foreground'
			: 'border-2 border-foreground bg-card text-foreground',
		className,
	)}
>
	<div class="space-y-3">
		{#if kicker}
			<div class={cn('text-[11px] font-semibold uppercase tracking-widest', variant === 'editorial' ? 'text-primary' : 'text-muted-foreground')}>
				{kicker}
			</div>
		{/if}
		<h2 class={cn('leading-tight text-foreground', variant === 'editorial' ? 'font-serif text-3xl italic sm:text-4xl' : 'text-3xl font-black tracking-tight sm:text-4xl')}>
			{title}
		</h2>
		{#if subtitle}
			<p class="max-w-lg text-sm leading-relaxed text-muted-foreground">{subtitle}</p>
		{/if}
		<div class="flex flex-wrap items-center gap-3 pt-1">
			{#if onCtaClick}
				<button type="button" onclick={onCtaClick} class="inline-flex h-10 items-center gap-2 rounded-[var(--radius-control)] bg-primary px-5 text-xs font-bold text-primary-foreground hover:opacity-90">
					<span>{ctaLabel}</span>
					<ArrowRight class="h-3.5 w-3.5" aria-hidden="true" />
				</button>
			{:else if ctaHref}
				<a href={ctaHref} class="inline-flex h-10 items-center gap-2 rounded-[var(--radius-control)] bg-primary px-5 text-xs font-bold text-primary-foreground hover:opacity-90">
					<span>{ctaLabel}</span>
					<ArrowRight class="h-3.5 w-3.5" aria-hidden="true" />
				</a>
			{/if}
		</div>
		{#if disclosure}
			<p class="pt-1 text-[10px] text-muted-foreground">{disclosure}</p>
		{/if}
	</div>

	<div class="aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] border border-border bg-muted">
		{#if imageUrl}
			<img src={imageUrl} alt={imageAlt} class="h-full w-full object-cover" loading="lazy" />
		{:else}
			<div class="flex h-full items-center justify-center p-4 text-center text-xs text-muted-foreground">
				{variant === 'editorial' ? 'Editorial cover media' : 'Product hero showcase'}
			</div>
		{/if}
	</div>
</section>
