<!--
  @hiai-gg/hiai-ui/sections — TestimonialsSection
  Responsive quote / review cards.
-->
<script lang="ts">
	import { cn } from '../lib/utils.js';

	export interface TestimonialSectionItem {
		quote: string;
		author: string;
		role?: string;
		avatarUrl?: string;
	}

	interface Props {
		title?: string;
		subtitle?: string;
		items: ReadonlyArray<TestimonialSectionItem>;
		class?: string;
	}

	let { title, subtitle, items, class: className = '' }: Props = $props();
</script>

<section data-slot="testimonials-section" class={cn('space-y-5', className)}>
	{#if title || subtitle}
		<div class="max-w-2xl space-y-1">
			{#if title}
				<h2 class="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{title}</h2>
			{/if}
			{#if subtitle}
				<p class="text-sm text-muted-foreground">{subtitle}</p>
			{/if}
		</div>
	{/if}

	<div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
		{#each items as item (item.author + item.quote.slice(0, 12))}
			<figure data-slot="card" class="hiai-surface m-0 flex flex-col justify-between gap-4 p-5">
				<blockquote class="m-0 text-sm leading-relaxed text-foreground">“{item.quote}”</blockquote>
				<figcaption class="flex items-center gap-2.5">
					{#if item.avatarUrl}
						<img src={item.avatarUrl} alt="" loading="lazy" class="h-9 w-9 rounded-full object-cover" />
					{:else}
						<span class="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-accent-foreground" aria-hidden="true">
							{item.author.slice(0, 1).toUpperCase()}
						</span>
					{/if}
					<div class="min-w-0">
						<div class="truncate text-xs font-bold text-foreground">{item.author}</div>
						{#if item.role}
							<div class="truncate text-[11px] text-muted-foreground">{item.role}</div>
						{/if}
					</div>
				</figcaption>
			</figure>
		{/each}
	</div>
</section>
