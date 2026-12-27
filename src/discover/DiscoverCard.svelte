<!--
  @hiai-gg/hiai-ui/discover — DiscoverCard
  Visual example card for curated Websites & Apps directory with Selected/Own badges,
  source attribution, reviewed date, and CTA to review or original site.
-->
<script lang="ts">
	import { ArrowUpRight, Sparkles } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';

	export interface DiscoverCardData {
		id: string;
		title: string;
		kind: 'website' | 'app';
		curationStatus?: 'directory' | 'selected' | 'best';
		isOwnProject?: boolean;
		summary: string;
		coverImage?: string;
		reviewedAt: string;
		originalUrl: string;
		reviewHref?: string;
		tags?: ReadonlyArray<string>;
	}

	let {
		item,
		onOpenReview,
		class: className = '',
	}: {
		item: DiscoverCardData;
		onOpenReview?: (item: DiscoverCardData) => void;
		class?: string;
	} = $props();
</script>

<article class={cn('hiai-surface flex flex-col overflow-hidden transition-colors hover:border-primary/60', className)} data-slot="discover-card">
	<div class="relative aspect-[16/10] w-full overflow-hidden bg-muted">
		{#if item.coverImage}
			<img src={item.coverImage} alt={item.title} class="h-full w-full object-cover" loading="lazy" />
		{:else}
			<div class="flex h-full w-full items-center justify-center text-xs font-medium text-muted-foreground">{item.title}</div>
		{/if}
		<div class="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
			<span class="rounded-full border border-border/60 bg-background/90 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-foreground backdrop-blur-sm">
				{item.kind}
			</span>
			{#if item.curationStatus === 'selected' || item.curationStatus === 'best'}
				<span class="inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground">
					<Sparkles class="h-2.5 w-2.5" aria-hidden="true" />
					<span>{item.curationStatus === 'best' ? 'Best' : 'Selected'}</span>
				</span>
			{/if}
			{#if item.isOwnProject}
				<span class="rounded-full border border-border bg-card/90 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">Own project</span>
			{/if}
		</div>
	</div>

	<div class="flex flex-1 flex-col justify-between gap-3 p-4">
		<div class="space-y-1.5">
			<div class="flex items-baseline justify-between gap-2">
				<h3 class="text-sm font-bold text-foreground">{item.title}</h3>
				<span class="shrink-0 font-mono text-[10px] text-muted-foreground">{item.reviewedAt}</span>
			</div>
			<p class="text-xs leading-relaxed text-muted-foreground">{item.summary}</p>
			{#if item.tags?.length}
				<div class="flex flex-wrap gap-1 pt-1">
					{#each item.tags as tag (tag)}
						<span class="rounded border border-border bg-muted/50 px-1.5 py-0.5 text-[10px] text-muted-foreground">#{tag}</span>
					{/each}
				</div>
			{/if}
		</div>

		<div class="flex items-center justify-between gap-2 border-t border-border pt-2.5 text-xs">
			{#if onOpenReview}
				<button type="button" onclick={() => onOpenReview?.(item)} class="font-semibold text-primary hover:underline">
					Open review
				</button>
			{:else if item.reviewHref}
				<a href={item.reviewHref} class="font-semibold text-primary hover:underline">Open review</a>
			{:else}
				<span class="text-[11px] text-muted-foreground">Verified</span>
			{/if}
			<a
				href={item.originalUrl}
				target="_blank"
				rel="noopener noreferrer"
				class="inline-flex items-center gap-1 font-medium text-muted-foreground hover:text-foreground"
			>
				<span>Visit</span>
				<ArrowUpRight class="h-3.5 w-3.5" aria-hidden="true" />
			</a>
		</div>
	</div>
</article>
