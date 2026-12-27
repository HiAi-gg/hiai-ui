<!--
  @hiai-gg/hiai-ui/content — ArticleGrid
  Responsive 2/3-column article card grid with loading skeleton, empty state, and simple pagination.
-->
<script lang="ts">
	import { cn } from '../lib/utils.js';

	export interface ArticleGridItem {
		title: string;
		href: string;
		excerpt?: string;
		image?: string;
		date?: string;
		author?: string;
		badge?: string;
	}

	interface Props {
		articles?: ReadonlyArray<ArticleGridItem>;
		columns?: 2 | 3;
		emptyMessage?: string;
		loading?: boolean;
		page?: number;
		totalPages?: number;
		onPage?: (page: number) => void;
		class?: string;
	}

	let {
		articles = [],
		columns = 3,
		emptyMessage = 'No articles yet.',
		loading = false,
		page = 1,
		totalPages = 1,
		onPage,
		class: className = '',
	}: Props = $props();

	const gridCols = $derived(
		columns === 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
	);
</script>

<div data-slot="article-grid" class={cn('space-y-6', className)}>
	{#if loading}
		<div class={cn('grid gap-5', gridCols)}>
			{#each Array(columns) as _, i (i)}
				<div class="h-52 animate-pulse rounded-[var(--radius-card)] bg-muted"></div>
			{/each}
		</div>
	{:else if !articles.length}
		<p class="py-8 text-center text-sm text-muted-foreground">{emptyMessage}</p>
	{:else}
		<div class={cn('grid gap-5', gridCols)}>
			{#each articles as article (article.href)}
				<a
					href={article.href}
					data-slot="card"
					class="hiai-surface group flex flex-col overflow-hidden text-foreground no-underline transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
				>
					{#if article.image}
						<img
							src={article.image}
							alt=""
							loading="lazy"
							class="h-44 w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
						/>
					{/if}
					<div class="flex flex-1 flex-col gap-1.5 p-4">
						<div class="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
							{#if article.badge}
								<span class="rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold text-accent-foreground">
									{article.badge}
								</span>
							{/if}
							{#if article.date}
								<span>{article.date}</span>
							{/if}
							{#if article.author}
								<span>· {article.author}</span>
							{/if}
						</div>
						<h3 class="text-base font-bold leading-snug text-foreground group-hover:text-primary">
							{article.title}
						</h3>
						{#if article.excerpt}
							<p class="line-clamp-3 text-xs leading-relaxed text-muted-foreground">
								{article.excerpt}
							</p>
						{/if}
					</div>
				</a>
			{/each}
		</div>

		{#if totalPages > 1 && onPage}
			<nav aria-label="Pagination" class="flex items-center justify-center gap-3 text-xs">
				<button
					type="button"
					disabled={page <= 1}
					onclick={() => onPage(Math.max(1, page - 1))}
					class="inline-flex h-8 cursor-pointer items-center rounded-[var(--radius-control)] border border-[var(--surface-border)] bg-[var(--surface-bg)] px-3 font-medium text-foreground transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-45"
				>
					Previous
				</button>
				<span class="font-mono tabular-nums text-muted-foreground">{page} / {totalPages}</span>
				<button
					type="button"
					disabled={page >= totalPages}
					onclick={() => onPage(Math.min(totalPages, page + 1))}
					class="inline-flex h-8 cursor-pointer items-center rounded-[var(--radius-control)] border border-[var(--surface-border)] bg-[var(--surface-bg)] px-3 font-medium text-foreground transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-45"
				>
					Next
				</button>
			</nav>
		{/if}
	{/if}
</div>
