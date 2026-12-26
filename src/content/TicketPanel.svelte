<!--
  @hiai-gg/hiai-ui/content — TicketPanel
  Diagonal postcard/ticket editorial panel with bold italic condensed headline,
  accent bottom stripe, metadata pills, and signature slanted parallelogram CTA button.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '../lib/utils.js';

	interface Props {
		eyebrow?: string;
		title: string;
		summary?: string;
		ctaLabel?: string;
		ctaHref?: string;
		onCta?: () => void;
		meta?: ReadonlyArray<string>;
		children?: Snippet;
		class?: string;
	}

	let {
		eyebrow,
		title,
		summary,
		ctaLabel,
		ctaHref,
		onCta,
		meta = [],
		children,
		class: className = '',
	}: Props = $props();
</script>

<div
	data-slot="ticket-panel"
	class={cn('hiai-ticket-panel relative overflow-hidden p-6 sm:p-8', className)}
>
	<div class="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
		<div class="max-w-xl space-y-2.5">
			{#if eyebrow}
				<div class="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-primary">
					<span class="h-2 w-2 bg-primary" aria-hidden="true"></span>
					<span>{eyebrow}</span>
				</div>
			{/if}
			<h3 class="hiai-ticket-title text-foreground">{title}</h3>
			{#if summary}
				<p class="text-sm leading-relaxed text-muted-foreground">{summary}</p>
			{/if}
			{#if meta.length > 0}
				<div class="flex flex-wrap gap-1.5 pt-1">
					{#each meta as tag (tag)}
						<span class="rounded-sm border border-border bg-card/85 px-2 py-0.5 font-mono text-[11px] font-bold text-foreground">
							{tag}
						</span>
					{/each}
				</div>
			{/if}
			{@render children?.()}
		</div>

		{#if ctaLabel}
			{#if ctaHref}
				<a href={ctaHref} class="hiai-ticket-cta shrink-0">
					{ctaLabel}
				</a>
			{:else}
				<button type="button" onclick={onCta} class="hiai-ticket-cta shrink-0">
					{ctaLabel}
				</button>
			{/if}
		{/if}
	</div>
</div>

<style>
	.hiai-ticket-panel {
		background: linear-gradient(
			112deg,
			var(--card) 50%,
			color-mix(in srgb, var(--accent) 42%, var(--card)) 100%
		);
		border: 1px solid var(--border);
		border-bottom: 4px solid var(--accent);
		border-radius: 4px;
	}
	.hiai-ticket-title {
		margin: 0;
		font-family: var(--font-heading);
		font-size: clamp(1.9rem, 4.2vw, 3.2rem);
		font-style: italic;
		font-weight: 800;
		line-height: 0.96;
		letter-spacing: -0.025em;
		text-transform: uppercase;
	}
	.hiai-ticket-cta {
		display: inline-grid;
		place-items: center;
		min-height: 44px;
		padding: 0.55rem 1.55rem;
		background: var(--primary);
		color: var(--primary-foreground);
		font-weight: 800;
		font-size: 0.9rem;
		letter-spacing: 0.03em;
		text-transform: uppercase;
		text-decoration: none;
		border: 0;
		cursor: pointer;
		clip-path: polygon(10px 0, 100% 0, calc(100% - 10px) 100%, 0 100%);
		transition: transform 0.14s ease, filter 0.14s ease;
	}
	.hiai-ticket-cta:hover {
		transform: translateY(-1px);
		filter: brightness(1.06);
	}
</style>
