<!--
  @hiai-gg/hiai-ui — Pagination
  Accessible, token-driven page navigation supporting button callbacks or SSR <a> links via buildHref.
-->
<script lang="ts">
	import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-svelte';
	import { cn } from '../lib/utils.js';

	type PageToken = number | 'ellipsis-left' | 'ellipsis-right';

	interface Props {
		page?: number;
		totalPages?: number;
		totalItems?: number;
		pageSize?: number;
		siblingCount?: number;
		onPageChange?: (page: number) => void;
		buildHref?: (page: number) => string;
		previousLabel?: string;
		nextLabel?: string;
		ariaLabel?: string;
		showSummary?: boolean;
		class?: string;
	}

	let {
		page = $bindable(1),
		totalPages,
		totalItems = 0,
		pageSize = 20,
		siblingCount = 1,
		onPageChange,
		buildHref,
		previousLabel = 'Previous',
		nextLabel = 'Next',
		ariaLabel = 'Pagination',
		showSummary = false,
		class: className = '',
	}: Props = $props();

	const resolvedTotalPages = $derived(
		totalPages !== undefined
			? Math.max(1, Math.floor(totalPages))
			: Math.max(1, Math.ceil(Math.max(0, totalItems) / Math.max(1, pageSize))),
	);

	const currentPage = $derived(Math.min(Math.max(1, Math.floor(page)), resolvedTotalPages));

	const tokens = $derived.by((): PageToken[] => {
		const total = resolvedTotalPages;
		const siblings = Math.max(0, Math.floor(siblingCount));
		const maxSlots = siblings * 2 + 5;
		if (total <= maxSlots) {
			return Array.from({ length: total }, (_, i) => i + 1);
		}

		const left = Math.max(currentPage - siblings, 1);
		const right = Math.min(currentPage + siblings, total);
		const showLeftEllipsis = left > 2;
		const showRightEllipsis = right < total - 1;

		const out: PageToken[] = [1];
		if (showLeftEllipsis) {
			out.push('ellipsis-left');
		} else {
			for (let p = 2; p < left; p++) out.push(p);
		}

		for (let p = left; p <= right; p++) {
			if (p !== 1 && p !== total) out.push(p);
		}

		if (showRightEllipsis) {
			out.push('ellipsis-right');
		} else {
			for (let p = right + 1; p < total; p++) out.push(p);
		}

		if (total > 1) out.push(total);
		return out;
	});

	function goTo(target: number) {
		const next = Math.min(Math.max(1, target), resolvedTotalPages);
		if (next === currentPage) return;
		page = next;
		onPageChange?.(next);
	}

	const btnBase =
		'inline-flex h-8 min-w-8 shrink-0 items-center justify-center gap-1 rounded-[var(--radius-control)] border border-[var(--surface-border)] bg-[var(--surface-bg)] px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';
	const disabledClass = 'cursor-not-allowed opacity-45 hover:bg-[var(--surface-bg)] hover:text-foreground';
</script>

<nav
	aria-label={ariaLabel}
	data-slot="pagination"
	class={cn('flex flex-wrap items-center justify-center gap-1.5 sm:gap-2', className)}
>
	{#if buildHref && currentPage > 1}
		<a
			href={buildHref(currentPage - 1)}
			rel="prev"
			aria-label={previousLabel}
			class={btnBase}
		>
			<ChevronLeft class="h-3.5 w-3.5" aria-hidden="true" />
			<span class="hidden sm:inline">{previousLabel}</span>
		</a>
	{:else}
		<button
			type="button"
			disabled={currentPage <= 1}
			aria-label={previousLabel}
			onclick={() => goTo(currentPage - 1)}
			class={cn(btnBase, currentPage <= 1 ? disabledClass : 'cursor-pointer')}
		>
			<ChevronLeft class="h-3.5 w-3.5" aria-hidden="true" />
			<span class="hidden sm:inline">{previousLabel}</span>
		</button>
	{/if}

	<ul class="m-0 flex list-none flex-wrap items-center gap-1 p-0">
		{#each tokens as token (token)}
			{#if token === 'ellipsis-left' || token === 'ellipsis-right'}
				<li class="inline-flex h-8 w-6 items-center justify-center text-muted-foreground" aria-hidden="true">
					<MoreHorizontal class="h-3.5 w-3.5" />
				</li>
			{:else}
				{@const isCurrent = token === currentPage}
				<li>
					{#if buildHref}
						<a
							href={buildHref(token)}
							aria-current={isCurrent ? 'page' : undefined}
							aria-label="Page {token}"
							class={cn(
								btnBase,
								'tabular-nums no-underline',
								isCurrent && 'border-primary bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground',
							)}
						>
							{token}
						</a>
					{:else}
						<button
							type="button"
							aria-current={isCurrent ? 'page' : undefined}
							aria-label="Page {token}"
							onclick={() => goTo(token)}
							class={cn(
								btnBase,
								'cursor-pointer tabular-nums',
								isCurrent && 'border-primary bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground',
							)}
						>
							{token}
						</button>
					{/if}
				</li>
			{/if}
		{/each}
	</ul>

	{#if buildHref && currentPage < resolvedTotalPages}
		<a
			href={buildHref(currentPage + 1)}
			rel="next"
			aria-label={nextLabel}
			class={btnBase}
		>
			<span class="hidden sm:inline">{nextLabel}</span>
			<ChevronRight class="h-3.5 w-3.5" aria-hidden="true" />
		</a>
	{:else}
		<button
			type="button"
			disabled={currentPage >= resolvedTotalPages}
			aria-label={nextLabel}
			onclick={() => goTo(currentPage + 1)}
			class={cn(btnBase, currentPage >= resolvedTotalPages ? disabledClass : 'cursor-pointer')}
		>
			<span class="hidden sm:inline">{nextLabel}</span>
			<ChevronRight class="h-3.5 w-3.5" aria-hidden="true" />
		</button>
	{/if}

	{#if showSummary}
		<span class="ml-1 text-xs tabular-nums text-muted-foreground">
			Page {currentPage} of {resolvedTotalPages}
		</span>
	{/if}
</nav>
