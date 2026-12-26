<!--
  @hiai-gg/hiai-ui/content — LeadStory (editorial lead article card)
-->
<script lang="ts">
	import { cn } from '../lib/utils.js';

	interface Props {
		kicker?: string;
		title: string;
		summary?: string;
		author?: string;
		date?: string;
		image?: string;
		href?: string;
		class?: string;
	}

	let {
		kicker,
		title,
		summary,
		author,
		date,
		image,
		href,
		class: className = '',
	}: Props = $props();
</script>

<article data-slot="card" class={cn('hiai-surface overflow-hidden', className)}>
	{#if image}
		<div class="aspect-[16/9] w-full overflow-hidden bg-muted">
			<img src={image} alt={title} loading="lazy" class="h-full w-full object-cover" />
		</div>
	{/if}
	<div class="space-y-2.5 p-5">
		{#if kicker}
			<span class="inline-block text-[11px] font-bold uppercase tracking-wider text-primary">
				{kicker}
			</span>
		{/if}
		<h2 class="text-xl font-bold leading-snug text-foreground sm:text-2xl">
			{#if href}
				<a {href} class="hover:text-primary transition-colors">{title}</a>
			{:else}
				{title}
			{/if}
		</h2>
		{#if summary}
			<p class="text-sm leading-relaxed text-muted-foreground">{summary}</p>
		{/if}
		{#if author || date}
			<div class="flex items-center gap-2 pt-1 text-xs text-muted-foreground">
				{#if author}<span class="font-medium text-foreground">{author}</span>{/if}
				{#if author && date}<span aria-hidden="true">·</span>{/if}
				{#if date}<span>{date}</span>{/if}
			</div>
		{/if}
	</div>
</article>
