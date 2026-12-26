<!--
  @hiai-gg/hiai-ui/sections — CtaSection
  Universal call-to-action banner (accent | surface).
-->
<script lang="ts">
	import type { SectionCta } from './HeroSection.svelte';
	import { cn } from '../lib/utils.js';

	interface Props {
		eyebrow?: string;
		title: string;
		subtitle?: string;
		primaryCta?: SectionCta;
		secondaryCta?: SectionCta;
		variant?: 'accent' | 'surface';
		class?: string;
	}

	let {
		eyebrow,
		title,
		subtitle,
		primaryCta,
		secondaryCta,
		variant = 'accent',
		class: className = '',
	}: Props = $props();
</script>

<section
	data-slot="cta-section"
	data-variant={variant}
	class={cn(
		'flex flex-col items-start justify-between gap-5 rounded-[var(--radius-panel)] p-6 sm:flex-row sm:items-center sm:p-8',
		variant === 'accent'
			? 'bg-primary text-primary-foreground shadow-sm'
			: 'hiai-surface text-foreground',
		className,
	)}
>
	<div class="max-w-2xl space-y-1.5">
		{#if eyebrow}
			<span class={cn('font-mono text-[11px] font-bold uppercase tracking-[0.14em]', variant === 'accent' ? 'text-primary-foreground/85' : 'text-primary')}>
				{eyebrow}
			</span>
		{/if}
		<h2 class="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h2>
		{#if subtitle}
			<p class={cn('text-sm', variant === 'accent' ? 'text-primary-foreground/90' : 'text-muted-foreground')}>
				{subtitle}
			</p>
		{/if}
	</div>

	{#if primaryCta || secondaryCta}
		<div class="flex shrink-0 flex-wrap gap-2.5">
			{#if primaryCta}
				{#if primaryCta.href}
					<a
						href={primaryCta.href}
						onclick={primaryCta.onclick}
						class={cn(
							'inline-flex min-h-10 items-center justify-center rounded-[var(--radius-control)] px-5 py-2 text-sm font-semibold transition-opacity hover:opacity-90',
							variant === 'accent' ? 'bg-primary-foreground text-primary' : 'bg-primary text-primary-foreground',
						)}
					>
						{primaryCta.label}
					</a>
				{:else}
					<button
						type="button"
						onclick={primaryCta.onclick}
						class={cn(
							'inline-flex min-h-10 cursor-pointer items-center justify-center rounded-[var(--radius-control)] px-5 py-2 text-sm font-semibold transition-opacity hover:opacity-90',
							variant === 'accent' ? 'bg-primary-foreground text-primary' : 'bg-primary text-primary-foreground',
						)}
					>
						{primaryCta.label}
					</button>
				{/if}
			{/if}
			{#if secondaryCta}
				{#if secondaryCta.href}
					<a
						href={secondaryCta.href}
						onclick={secondaryCta.onclick}
						class={cn(
							'inline-flex min-h-10 items-center justify-center rounded-[var(--radius-control)] border px-5 py-2 text-sm font-semibold transition-colors',
							variant === 'accent'
								? 'border-primary-foreground/40 text-primary-foreground hover:bg-primary-foreground/10'
								: 'border-[var(--surface-border)] bg-[var(--surface-bg)] text-foreground hover:bg-accent',
						)}
					>
						{secondaryCta.label}
					</a>
				{:else}
					<button
						type="button"
						onclick={secondaryCta.onclick}
						class={cn(
							'inline-flex min-h-10 cursor-pointer items-center justify-center rounded-[var(--radius-control)] border px-5 py-2 text-sm font-semibold transition-colors',
							variant === 'accent'
								? 'border-primary-foreground/40 text-primary-foreground hover:bg-primary-foreground/10'
								: 'border-[var(--surface-border)] bg-[var(--surface-bg)] text-foreground hover:bg-accent',
						)}
					>
						{secondaryCta.label}
					</button>
				{/if}
			{/if}
		</div>
	{/if}
</section>
