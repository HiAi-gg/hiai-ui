<!--
  @hiai-gg/hiai-ui/sections — HeroSection
  Universal landing hero section (center | left | split) styled by all 11 surface styles.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '../lib/utils.js';

	export interface SectionCta {
		label: string;
		href?: string;
		onclick?: () => void;
	}

	interface Props {
		eyebrow?: string;
		title: string;
		subtitle?: string;
		primaryCta?: SectionCta;
		secondaryCta?: SectionCta;
		align?: 'center' | 'left' | 'split';
		media?: Snippet;
		class?: string;
	}

	let {
		eyebrow,
		title,
		subtitle,
		primaryCta,
		secondaryCta,
		align = 'center',
		media,
		class: className = '',
	}: Props = $props();
</script>

<section
	data-slot="hero-section"
	data-align={align}
	class={cn('hiai-surface overflow-hidden px-6 py-10 sm:px-10 sm:py-14', className)}
>
	<div
		class={cn(
			'mx-auto max-w-5xl gap-8',
			align === 'split' ? 'grid items-center lg:grid-cols-2' : 'flex flex-col',
			align === 'center' && 'items-center text-center',
		)}
	>
		<div class={cn('space-y-4', align === 'center' && 'max-w-3xl')}>
			{#if eyebrow}
				<span class="inline-flex w-fit rounded-full border border-[var(--surface-border)] bg-accent px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-accent-foreground">
					{eyebrow}
				</span>
			{/if}
			<h2 class="text-3xl font-extrabold tracking-tight text-foreground sm:text-5xl">
				{title}
			</h2>
			{#if subtitle}
				<p class="text-sm leading-relaxed text-muted-foreground sm:text-base">
					{subtitle}
				</p>
			{/if}
			{#if primaryCta || secondaryCta}
				<div class={cn('flex flex-wrap gap-2.5 pt-2', align === 'center' && 'justify-center')}>
					{#if primaryCta}
						{#if primaryCta.href}
							<a
								href={primaryCta.href}
								onclick={primaryCta.onclick}
								data-slot="button"
								class="inline-flex min-h-10 items-center justify-center rounded-[var(--radius-control)] bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
							>
								{primaryCta.label}
							</a>
						{:else}
							<button
								type="button"
								onclick={primaryCta.onclick}
								data-slot="button"
								class="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-[var(--radius-control)] bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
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
								data-slot="button"
								class="inline-flex min-h-10 items-center justify-center rounded-[var(--radius-control)] border border-[var(--surface-border)] bg-[var(--surface-bg)] px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-accent"
							>
								{secondaryCta.label}
							</a>
						{:else}
							<button
								type="button"
								onclick={secondaryCta.onclick}
								data-slot="button"
								class="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-[var(--radius-control)] border border-[var(--surface-border)] bg-[var(--surface-bg)] px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-accent"
							>
								{secondaryCta.label}
							</button>
						{/if}
					{/if}
				</div>
			{/if}
		</div>
		{#if media}
			<div class="w-full">{@render media()}</div>
		{/if}
	</div>
</section>
